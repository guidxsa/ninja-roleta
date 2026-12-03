// Run do Roleta enxuto (docs/roleta/run.md): ciclo curto de lutas sorteadas por categoria de vilão (2 genin, 2
// chunin, 1 jounin e o chefe), infinito e com relíquias. Funções puras; a interface e a simulação usam as mesmas.
// Depois do chefe: cura total, baú com 3 relíquias de chefe e o próximo ciclo, com os vilões mais fortes.
import { scaleVillain, type Difficulty } from '../difficulty';
import type { GameData } from '../gameData';
import { bossChoices, relicFits, type RelicDef, type RelicNeed, type RoletaRelicEffect } from '../jornada/relics';
import { spin, type Slice } from '../roulette';
import { fullRestore, gainXp, taijutsuGain, trainingWeightsWin, xpGain, xpToNextLevel, type PlayerState } from '../player';
import { TRAINING_STATS, type NextFightMods, type Step, type TrainingStat } from '../progression';
import type { Rng } from '../rng';
import type { VillainDef } from '../types';
import type { RBattle } from './battle';
import type { RoletaData } from './data';
import type { RCategory } from '../../data/roleta/villains';

export interface RRun {
  player: PlayerState;
  difficulty: Difficulty;
  /** Ciclo atual, contando do 0 (a tela mostra "Ciclo N", N = cycle + 1). */
  cycle: number;
  /** Passo no ciclo (índice em `data.cycle`). */
  step: number;
  /** Vilão sorteado para o passo atual (null = ainda não sorteado). */
  villainId: string | null;
  /** Vilões já enfrentados neste ciclo (não repetem). */
  used: string[];
  /** Vantagem ou desvantagem de iniciativa na próxima luta (eventos). */
  mods: NextFightMods;
  /** `victory`: venceu o chefe do 1º ciclo (a run pode seguir no modo infinito). */
  status: 'inProgress' | 'victory' | 'defeat';
  /** Baú do chefe pendente (3 relíquias de chefe). */
  bossChoice: string[] | null;
  /** Lutas vencidas na run toda. */
  wins: number;
  /** Status do último chefe vencido (já escalados): o piso do ciclo seguinte no modo infinito. */
  lastBoss?: VillainStats | null;
}

/** Status de um vilão que o piso do modo infinito compara (o kit não entra). */
export interface VillainStats {
  hp: number;
  chakra: number;
  speed: number;
  offense: VillainDef['offense'];
  resistance: VillainDef['resistance'];
}

const statsOf = (v: VillainDef): VillainStats => ({ hp: v.hp, chakra: v.chakra, speed: v.speed, offense: { ...v.offense }, resistance: { ...v.resistance } });

/** O modo infinito: só a run vencida no caminho que continua (`r.infinite.difficulty`) segue para o próximo ciclo. */
export const canContinueRoleta = (run: RRun, data: RoletaData) => run.status === 'victory' && run.difficulty === data.r.infinite.difficulty;

export function newRoletaRun(player: PlayerState, difficulty: Difficulty): RRun {
  return {
    player: { ...player, relics: player.relics ?? [] },
    difficulty,
    cycle: 0,
    step: 0,
    villainId: null,
    used: [],
    mods: { villainStartsFirst: false, playerStartsFirst: false },
    status: 'inProgress',
    bossChoice: null,
    wins: 0,
  };
}

export const currentCategory = (run: RRun, data: RoletaData): RCategory => data.cycle[run.step]!;
export const isBossStep = (run: RRun, data: RoletaData) => currentCategory(run, data) === 'boss';

/** Sorteia o vilão do passo: um da categoria que ainda não lutou neste ciclo (se todos já lutaram, qualquer um). */
export function drawVillain(prev: RRun, data: RoletaData, rng: Rng): RRun {
  const pool = data.categories[currentCategory(prev, data)];
  const fresh = pool.filter((id) => !prev.used.includes(id));
  const list = fresh.length ? fresh : pool;
  return { ...prev, villainId: list[Math.floor(rng() * list.length)]! };
}

/** Força dos vilões no ciclo (multiplica por cima da dificuldade). */
export const cycleMult = (run: RRun, data: RoletaData) => 1 + data.r.infinite.perCycle * run.cycle;

/** Ficha do vilão com a dificuldade e o ciclo aplicados. */
export function villainFor(run: RRun, villains: Record<string, VillainDef>, data: RoletaData): VillainDef {
  const mult = cycleMult(run, data);
  const base = data.base;
  const scaled: GameData =
    mult === 1
      ? base
      : {
          ...base,
          balance: {
            ...base.balance,
            difficulty: {
              ...base.balance.difficulty,
              multipliers: { ...base.balance.difficulty.multipliers, [run.difficulty]: base.balance.difficulty.multipliers[run.difficulty] * mult },
            },
          },
        };
  const cat = currentCategory(run, data);
  const v = scaleVillain(villains[run.villainId!]!, run.difficulty, scaled);
  // Força da categoria (as lutas começam com HP cheio, v0.59.0): × HP e ataques.
  // Forma da categoria (v0.81.0): o chefe com menos HP e mais ataque.
  const pow = (data.r.villainPower[cat] ?? 1) * (data.r.difficultyPower[run.difficulty] ?? 1);
  const shape = data.r.villainShape[cat] ?? { hp: 1, offense: 1 };
  const hpMult = pow * shape.hp;
  const offMult = pow * shape.offense;
  let out: VillainDef =
    hpMult === 1 && offMult === 1
      ? v
      : {
          ...v,
          hp: Math.floor(v.hp * hpMult),
          offense: { taijutsu: Math.floor(v.offense.taijutsu * offMult), ninjutsu: Math.floor(v.offense.ninjutsu * offMult), genjutsu: Math.floor(v.offense.genjutsu * offMult) },
        };
  // Modo infinito: o ciclo novo parte dos status do último chefe (cada status ≥ o do chefe × piso da categoria).
  const last = run.cycle > 0 ? run.lastBoss : null;
  if (last) {
    const f = data.r.infinite.floor[cat] ?? 1;
    const up = (own: number, boss: number) => Math.max(own, Math.ceil(boss * f));
    out = {
      ...out,
      hp: up(out.hp, last.hp),
      chakra: up(out.chakra, last.chakra),
      speed: up(out.speed, last.speed),
      offense: { taijutsu: up(out.offense.taijutsu, last.offense.taijutsu), ninjutsu: up(out.offense.ninjutsu, last.offense.ninjutsu), genjutsu: up(out.offense.genjutsu, last.offense.genjutsu) },
      resistance: { physical: up(out.resistance.physical, last.resistance.physical), mental: up(out.resistance.mental, last.resistance.mental) },
    };
  }
  return out;
}

// ---------------------------------------------------------------------------
// Relíquias

/** Efeitos das relíquias do jogador no Roleta, somados (multiplicadores multiplicam). */
export function relicEffects(player: PlayerState, data: RoletaData): Required<Pick<RoletaRelicEffect, 'damageMult' | 'flatDamage' | 'critBonus' | 'accuracyBonus' | 'dodgeBonus' | 'regenPct' | 'startShieldPct' | 'startChakraPct' | 'openingDamage' | 'startOverPct' | 'chakraDiscount' | 'lowHpDamageMult' | 'xpMult' | 'chakraRegen'>> & {
  typeDamageMult: Record<string, number>;
  surviveOnce: boolean;
} {
  const out = {
    damageMult: 1,
    flatDamage: 0,
    critBonus: 0,
    accuracyBonus: 0,
    dodgeBonus: 0,
    regenPct: 0,
    startShieldPct: 0,
    startChakraPct: 0,
    openingDamage: 0,
    startOverPct: 0,
    chakraDiscount: 0,
    chakraRegen: 0,
    lowHpDamageMult: 1,
    xpMult: 1,
    typeDamageMult: {} as Record<string, number>,
    surviveOnce: false,
  };
  for (const id of player.relics ?? []) {
    const e = data.relics.find((r) => r.id === id)?.roleta;
    if (!e) continue;
    // Dano geral soma (v0.78.0, G1 do diagnóstico); tipo e HP baixo seguem multiplicando.
    out.damageMult += (e.damageMult ?? 1) - 1;
    out.lowHpDamageMult *= e.lowHpDamageMult ?? 1;
    out.xpMult *= e.xpMult ?? 1;
    for (const k of ['flatDamage', 'critBonus', 'accuracyBonus', 'dodgeBonus', 'regenPct', 'startShieldPct', 'startChakraPct', 'openingDamage', 'startOverPct', 'chakraDiscount', 'chakraRegen'] as const) out[k] += e[k] ?? 0;
    for (const [t, m] of Object.entries(e.typeDamageMult ?? {})) out.typeDamageMult[t] = (out.typeDamageMult[t] ?? 1) * (m ?? 1);
    if (e.surviveOnce) out.surviveOnce = true;
  }
  return out;
}

/** Contrato de invocação que o jogador já tem (só um animal por vez). */
const ownedContract = (player: PlayerState, data: RoletaData) => (player.relics ?? []).find((id) => data.relics.find((r) => r.id === id)?.roleta?.summon);

/** Relíquias que ainda podem sair para o jogador (com um contrato, os outros contratos ficam de fora). */
export function relicPool(player: PlayerState, data: RoletaData): RelicDef[] {
  const contract = ownedContract(player, data);
  // Filtro de compatibilidade (v0.78.0): bônus de um tipo de ataque só sai para quem tem técnica de dano desse tipo.
  const has = new Set<RelicNeed>(
    player.techniques.flatMap((id) => {
      const t = data.techniques[id];
      return t && t.base > 0 ? [t.type] : [];
    }),
  );
  return data.relics.filter((r) => !(contract && r.roleta?.summon && r.id !== contract) && relicFits(r, 'roleta', has));
}

/** Ganha a relíquia: status na ficha, Vontades, invocação e Pesos de treino. */
export function gainRoletaRelic(player: PlayerState, id: string, data: RoletaData): PlayerState {
  const def = data.relics.find((r) => r.id === id);
  if (!def || (player.relics ?? []).includes(id)) return player;
  const e = def.roleta ?? {};
  const st = e.stats ?? {};
  let p: PlayerState = {
    ...player,
    relics: [...(player.relics ?? []), id],
    maxHp: player.maxHp + (st.hp ?? 0),
    hp: player.hp + (st.hp ?? 0),
    maxChakra: player.maxChakra + (st.chakra ?? 0),
    chakra: player.chakra + (st.chakra ?? 0),
    speed: player.speed + (st.speed ?? 0),
    resistance: { physical: player.resistance.physical + (st.physical ?? 0), mental: player.resistance.mental + (st.mental ?? 0) },
    revives: player.revives + (e.grant?.revives ?? 0),
  };
  if (e.summon && p.summon?.animal !== e.summon) p = { ...p, summon: { animal: e.summon, level: 1 } };

  return p;
}

/** Raridades da roleta de relíquia pós-luta. */
const RELIC_REWARD_TIERS = ['common', 'uncommon', 'rare'] as const;
export type RelicRewardTier = (typeof RELIC_REWARD_TIERS)[number];

export interface RelicRewardRoll {
  /** Roleta da raridade (pesos da categoria; só as raridades com relíquia para sortear). */
  tierStep: { slices: Slice<RelicRewardTier>[]; index: number } | null;
  /** Roleta da relíquia (as da raridade que o jogador ainda não tem, peso igual). */
  relicStep: { slices: Slice<string>[]; index: number } | null;
  relic: string | null;
}

/**
 * Pesos da raridade para a categoria e o ciclo (v0.92.0): só as 2 raridades vizinhas da categoria; cada ciclo do infinito
 * passa pontos da mais baixa para a mais alta das duas.
 */
export function relicRewardWeights(category: RCategory, cycle: number, data: RoletaData): Record<RelicRewardTier, number> {
  const w = { ...(data.r.relicReward.weights[category] ?? data.r.relicReward.weights.genin!) };
  const on = RELIC_REWARD_TIERS.filter((t) => w[t] > 0);
  if (on.length === 2 && cycle > 0) {
    const [low, high] = on as [RelicRewardTier, RelicRewardTier];
    const shift = Math.min(w[low], data.r.relicReward.cycleShift * cycle);
    w[low] -= shift;
    w[high] += shift;
  }
  return w;
}

/** Raridade vizinha disponível quando as da roleta se esgotaram (a mais próxima; empate, a mais alta). */
function nearestTier(weights: Record<RelicRewardTier, number>, available: (t: RelicRewardTier) => boolean): RelicRewardTier | null {
  const idx = RELIC_REWARD_TIERS.map((t, i) => (weights[t] > 0 ? i : -1)).filter((i) => i >= 0);
  const center = idx.length ? idx.reduce((a, b) => a + b, 0) / idx.length : 0;
  const order = RELIC_REWARD_TIERS.map((t, i) => ({ t, d: Math.abs(i - center) - i * 0.001 })).sort((a, b) => a.d - b.d);
  return order.find((o) => available(o.t))?.t ?? null;
}

/**
 * Roleta de relíquia depois da luta (fora o chefe): a raridade pelos pesos da categoria e, nela, uma relíquia que o
 * jogador ainda não tem. Raridade esgotada sai da roleta; sem nenhuma relíquia para sortear, `relic` é null.
 */
export function rollRelicReward(player: PlayerState, category: RCategory, cycle: number, data: RoletaData, rng: Rng): RelicRewardRoll {
  const owned = player.relics ?? [];
  const pool = relicPool(player, data).filter((r) => !owned.includes(r.id));
  const weights = relicRewardWeights(category, cycle, data);
  const available = (t: RelicRewardTier) => pool.some((r) => r.tier === t);
  let tierSlices = RELIC_REWARD_TIERS.filter((t) => weights[t] > 0 && available(t)).map((t) => ({ label: t, weight: weights[t], value: t }));
  // As duas raridades da roleta esgotadas: cai para a vizinha que ainda tem relíquia.
  if (!tierSlices.length) {
    const near = nearestTier(weights, available);
    tierSlices = near ? [{ label: near, weight: 1, value: near }] : [];
  }
  if (!tierSlices.length) return { tierStep: null, relicStep: null, relic: null };
  const tierIndex = spin(tierSlices, rng).index;
  const tier = tierSlices[tierIndex]!.value;
  const relicSlices = pool.filter((r) => r.tier === tier).map((r) => ({ label: r.id, weight: 1, value: r.id }));
  const relicIndex = spin(relicSlices, rng).index;
  return { tierStep: { slices: tierSlices, index: tierIndex }, relicStep: { slices: relicSlices, index: relicIndex }, relic: relicSlices[relicIndex]!.value };
}

// ---------------------------------------------------------------------------
// Eventos pré-luta do Roleta que dão força de combate (v0.92.0, docs/roleta/run.md#eventos)

/** Velhinha agradecida: uma relíquia da raridade do evento (sem nenhuma para dar, o XP da roleta de relíquia). */
export function applyOldLadyRoleta(player: PlayerState, rng: Rng, data: RoletaData): Step {
  const owned = player.relics ?? [];
  const pool = relicPool(player, data).filter((r) => !owned.includes(r.id) && r.tier === data.r.events.oldLadyTier);
  if (!pool.length) {
    const xp = rewardXp(player, 2, data);
    return { player: gainXp(player, xp, data.base), mods: {}, effect: { kind: 'relicGift', id: null, xp: xpGain(player, xp, data.base) } };
  }
  const id = pool[Math.floor(rng() * pool.length)]!.id;
  return { player: gainRoletaRelic(player, id, data), mods: {}, effect: { kind: 'relicGift', id, xp: 0 } };
}

/** Ramen do Ichiraku: +1 estágio em status sorteados, sem repetir (tipos de ataque proibidos ficam de fora). */
export function applyRamenRoleta(player: PlayerState, rng: Rng, data: RoletaData): Step {
  const st = data.base.balance.statStage;
  const pool: TrainingStat[] = TRAINING_STATS.filter((s) => !(player.forbiddenAttackTypes as readonly string[]).includes(s));
  const picked: TrainingStat[] = [];
  while (picked.length < data.r.events.ramenStats && pool.length) picked.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]!);
  let p: PlayerState = { ...player, offense: { ...player.offense }, resistance: { ...player.resistance } };
  const gains: { stat: TrainingStat; amount: number }[] = [];
  for (const stat of picked) {
    if (stat === 'taijutsu') {
      const t = taijutsuGain(p, st.taijutsu, data.base);
      p = { ...p, offense: { ...p.offense, taijutsu: p.offense.taijutsu + t.gain }, taijutsuCarry: t.carry };
      gains.push({ stat, amount: t.gain });
    } else if (stat === 'ninjutsu' || stat === 'genjutsu') {
      p.offense[stat] += st[stat];
      gains.push({ stat, amount: st[stat] });
    } else if (stat === 'physical' || stat === 'mental') {
      p.resistance[stat] += st[stat];
      gains.push({ stat, amount: st[stat] });
    } else {
      p.speed += st.speed;
      gains.push({ stat, amount: st.speed });
    }
  }
  return { player: p, mods: {}, effect: { kind: 'statGain', stats: gains } };
}

/** Contrato do animal (evento Invocação): a relíquia que corresponde a ele. */
export const contractFor = (animal: string, data: RoletaData) => data.relics.find((r) => r.roleta?.summon === animal)?.id ?? null;

// ---------------------------------------------------------------------------
// Fim da luta

export interface RFightOutcome {
  won: boolean;
  xp: number;
  boss: boolean;
}

/**
 * Fecha a luta: a vitória recupera HP e chakra por inteiro (v0.61.0: a cura é depois da luta, e o que acontece até a
 * próxima, como a Akatsuki, chega nela), conta os Pesos e o XP (sem subir de nível: a interface mostra uma subida por
 * vez) e avança o passo. Depois do chefe: o baú, só no modo infinito (do 2º ciclo em diante). Derrota encerra a run.
 */
export function finishRoletaFight(prev: RRun, battle: RBattle, data: RoletaData, rng: Rng): { run: RRun; outcome: RFightOutcome } {
  const won = battle.status === 'won';
  const boss = isBossStep(prev, data);
  if (!won) return { run: { ...prev, player: battle.player, status: 'defeat' }, outcome: { won, xp: 0, boss } };
  const fx = relicEffects(battle.player, data);
  let p = fullRestore(trainingWeightsWin(battle.player, data.base));
  // XP do vilão (a ficha da base; o ciclo não muda o XP), com as relíquias de XP.
  const xp = Math.floor(battle.villain.def.xp * fx.xpMult);
  p = gainXp(p, xp, data.base);
  // Pesos de treino (v0.78.0): +1 de taijutsu a cada N vitórias, sem equipar nem perder speed.
  const every = (p.relics ?? []).map((id) => data.relics.find((r) => r.id === id)?.roleta?.taijutsuEveryWins ?? 0).find((n) => n > 0);
  if (every && (prev.wins + 1) % every === 0) p = { ...p, offense: { ...p.offense, taijutsu: p.offense.taijutsu + 1 } };
  const run: RRun = { ...prev, player: p, wins: prev.wins + 1, used: [...prev.used, prev.villainId!], villainId: null, mods: { villainStartsFirst: false, playerStartsFirst: false } };
  if (boss) {
    run.lastBoss = statsOf(battle.villain.def);
    // O baú do chefe só existe no modo infinito (do 2º ciclo em diante): no 1º, o chefe encerra a run (pedido do
    // usuário, 03/12/2026).
    const choices = prev.cycle > 0 ? bossChoices(relicPool(run.player, data), run.player.relics ?? [], data.r.run.bossChoices, 0, rng) : [];
    run.bossChoice = choices.length ? choices : null;
    if (!run.bossChoice) endCycle(run);
  } else run.step++;
  return { run, outcome: { won, xp: xpGain(battle.player, xp, data.base), boss } };
}

/** XP no lugar da relíquia quando não há nenhuma para sortear: fração do custo do nível atual (`rewards.xpPct`). */
export const rewardXp = (player: PlayerState, tier: number, data: RoletaData) => Math.floor(xpToNextLevel(player.level, data.base) * data.r.rewards.xpPct[tier - 1]!);

/** Escolhe a relíquia do baú do chefe e fecha o ciclo. */
export function chooseChest(prev: RRun, id: string, data: RoletaData): RRun {
  if (!prev.bossChoice?.includes(id)) throw new Error('relíquia fora do baú');
  const run: RRun = { ...prev, player: gainRoletaRelic(prev.player, id, data), bossChoice: null };
  endCycle(run);
  return run;
}

/** Fim do ciclo: no 1º, a run conta como vencida (conquistas de vitória); a interface oferece o próximo ciclo. */
function endCycle(run: RRun): void {
  if (run.cycle === 0) run.status = 'victory';
  else continueInPlace(run);
}

function continueInPlace(run: RRun): void {
  run.cycle++;
  run.step = 0;
  run.used = [];
  run.villainId = null;
  run.status = 'inProgress';
}

/** Modo infinito: depois da vitória do 1º ciclo, segue para o próximo (dos seguintes, o ciclo emenda sozinho). */
export function continueRoletaCycle(prev: RRun, data: RoletaData): RRun {
  if (!canContinueRoleta(prev, data)) throw new Error('só a run vencida no caminho do infinito segue de ciclo');
  const run = { ...prev };
  continueInPlace(run);
  return run;
}
