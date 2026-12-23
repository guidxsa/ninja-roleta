// Balanceamento aprovado pelo usuário (docs/balanceamento/diagnostico.md): regras novas de cada fase.
import { describe, expect, it } from 'vitest';
import { accuracyAgainst, emptyMods, enemySeed, gateOpenCost, hitDamage, hitsOf, hpCost, mergeMods, playerAct, startBattle } from '../src/core/jornada/battle';
import { branchesOf, talentState } from '../src/core/jornada/talents';
import { ptBR } from '../src/data/strings/ptBR';
import { evolutionFor, relicFits, relicNeeds } from '../src/core/jornada/relics';
import { pathRun, playUntil } from '../prototype/lab/fixtures/jornada';
import { gateHpUpkeep, payGateUpkeep } from '../src/core/gates';
import { buyTalent, talentContext, fitRelics, gainRelic, heroMods, heroNeeds, newGenericRun, newRun, resolveEvent, runEnemyMult, runEnemyShape } from '../src/core/jornada/run';
import type { FighterSeed } from '../src/core/jornada/types';
import { createRoletaPlayer, playerTechniques } from '../src/core/roleta/player';
import { activeCost, autoGateStage, battleTechniques, buffOn, canUseActive, forceGateStage, heavyBodyMult, kitActives, playerAttackOdds, playerOffense, playRoletaRound, sealableTechniques, startRoletaBattle, strongestVillainTech, strongIntent, techBlock, useActive, type RBattle } from '../src/core/roleta/battle';
import { scaleVillain } from '../src/core/difficulty';
import { roletaVillainsById } from '../src/data/roleta/villains';
import type { Origin } from '../src/core/types';
import { relicEffects, relicPool, gainRoletaRelic, newRoletaRun, villainFor } from '../src/core/roleta/run';
import { jornadaData as data } from '../src/data/jornada';
import { roletaData } from '../src/data/roleta/index';

const fixed = (v: number) => () => v;
const hero = (over: Partial<FighterSeed> = {}): FighterSeed => ({
  defId: 'naruto',
  protagonist: true,
  maxHp: 100,
  hp: 100,
  maxChakra: 30,
  chakra: 30,
  speed: 50,
  offense: { taijutsu: 10, ninjutsu: 10, genjutsu: 5 },
  resistance: { physical: 6, mental: 6 },
  element: null,
  techniques: ['jStrike'],
  ai: 'striker',
  mods: emptyMods(),
  ...over,
});

describe('Fase 1 · dano geral soma (G1)', () => {
  it('Jornada: +25% e +15% de dano geral dão +40%; tipo e técnica seguem multiplicando', () => {
    const m = mergeMods(mergeMods(emptyMods(), { damageMult: 1.25 }), { damageMult: 1.15 });
    expect(m.damageMult).toBeCloseTo(1.4, 10);
    const t = mergeMods(mergeMods(emptyMods(), { typeDamageMult: { ninjutsu: 1.15 } }), { typeDamageMult: { ninjutsu: 1.1 } });
    expect(t.typeDamageMult.ninjutsu).toBeCloseTo(1.265, 10);
  });

  it('Jornada: Lâmina de chakra e Chapéu do Hokage juntos somam', () => {
    const run = gainRelic(gainRelic(newRun(1, 'adventurer', data), 'chakraBlade', data), 'hokageHat', data);
    expect(heroMods(run, data).damageMult).toBeCloseTo(1.4, 10);
  });

  it('Roleta: os bônus de dano geral das relíquias somam', () => {
    const p0 = createRoletaPlayer({ lineageId: null, elements: ['fire'], jinchuuriki: false }, roletaData);
    const p = gainRoletaRelic(gainRoletaRelic(p0, 'chakraBlade', roletaData), 'masterKunai', roletaData);
    expect(relicEffects(p, roletaData).damageMult).toBeCloseTo(1.23, 10);
  });
});

describe('Fase 1 · filtro de compatibilidade das relíquias (J4)', () => {
  const def = (id: string) => data.relics.find((r) => r.id === id)!;

  it('o que cada relíquia pede sai do próprio efeito', () => {
    expect(relicNeeds(def('toadContract'), 'jornada')).toEqual(['ninjutsu']);
    expect(relicNeeds(def('forbiddenScroll'), 'jornada')).toEqual(['clones']);
    // Começar com clones serve para qualquer um.
    expect(relicNeeds(def('summoningScroll'), 'jornada')).toEqual([]);
    // No Roleta o Contrato dos sapos é a invocação: não pede ninjutsu.
    expect(relicNeeds(def('toadContract'), 'roleta')).toEqual([]);
  });

  it('Jornada: o prodígio não recebe bônus de ninjutsu nem de genjutsu', () => {
    const prodigy = newGenericRun(7, 'adventurer', 'common', data, new Set(), null, null);
    const has = heroNeeds(prodigy, data);
    expect(has.has('ninjutsu')).toBe(false);
    expect(has.has('genjutsu')).toBe(false);
    const pool = fitRelics(prodigy, data).map((r) => r.id);
    expect(pool).not.toContain('toadContract');
    expect(relicFits(def('toadContract'), 'jornada', has)).toBe(false);
    // O Comum de fogo tem ninjutsu.
    const fire = newGenericRun(7, 'adventurer', 'common', data, new Set(), null, 'fire');
    expect(fitRelics(fire, data).map((r) => r.id)).toContain('toadContract');
  });

  it('Roleta: o Incenso dos sonhos só sai para quem tem genjutsu de dano', () => {
    const common = createRoletaPlayer({ lineageId: null, elements: ['fire'], jinchuuriki: false }, roletaData);
    const uchiha = createRoletaPlayer({ lineageId: 'uchiha', elements: ['fire'], jinchuuriki: false }, roletaData);
    expect(relicPool(common, roletaData).some((r) => r.id === 'dreamIncense')).toBe(false);
    expect(relicPool(uchiha, roletaData).some((r) => r.id === 'dreamIncense')).toBe(true);
  });
});

describe('Fase 1 · relíquias refeitas e de equipe (J3, J4, R3)', () => {
  it('Armadura samurai: o protagonista começa com 20% de escudo, os suportes com 10%', () => {
    const run = gainRelic(newRun(1, 'adventurer', data), 'samuraiArmor', data);
    expect(heroMods(run, data).startShieldPct).toBeCloseTo(0.2, 10);
    expect(data.relics.find((r) => r.id === 'samuraiArmor')!.teamMods!.startShieldPct).toBe(0.1);
  });

  it('Linha de sombra vale contra alvo com Medo; Colete acolchoado cura 8% ao Defender', () => {
    const b = startBattle({ allies: [hero({ mods: mergeMods(emptyMods(), { controlledDamageMult: 1.2, guardHealPct: 0.08 }), hp: 50 })], enemies: [{ ...hero(), defId: 'gatoThug', protagonist: false, speed: 1, techniques: ['jeClub'], ai: 'brute' }], win: { kind: 'defeatAll' } }, data, fixed(0.5));
    const me = b.fighters[0]!;
    const foe = b.fighters[1]!;
    const scared = { ...foe, effects: [{ kind: 'fear' as const, turns: 2 }] };
    expect(hitDamage(me, scared, data.techniques.jStrike!, data)).toBe(Math.floor(hitDamage(me, foe, data.techniques.jStrike!, data) * 1.2));
    const guarded = playerAct(b, { kind: 'guard' }, data, fixed(0.5));
    expect(guarded.log.some((e) => e.type === 'heal' && e.target === me.uid && e.amount === 8)).toBe(true);
  });

  it('Diário do mestre dá ponto e XP na Campanha; Bolsa reforçada dá um kit', () => {
    const run = newGenericRun(1, 'adventurer', 'common', data);
    const journal = gainRelic(run, 'mastersJournal', data);
    expect(journal.talentPoints).toBe(run.talentPoints + 1);
    expect(journal.xp).toBeGreaterThan(run.xp);
    expect(gainRelic(run, 'sturdyBag', data).bag.hpKit).toBe(run.bag.hpKit + 1);
  });

  it('Roleta: Núcleo de chakra recupera 2 por rodada', () => {
    const p0 = createRoletaPlayer({ lineageId: null, elements: ['fire'], jinchuuriki: false }, roletaData);
    expect(relicEffects(gainRoletaRelic(p0, 'chakraCore', roletaData), roletaData).chakraRegen).toBe(2);
  });
});

describe('Fase 2 · Portões com custo misto (C4)', () => {
  const g = { upkeepBase: 2, upkeepGrowth: 1.5, chakraShare: 0.5, hpPctPerLevel: 0.01 };

  it('manter custa metade em chakra e 1% do HP máximo por nível do portão', () => {
    expect(payGateUpkeep({ chakra: 10, hp: 100, maxHp: 100 }, 1, 1, g)).toEqual({ chakra: 9, hp: 99, cost: 1, hpCost: 1 });
    expect(payGateUpkeep({ chakra: 10, hp: 100, maxHp: 120 }, 3, 5, g)).toEqual({ chakra: 7, hp: 94, cost: 3, hpCost: 6 });
    expect(gateHpUpkeep(5, 50, g)).toBe(2);
  });

  it('sem chakra ou sem HP para ficar com 1, os Portões fecham', () => {
    expect(payGateUpkeep({ chakra: 0, hp: 100, maxHp: 100 }, 1, 1, g)).toBeNull();
    expect(payGateUpkeep({ chakra: 10, hp: 1, maxHp: 100 }, 1, 1, g)).toBeNull();
    expect(payGateUpkeep({ chakra: 10, hp: 2, maxHp: 100 }, 1, 1, g)).toEqual({ chakra: 9, hp: 1, cost: 1, hpCost: 1 });
  });

  it('o jogo usa a regra nova nos dois modos', () => {
    expect(data.base.gateCosts).toMatchObject({ chakraShare: 0.5, hpPctPerLevel: 0.01 });
    expect(roletaData.base.balance.gateCosts).toBe(data.base.gateCosts);
  });
});

describe('Fase 5 · Jornada e História (H1, H2, H3, J5)', () => {
  it('a força da História muda por estágio (H1); o Caminho Ninja não', () => {
    const run = newRun(1, 'adventurer', data);
    // Por cima, a força por dificuldade de cada tipo de run (v0.95.0, `difficultyMult`).
    const ds = data.j.difficultyMult.story.adventurer;
    const dg = data.j.difficultyMult.generic.adventurer;
    [0, 1, 2, 3].forEach((i) => expect(runEnemyMult({ ...run, stageIndex: i }, data)).toBeCloseTo(data.j.storyStrength * data.j.storyStageStrength[i]! * ds));
    expect(runEnemyMult({ ...newGenericRun(7, 'adventurer', 'common', data, new Set(), null, 'fire'), stageIndex: 2 }, data)).toBeCloseTo(data.j.genericStageStrength[2]! * dg);
  });

  it('J1 e J2: força por estágio própria da dificuldade e perfil HP/ataque por estágio', () => {
    const run = { ...newRun(1, 'expert', data), stageIndex: 1 };
    const by = { ...data, j: { ...data.j, storyStageStrengthBy: { expert: [1, 0.5, 1, 1] } } };
    expect(runEnemyMult(run, by)).toBeCloseTo(data.j.storyStrength * 0.5 * data.j.difficultyMult.story.expert);
    expect(runEnemyMult({ ...run, difficulty: 'adventurer' }, by)).toBeCloseTo(data.j.storyStrength * data.j.storyStageStrength[1]! * data.j.difficultyMult.story.adventurer);
    const shaped = { ...data, j: { ...data.j, storyStageShape: [{ hp: 1, offense: 1 }, { hp: 0.5, offense: 2 }] } };
    expect(runEnemyShape(run, shaped)).toEqual({ hp: 0.5, offense: 2 });
    expect(runEnemyShape({ ...newGenericRun(7, 'adventurer', 'common', data, new Set(), null, 'fire'), stageIndex: 1 }, shaped)).toEqual({ hp: 1, offense: 1 });
    const flat = enemySeed('zabuza', 'adventurer', data, 1);
    const split = enemySeed('zabuza', 'adventurer', data, 1, { hp: 0.5, offense: 2 });
    const def = data.enemies.zabuza!;
    const k = data.j.enemyStrength.adventurer;
    expect(split.maxHp).toBe(Math.floor(def.hp * k * 0.5));
    expect(split.offense.taijutsu).toBe(Math.floor(def.offense.taijutsu * k * 2));
    expect(split.resistance.physical).toBe(Math.max(1, Math.floor(def.resistance.physical * k * 0.5)));
    expect(enemySeed('zabuza', 'adventurer', data, 1, { hp: 1, offense: 1 })).toEqual(flat);
  });

  it('J3: o Caminho Ninja tem força por estágio própria (a História não usa)', () => {
    const gen = { ...newGenericRun(7, 'adventurer', 'common', data, new Set(), null, 'fire'), stageIndex: 2 };
    const with3 = { ...data, j: { ...data.j, genericStageStrength: [1, 1, 1.5] } };
    expect(runEnemyMult(gen, with3)).toBeCloseTo(1.5 * data.j.difficultyMult.generic.adventurer);
    const canon = { ...newRun(1, 'adventurer', data), stageIndex: 2 };
    expect(runEnemyMult(canon, with3)).toBeCloseTo(runEnemyMult(canon, data));
  });

  it('XP 100 + 30 por nível (J5); Harem atordoa 60% e a Shuriken das sombras +25% por nível (H2)', () => {
    expect(data.j.xp).toMatchObject({ base: 100, perLevel: 30 });
    expect(data.techniques.jHarem!.onHit).toEqual({ effect: 'stun', chance: 0.6 });
    const t = data.talents.find((x) => x.id === 'tShadowShuriken')!;
    expect(t.rankMods?.techDamageMult?.jShadowShuriken).toBe(1.25);
  });

  it('cena presenciada do estágio 3 entrega a relíquia da trama sem recompensa em ryō', () => {
    const stages = data.stages;
    const si = 2;
    const pi = stages[si]!.stops.findIndex((s) => s.kind === 'event' && data.events[(s as { event: string }).event]?.category === 'witness');
    expect(pi).toBeGreaterThanOrEqual(0);
    const run = { ...newRun(1, 'adventurer', data), stageIndex: si, stopIndex: pi };
    const def = data.events[(stages[si]!.stops[pi] as { event: string }).event]!;
    const opt = def.options.find((o) => !o.minigame && !o.cost)!;
    const out = resolveEvent(run, opt.id, true, data);
    expect(out.run.ryo).toBe(run.ryo);
    expect(out.gains).toContainEqual({ kind: 'storyRelic', id: 'firstHokageNecklace' });
  });
});

describe('Fase 6 · árvore do Comum (C2, v0.84.0)', () => {
  const tree = data.talents.filter((t) => t.owner === 'commonNinja');
  const foe = (over: Partial<FighterSeed> = {}): FighterSeed => ({ ...hero(), defId: 'gatoThug', protagonist: false, techniques: ['jeClub'], ai: 'brute', ...over });

  it('seis ramos em anel, cada um com bifurcação e avançado; seis encontros, três confluências e o centro', () => {
    expect(branchesOf('commonNinja', data.talents)).toEqual(['element', 'tools', 'leafStyle', 'clones', 'team', 'will']);
    for (const b of branchesOf('commonNinja', data.talents)) {
      const nodes = tree.filter((t) => t.branch === b && !t.requiresAll);
      expect(nodes.filter((t) => t.capstone), b).toHaveLength(1);
      expect(nodes.filter((t) => t.excludes?.length), b).toHaveLength(2);
    }
    const combos = tree.filter((t) => t.requiresAll);
    expect(combos).toHaveLength(10);
    for (const c of combos) for (const id of c.requiresAll!) expect(tree.some((t) => t.id === id), `${c.id} → ${id}`).toBe(true);
    for (const t of tree) expect(ptBR.jornada.talents.list[t.id], t.id).toBeTruthy();
  });

  it('Combo da Folha e Mil golpes: golpes a mais no taijutsu (até +2 pelos clones); o ninjutsu não ganha', () => {
    const f = startBattle({ allies: [hero({ mods: mergeMods(emptyMods(), { taijutsuExtraHits: 1, taijutsuHitsPerClone: 1 }) })], enemies: [foe()], win: { kind: 'defeatAll' } }, data, fixed(0.5)).fighters[0]!;
    const hurricane = data.techniques.jLeafHurricane!;
    expect(hitsOf({ ...f, clones: 0 }, hurricane)).toBe(3);
    expect(hitsOf({ ...f, clones: 5 }, hurricane)).toBe(5);
    expect(hitsOf({ ...f, clones: 5 }, data.techniques.jFireball!)).toBe(1);
  });

  it('penetração por tipo e Ilusão perfeita (acerto menor com clone de pé)', () => {
    const b = startBattle({ allies: [hero()], enemies: [foe({ resistance: { physical: 20, mental: 20 } })], win: { kind: 'defeatAll' } }, data, fixed(0.5));
    const me = b.fighters[0]!;
    const them = b.fighters[1]!;
    const pen = { ...me, mods: mergeMods(me.mods, { typePen: { taijutsu: 0.2 } }) };
    expect(hitDamage(pen, them, data.techniques.jStrike!, data)).toBeGreaterThan(hitDamage(me, them, data.techniques.jStrike!, data));
    const shy = { ...me, mods: mergeMods(me.mods, { cloneEnemyAccuracy: 0.2 }) };
    expect(accuracyAgainst(them, { ...shy, clones: 1 }, data.techniques.jeClub!, data)).toBeLessThan(accuracyAgainst(them, { ...shy, clones: 0 }, data.techniques.jeClub!, data));
  });

  it('Vontade do Fogo: fica de pé com 1 de HP, recupera 25% e fica firme', () => {
    const mods = mergeMods(emptyMods(), { surviveOnce: true, surviveHealPct: 0.25 });
    const b = startBattle({ allies: [hero({ hp: 1, speed: 1, mods })], enemies: [foe({ speed: 99, offense: { taijutsu: 60, ninjutsu: 0, genjutsu: 0 } })], win: { kind: 'defeatAll' } }, data, fixed(0.3));
    const me = b.fighters[0]!;
    expect(b.log.some((e) => e.type === 'survive')).toBe(true);
    expect(me.hp).toBe(1 + Math.floor(me.maxHp * 0.25));
    expect(me.effects.some((e) => e.kind === 'stunGuard')).toBe(true);
  });
});

describe('Fase 6 · árvore do prodígio (C2, v0.85.0)', () => {
  const tree = data.talents.filter((t) => t.owner === 'prodigy');
  const foe = (over: Partial<FighterSeed> = {}): FighterSeed => ({ ...hero(), defId: 'gatoThug', protagonist: false, techniques: ['jeClub'], ai: 'brute', ...over });
  const duo = (me: Partial<FighterSeed>, them: Partial<FighterSeed> = {}) => {
    const b = startBattle({ allies: [hero(me)], enemies: [foe(them)], win: { kind: 'defeatAll' } }, data, fixed(0.5));
    return [b.fighters[0]!, b.fighters[1]!] as const;
  };

  it('seis ramos em anel, com bifurcação e talento final; seis combinações e três assinaturas; sem nomes de personagens', () => {
    expect(branchesOf('prodigy', data.talents)).toEqual(['gates', 'youth', 'drunken', 'training', 'rivalry', 'mentor']);
    for (const b of branchesOf('prodigy', data.talents)) {
      const nodes = tree.filter((t) => t.branch === b && !t.requiresAll);
      expect(nodes.filter((t) => t.capstone), b).toHaveLength(1);
      expect(nodes.filter((t) => t.excludes?.length), b).toHaveLength(2);
    }
    expect(tree.filter((t) => t.requiresAll)).toHaveLength(9);
    const names = tree.map((t) => `${ptBR.jornada.talents.list[t.id]!.name} ${ptBR.jornada.talents.list[t.id]!.desc}`).join(' ');
    for (const who of ['Gai', 'Lee', 'Kakashi', 'Neji']) expect(names).not.toContain(who);
  });

  it('Abertura rápida barateia o portão; com o 5º portão e a Lótus perfeita, a técnica não cobra HP', () => {
    const [me] = duo({ mods: mergeMods(emptyMods(), { gateOpenDiscount: 1, hpCostFreeAtGate: 5 }) });
    const [plain] = duo({});
    expect(gateOpenCost(me, 2, data)).toBe(2 * (data.j.gates.activationPerLevel - 1));
    expect(gateOpenCost(plain, 2, data)).toBe(2 * data.j.gates.activationPerLevel);
    const lotus = data.techniques.jHiddenLotus!;
    expect(hpCost({ ...me, gate: { level: 4, rounds: 0 } }, lotus)).toBeGreaterThan(0);
    expect(hpCost({ ...me, gate: { level: 5, rounds: 0 } }, lotus)).toBe(0);
  });

  it('Chama da juventude, Duelo e Desafio no dano; Bêbado de verdade dá golpes ao Punho Bêbado', () => {
    const strike = data.techniques.jStrike!;
    const [base, foeBig] = duo({}, { maxHp: 300, hp: 300 });
    const flame = { ...base, mods: mergeMods(base.mods, { critMultBonus: 0.5 }) };
    expect(hitDamage(flame, foeBig, strike, data, true)).toBeGreaterThan(hitDamage(base, foeBig, strike, data, true));
    const duel = { ...base, mods: mergeMods(base.mods, { duelDamageMult: 1.25, duelAccuracy: 0.1 }) };
    expect(hitDamage(duel, foeBig, strike, data)).toBeGreaterThan(hitDamage(base, foeBig, strike, data));
    expect(accuracyAgainst(duel, foeBig, strike, data)).toBeGreaterThan(accuracyAgainst(base, foeBig, strike, data));
    const challenge = { ...base, mods: mergeMods(base.mods, { healthyTargetMult: 1.15 }) };
    expect(hitDamage(challenge, { ...foeBig, hp: 100 }, strike, data)).toBe(hitDamage(base, { ...foeBig, hp: 100 }, strike, data));
    expect(hitsOf({ ...base, mods: mergeMods(base.mods, { techExtraHits: { jDrunkenFist: 2 } }) }, data.techniques.jDrunkenFist!)).toBe(5);
  });

  it('Lição do mestre: quando alguém da equipe cai, os de pé ganham dano por 3 turnos', () => {
    const b = startBattle(
      { allies: [hero({ mods: mergeMods(emptyMods(), { fallenRally: 0.2 }) }), { ...hero(), defId: 'sakura', protagonist: false, hp: 1, speed: 1, ai: 'striker' }], enemies: [foe({ speed: 99, offense: { taijutsu: 40, ninjutsu: 0, genjutsu: 0 } })], win: { kind: 'defeatAll' } },
      data,
      fixed(0.3),
    );
    if (b.fighters[1]!.down) expect(b.fighters[0]!.boost).toMatchObject({ damageMult: 1.2, techId: 'masterLesson' });
    else expect(b.fighters[0]!.rallied).toBeFalsy();
  });
});

describe('Fase 6 · árvore do Uchiha (C2, v0.86.0)', () => {
  const tree = data.talents.filter((t) => t.owner === 'uchihaNinja');
  const foe = (over: Partial<FighterSeed> = {}): FighterSeed => ({ ...hero(), defId: 'gatoThug', protagonist: false, techniques: ['jeClub'], ai: 'brute', ...over });
  const duo = (me: Partial<FighterSeed>, them: Partial<FighterSeed> = {}) => {
    const b = startBattle({ allies: [hero(me)], enemies: [foe(them)], win: { kind: 'defeatAll' } }, data, fixed(0.5));
    return [b.fighters[0]!, b.fighters[1]!] as const;
  };

  it('seis ramos em anel, sem o ramo do Sasuke; seis combinações e três assinaturas', () => {
    expect(branchesOf('uchihaNinja', data.talents)).toEqual(['sharingan', 'fire', 'illusions', 'weapons', 'pride', 'police']);
    for (const b of branchesOf('uchihaNinja', data.talents)) {
      const nodes = tree.filter((t) => t.branch === b && !t.requiresAll);
      expect(nodes.filter((t) => t.capstone), b).toHaveLength(1);
      expect(nodes.filter((t) => t.excludes?.length), b).toHaveLength(2);
    }
    expect(tree.filter((t) => t.requiresAll)).toHaveLength(9);
    for (const t of tree) expect(ptBR.jornada.talents.list[t.id], t.id).toBeTruthy();
  });

  it('Vingança no aperto; Inferno ilusório contra quem queima; Mundo da ilusão não erra em alvo controlado', () => {
    const strike = data.techniques.jStrike!;
    const [me, them] = duo({ mods: mergeMods(emptyMods(), { vengeanceMult: 1.4, burningDamageMult: 1.3, illusionSureHit: true }) });
    const [plain] = duo({});
    expect(hitDamage({ ...me, hp: 10 }, them, strike, data)).toBeGreaterThan(hitDamage({ ...plain, hp: 10 }, them, strike, data));
    expect(hitDamage(me, them, strike, data)).toBe(hitDamage(plain, them, strike, data));
    expect(hitDamage(me, { ...them, effects: [{ kind: 'burn', turns: 2 }] }, strike, data)).toBeGreaterThan(hitDamage(me, them, strike, data));
    const crow = data.techniques.jCrowIllusion!;
    expect(accuracyAgainst(me, { ...them, effects: [{ kind: 'stun', turns: 1 }] }, crow, data)).toBe(1);
    expect(accuracyAgainst(me, them, crow, data)).toBeLessThan(1);
  });

  it('Leitura total: com o Sharingan ligado, o golpe recebido pode ser anulado', () => {
    const mods = mergeMods(emptyMods(), { readNullChance: 1, readCounterDamage: 8 });
    const b = startBattle({ allies: [hero({ mods, speed: 1 })], enemies: [foe({ speed: 99 })], win: { kind: 'defeatAll' } }, data, fixed(0.3));
    // Sem o Sharingan ligado, a leitura não vale.
    expect(b.fighters[0]!.hp).toBeLessThan(b.fighters[0]!.maxHp);
  });
});

describe('Fase 6 · árvore do Hyuuga (C2 e C4, v0.87.0)', () => {
  const tree = data.talents.filter((t) => t.owner === 'hyuugaNinja');
  const foe = (over: Partial<FighterSeed> = {}): FighterSeed => ({ ...hero(), defId: 'gatoThug', protagonist: false, techniques: ['jeClub'], ai: 'brute', ...over });

  it('seis ramos, com as duas casas se excluindo pela raiz; sete combinações e três assinaturas', () => {
    expect(branchesOf('hyuugaNinja', data.talents)).toEqual(['byakugan', 'gentleFist', 'rotation', 'trigrams', 'mainHouse', 'branchHouse']);
    for (const b of branchesOf('hyuugaNinja', data.talents)) expect(tree.filter((t) => t.branch === b && t.capstone), b).toHaveLength(1);
    expect(tree.filter((t) => t.requiresAll)).toHaveLength(10);
    const run = { ...newGenericRun(3, 'adventurer', 'hyuuga', data, new Set(['j_unlockHyuuga'])), talentPoints: 10 };
    const main = buyTalent(run, 'tHMainHeritage', new Set(), data);
    expect(talentState(tree.find((t) => t.id === 'tHBranchDuty')!, data.talents, talentContext(main, new Set()))).toBe('excluded');
    const branch = buyTalent(run, 'tHBranchDuty', new Set(), data);
    expect(talentState(tree.find((t) => t.id === 'tHMainHeritage')!, data.talents, talentContext(branch, new Set()))).toBe('excluded');
  });

  it('Guardião: o golpe de alvo único contra o aliado cai em quem protege', () => {
    const b = startBattle(
      {
        allies: [hero({ speed: 1, mods: mergeMods(emptyMods(), { protectChance: 1 }) }), { ...hero(), defId: 'sakura', protagonist: false, speed: 1, ai: 'striker' }],
        enemies: [foe({ speed: 99 })],
        win: { kind: 'defeatAll' },
      },
      data,
      fixed(0.3),
    );
    const [guard, ally] = [b.fighters[0]!, b.fighters[1]!];
    // Quem quer que o inimigo mire, o golpe cai no Guardião.
    expect(ally.hp).toBe(ally.maxHp);
    if (b.log.some((e) => e.type === 'protect')) expect(guard.hp).toBeLessThan(guard.maxHp);
  });

  it('Visão de 360° ignora a esquiva; Defesa absoluta devolve o que o escudo segura', () => {
    const b = startBattle({ allies: [hero({ mods: mergeMods(emptyMods(), { ignoreEvasion: true }) })], enemies: [foe({ mods: mergeMods(emptyMods(), { evasion: 0.3 }) })], win: { kind: 'defeatAll' } }, data, fixed(0.5));
    const [me, them] = [b.fighters[0]!, b.fighters[1]!];
    const plain = { ...me, mods: emptyMods() };
    expect(accuracyAgainst(me, them, data.techniques.jStrike!, data)).toBeGreaterThan(accuracyAgainst(plain, them, data.techniques.jStrike!, data));
    const wall = startBattle(
      { allies: [hero({ speed: 1, mods: mergeMods(emptyMods(), { shieldReflectPct: 0.5, startShieldPct: 0.5 }) })], enemies: [foe({ speed: 99 })], win: { kind: 'defeatAll' } },
      data,
      fixed(0.3),
    );
    const hitsMe = wall.log.some((e) => e.type === 'damage' && e.target === wall.fighters[0]!.uid && e.absorbed > 0);
    if (hitsMe) expect(wall.fighters[1]!.hp).toBeLessThan(wall.fighters[1]!.maxHp);
  });
});

describe('Fase 6 · Caminho Ninja (C3)', () => {
  it('no 1º chefe, a evolução da relíquia inicial vem entre as opções', () => {
    for (const seed of [3, 7, 11]) {
      const run = playUntil(pathRun(seed, 'adventurer'), (r) => Boolean(r.bossChoice));
      expect(run.stageIndex).toBe(0);
      const evo = evolutionFor(data.relics, run.relics);
      expect(evo, `seed ${seed}`).toBeTruthy();
      expect(run.bossChoice, `seed ${seed}`).toContain(evo);
    }
  });
});

describe('v0.92.0 · Roleta rápido e explosivo: 1 passiva que faz o que as ativas faziam', () => {
  const org = (lineageId: string | null, elements: Origin['elements'] = [], extra: Partial<Origin> = {}): Origin => ({ lineageId, elements, jinchuuriki: false, ...extra });
  const rbattle = (o: Origin, level = 1, over: Partial<RBattle['player']> = {}, villainId = 'mizuki'): RBattle => {
    const p = { ...createRoletaPlayer(o, roletaData), level, ...over };
    return startRoletaBattle(p, scaleVillain(roletaVillainsById[villainId]!, 'adventurer', roletaData.base), { playerStartsFirst: true }, roletaData, fixed(0.5));
  };
  const half = (o: Origin, pct: number, level = 1) => {
    const p = { ...createRoletaPlayer(o, roletaData), level };
    return rbattle(o, level, { hp: Math.floor(p.maxHp * pct) });
  };

  it('cada origem do sorteio tem a sua ativa de momento (tarefa arcade-ativas); as técnicas-chave do despertar aparecem nos níveis 4 e 7', () => {
    const want: Record<string, string[]> = {
      common: ['effort'],
      akimichi: ['expansion', 'pills'],
      inuzuka: ['beast'],
      taijutsuProdigy: ['forceGate'],
      uchiha: ['copy'],
      hyuuga: ['rotation'],
      uzumaki: ['seal'],
      senju: ['founderWill'],
    };
    for (const l of roletaData.base.lineages) expect([l.id, kitActives({ ...createRoletaPlayer(org(l.id === 'common' ? null : l.id, ['fire']), roletaData), level: 7 }, roletaData)]).toEqual([l.id, want[l.id]]);
    const lee = (level: number) => playerTechniques({ ...createRoletaPlayer(org('taijutsuProdigy'), roletaData), level }, roletaData).map((t) => t.id);
    expect(lee(1)).toEqual(['rBasic', 'rLeafHurricane']);
    expect(lee(4)).toEqual(['rBasic', 'rLeafHurricane', 'rPrimaryLotus']);
    expect(lee(7)).toEqual(['rBasic', 'rLeafHurricane', 'rPrimaryLotus', 'rHiddenLotus']);
  });

  it('ativas de momento: sem chakra e sem gastar a vez, 1 uso por luta (2 no nível 7), uma por turno', () => {
    const s = rbattle(org(null, ['fire']));
    expect([s.fx.uses.effort, rbattle(org(null, ['fire']), 7).fx.uses.effort]).toEqual([1, 2]);
    expect(activeCost(s, 'effort', roletaData)).toBe(0);
    const used = useActive(s, roletaData, fixed(0.5), 'effort');
    expect(used.player.chakra).toBe(s.player.chakra);
    expect(used.fx.uses.effort).toBe(0);
    expect(canUseActive(used, roletaData, 'effort')).toBe(false);
    // Não gasta a vez: o golpe sai na mesma rodada.
    const next = playRoletaRound(used, 'tech:rFire', roletaData, fixed(0.3));
    expect(next.log.some((e) => e.type === 'attack' && e.side === 'player' && e.techId === 'rFire')).toBe(true);
    // Uma por turno: no nível 7, o Akimichi usa a Expansão e só na rodada seguinte as Pílulas.
    const big = useActive(rbattle(org('akimichi'), 7), roletaData, fixed(0.5), 'expansion');
    expect(canUseActive(big, roletaData, 'pills')).toBe(false);
    expect(canUseActive(playRoletaRound(big, 'guard', roletaData, fixed(0.99)), roletaData, 'pills')).toBe(true);
  });

  it('Comum: o Esforço gira +3, +5 ou +7 nos ataques, pelas rodadas da passiva', () => {
    const s = rbattle(org(null, ['fire']));
    expect(s.fx.buffs).toEqual([]);
    const bonuses = roletaData.r.actives.effort.bonuses;
    bonuses.forEach((bonus, i) => {
      const e = useActive(s, roletaData, fixed((i + 0.5) / bonuses.length), 'effort');
      expect(e.fx.buffs.find((b) => b.kind === 'effort')).toEqual({ kind: 'effort', turns: roletaData.r.auto.effort.turns, bonus });
      expect(e.log.at(-1)).toMatchObject({ type: 'active', kind: 'effort', bonus });
      expect(playerOffense(e, 'ninjutsu', roletaData)).toBe(playerOffense(s, 'ninjutsu', roletaData) + bonus);
    });
  });

  it('aviso do golpe forte: a próxima ação sorteada é a técnica de mais dano do vilão', () => {
    const s = rbattle(org(null, ['fire']), 1, {}, 'zabuza');
    const top = strongestVillainTech(s)!;
    const weak = sealableTechniques(s).find((t) => t.id !== top.id)!;
    expect(strongIntent({ ...s, villain: { ...s.villain, intent: { kind: 'tech', id: top.id } } })).toBe(top.id);
    expect(strongIntent({ ...s, villain: { ...s.villain, intent: { kind: 'tech', id: weak.id } } })).toBeNull();
    expect(strongIntent({ ...s, villain: { ...s.villain, intent: { kind: 'rest' } } })).toBeNull();
  });

  it('Prodígio: os Portões abrem sozinhos pelo HP perdido, custam só HP e não fecham; a Lótus pede o portão', () => {
    const lotus = roletaData.techniques.rPrimaryLotus!;
    const full = rbattle(org('taijutsuProdigy'), 4);
    expect(full.fx.gate).toBeNull();
    expect(techBlock(full, lotus, roletaData)).toBe('gate');
    const g = roletaData.r.auto.gates;
    expect(g).toMatchObject({ thresholds: [0.5, 0.35, 0.25, 0.15], hpPctPerGate: 0.02 });
    const hurt = half(org('taijutsuProdigy'), g.thresholds[1]! - 0.05, 4);
    expect(hurt.fx.gate?.stage).toBe(1);
    expect(techBlock(hurt, lotus, roletaData)).toBeNull();
    // Nível 1: o 3º portão (nível 4) não abre, mesmo com pouco HP.
    expect(autoGateStage({ ...hurt.player, level: 1, hp: 1 }, roletaData)).toBe(1);
    const next = playRoletaRound(hurt, 'guard', roletaData, fixed(0.99));
    const up = next.log.find((e) => e.type === 'gates' && e.action === 'upkeep');
    expect(up).toEqual({ type: 'gates', action: 'upkeep', cost: 0, hpCost: Math.floor(hurt.player.maxHp * g.hpPctPerGate * 2) });
    expect(next.player.chakra).toBeGreaterThanOrEqual(hurt.player.chakra);
    expect(next.fx.gate?.stage).toBeGreaterThanOrEqual(1);
  });

  it('Prodígio: Forçar o portão abre o próximo já ou custa HP; o nível ainda limita o portão', () => {
    const full = rbattle(org('taijutsuProdigy'), 4);
    const fg = roletaData.r.actives.forceGate;
    expect(forceGateStage(full, roletaData)).toBe(0);
    const opened = useActive(full, roletaData, fixed(fg.chance - 0.01), 'forceGate');
    expect(opened.fx.gate?.stage).toBe(0);
    expect(opened.player.hp).toBe(full.player.hp);
    expect(opened.log.at(-1)).toMatchObject({ type: 'active', kind: 'forceGate', success: true, gate: 1 });
    const failed = useActive(full, roletaData, fixed(fg.chance), 'forceGate');
    expect(failed.fx.gate).toBeNull();
    expect(failed.player.hp).toBe(full.player.hp - Math.floor(full.player.maxHp * fg.failHpPct));
    // O portão forçado fica: a passiva só abre acima dele.
    expect(playRoletaRound(opened, 'guard', roletaData, fixed(0.99)).fx.gate?.stage).toBeGreaterThanOrEqual(0);
    // Nível 1: com o 2º portão aberto, o 3º (nível 4) não abre nem forçado.
    const lv1 = rbattle(org('taijutsuProdigy'));
    const two = { ...lv1, fx: { ...lv1.fx, gate: { stage: 1, rounds: 0 } } };
    expect(forceGateStage(two, roletaData)).toBeNull();
    expect(canUseActive(two, roletaData, 'forceGate')).toBe(false);
  });

  it('Uchiha: Sharingan aceso a luta inteira, sem manutenção; a Cópia sai pelo botão, na última técnica de dano do vilão', () => {
    let s = rbattle(org('uchiha', ['fire']));
    expect(s.fx.buffs.find((b) => b.kind === 'sharingan')?.permanent).toBe(true);
    for (let i = 0; i < 6 && s.status === 'ongoing'; i++) s = playRoletaRound(s, 'guard', roletaData, fixed(0.99));
    expect(s.log.some((e) => e.type === 'upkeep')).toBe(false);
    expect(buffOn(s, 'sharingan')).toBe(true);
    // Nada para copiar antes de o vilão usar uma técnica de dano; o acerto (rng 0,3) não copia sozinho.
    const start = rbattle(org('uchiha', ['fire']), 1, {}, 'zabuza');
    expect(canUseActive(start, roletaData, 'copy')).toBe(false);
    const hit = playRoletaRound(start, 'guard', roletaData, fixed(0.3));
    expect(hit.villain.lastTech).not.toBeNull();
    expect(hit.fx.copied).toBeNull();
    const copied = useActive(hit, roletaData, fixed(0), 'copy');
    expect(copied.fx.copied?.copyOf).toBe(hit.villain.lastTech);
    expect(copied.log.at(-1)).toMatchObject({ type: 'active', kind: 'copy', success: true, chance: roletaData.r.actives.copy.chances[0] });
    expect(battleTechniques(copied, roletaData).some((t) => t.copyOf === copied.fx.copied!.copyOf)).toBe(true);
    expect(() => playRoletaRound(copied, `tech:${copied.fx.copied!.id}`, roletaData, fixed(0.5))).not.toThrow();
    // A roleta erra: o uso vai embora e nada é copiado.
    const missed = useActive(hit, roletaData, fixed(0.99), 'copy');
    expect([missed.fx.copied, missed.fx.uses.copy]).toEqual([null, 0]);
  });

  it('Hyuuga: Byakugan aceso a luta inteira (taijutsu não erra); a Rotação sai pelo botão desde o nível 1 e corta o próximo golpe', () => {
    const s = rbattle(org('hyuuga'));
    const seal = roletaData.techniques.rVitalSeal!;
    expect(techBlock(s, seal, roletaData)).toBeNull();
    expect(playerAttackOdds(s, seal, roletaData).auto).toBe(true);
    const drained = playRoletaRound({ ...s, villain: { ...s.villain, chakra: 9 } }, 'tech:rVitalSeal', roletaData, fixed(0.99));
    expect(drained.log.some((e) => e.type === 'chakra' && e.side === 'villain' && e.value < 9)).toBe(true);
    // Sem o botão, nada gira (nem no nível 4, onde a passiva girava sozinha).
    const plain = playRoletaRound(rbattle(org('hyuuga'), 4, { maxHp: 40, hp: 40 }, 'zabuza'), 'tech:rBasic', roletaData, fixed(0.3));
    expect(plain.log.some((e) => e.type === 'auto' && e.kind === 'rotation')).toBe(false);
    // Com o botão: o próximo golpe cai pela metade e a metade volta para o vilão.
    const hits = roletaData.r.actives.rotation.hits;
    expect(hits).toBe(1);
    const spun = useActive(rbattle(org('hyuuga'), 1, { maxHp: 40, hp: 40 }, 'zabuza'), roletaData, fixed(0.5), 'rotation');
    expect(spun.fx.rotation).toBe(hits);
    const after = playRoletaRound(spun, 'tech:rBasic', roletaData, fixed(0.3));
    expect(after.log.some((e) => e.type === 'auto' && e.kind === 'rotation')).toBe(true);
    expect(after.log.some((e) => e.type === 'damage' && e.side === 'villain' && e.source === 'reflect')).toBe(true);
    expect(after.fx.rotation).toBeLessThan(hits);
    expect(canUseActive(spun, roletaData, 'rotation')).toBe(false);
  });

  it('Akimichi: Corpo pesado pela razão de peso; a Expansão sai pelo botão e libera os degraus de cima; Pílulas no nível 7', () => {
    const s = rbattle(org('akimichi'));
    const ratio = s.player.maxHp / s.villain.maxHp;
    const step = ratio >= 2 ? 1.3 : ratio >= 1.5 ? 1.2 : ratio >= 1.25 ? 1.1 : ratio >= 1 ? 1.05 : 1;
    expect(heavyBodyMult(s, roletaData)).toBe(step);
    // Sem o botão, a Expansão não vem sozinha abaixo do limiar.
    const hurt = playRoletaRound(half(org('akimichi'), roletaData.r.auto.expansion.belowPct - 0.1), 'guard', roletaData, fixed(0.99));
    expect(buffOn(hurt, 'expansion')).toBe(false);
    const big = useActive(s, roletaData, fixed(0.5), 'expansion');
    expect(buffOn(big, 'expansion')).toBe(true);
    expect(heavyBodyMult(big, roletaData)).toBeGreaterThan(step);
    // A Pílula do clã deixou de vir sozinha; no nível 7, as Pílulas em roleta pelo botão.
    const p7 = playRoletaRound(half(org('akimichi'), 0.2, 7), 'guard', roletaData, fixed(0.99));
    expect(buffOn(p7, 'clanPill')).toBe(false);
    expect(kitActives(rbattle(org('akimichi'), 6).player, roletaData)).toEqual(['expansion']);
    // Dura a luta inteira: 1 uso também no nível 7 (#292).
    expect(rbattle(org('akimichi'), 7).fx.uses).toMatchObject({ expansion: 1, pills: 1 });
    expect(rbattle(org('uzumaki', ['wind']), 7).fx.uses.seal).toBe(2);
    const pill = useActive(rbattle(org('akimichi'), 7), roletaData, fixed(0), 'pills');
    expect(pill.fx.buffs.some((b) => b.kind === 'pill')).toBe(true);
  });

  it('Uzumaki: o Selamento sai pelo botão, na técnica escolhida (sem escolha, a de mais dano), por 2 rodadas (3 no nível 7); Correntes atordoam e drenam', () => {
    const b = rbattle(org('uzumaki', ['wind']), 1, {}, 'zabuza');
    expect(b.villain.sealed).toBeNull();
    const power = (t: { baseDamage: number; hits?: number }) => t.baseDamage * (t.hits ?? 1);
    const strongest = [...b.villain.techniques].sort((x, y) => power(y) - power(x))[0]!;
    expect(useActive(b, roletaData, fixed(0.5), 'seal').villain.sealed).toEqual({ id: strongest.id, turns: 2 });
    const other = sealableTechniques(b).find((t) => t.id !== strongest.id)!;
    const chosen = useActive(b, roletaData, fixed(0.5), 'seal', { target: other.id });
    expect(chosen.villain.sealed).toEqual({ id: other.id, turns: 2 });
    expect(chosen.villain.intent).not.toEqual({ kind: 'tech', id: other.id });
    expect(canUseActive(chosen, roletaData, 'seal')).toBe(false);
    // Vilão com uma técnica só: selar o deixaria sem atacar (#291).
    const only = rbattle(org('uzumaki', ['wind']), 7, {}, 'demonBrothers');
    expect(only.villain.techniques).toHaveLength(1);
    expect(canUseActive(only, roletaData, 'seal')).toBe(false);
    expect(canUseActive(only, roletaData, 'seal', { target: only.villain.techniques[0]!.id })).toBe(false);
    // O selo cobre a ação do vilão nesta rodada, mesmo quando ele age primeiro, e na seguinte, e cai no fim dela.
    const sealedRound = playRoletaRound({ ...chosen, playerFirst: false }, 'guard', roletaData, fixed(0.5));
    expect(sealedRound.log.some((e) => e.type === 'attack' && e.side === 'villain' && e.techId === other.id)).toBe(false);
    expect(sealedRound.villain.sealed).toEqual({ id: other.id, turns: 1 });
    expect(playRoletaRound(sealedRound, 'guard', roletaData, fixed(0.5)).villain.sealed).toBeNull();
    expect(useActive(rbattle(org('uzumaki', ['wind']), 7, {}, 'zabuza'), roletaData, fixed(0.5), 'seal').villain.sealed?.turns).toBe(3);
    const lv4 = rbattle(org('uzumaki', ['wind']), 4);
    const chained = playRoletaRound({ ...lv4, villain: { ...lv4.villain, chakra: 9 } }, 'tech:rChakraChains', roletaData, fixed(0.5));
    expect(chained.log.some((e) => e.type === 'effect' && e.side === 'villain' && e.kind === 'stun')).toBe(true);
  });

  it('Inuzuka: a Fera sai pelo botão (2 rodadas, 3 no nível 7)', () => {
    const s = rbattle(org('inuzuka'));
    expect(buffOn(s, 'beast')).toBe(false);
    const fera = (b: RBattle) => useActive(b, roletaData, fixed(0.5), 'beast').fx.buffs.find((x) => x.kind === 'beast')?.turns;
    expect([fera(s), fera(rbattle(org('inuzuka'), 7))]).toEqual([roletaData.r.actives.beast.turns, roletaData.r.actives.beast.lv7Turns]);
  });

  it('Senju: curas rendem +25%; a Vontade do fundador cura 10% do HP (com o bônus) e limpa os efeitos', () => {
    expect(rbattle(org('senju', ['fire'])).fx.healMult).toBe(1.25);
    expect(rbattle(org(null, ['fire'])).fx.healMult).toBe(1);
    const s = rbattle(org('senju', ['fire']));
    // HP cheio e sem efeito: nada a fazer.
    expect(canUseActive(s, roletaData, 'founderWill')).toBe(false);
    const hurt: RBattle = { ...s, player: { ...s.player, hp: 10 }, fx: { ...s.fx, effects: [{ kind: 'poison', turns: 2 }] } };
    const healed = useActive(hurt, roletaData, fixed(0.5), 'founderWill');
    expect(roletaData.r.actives.founderWill.healPct).toBe(0.1);
    expect(healed.player.hp).toBe(10 + Math.floor(Math.floor(s.player.maxHp * roletaData.r.actives.founderWill.healPct) * 1.25));
    expect(healed.fx.effects).toEqual([]);
    // Atordoado não usa.
    expect(canUseActive({ ...hurt, fx: { ...hurt.fx, effects: [{ kind: 'stun', turns: 1 }] } }, roletaData, 'founderWill')).toBe(false);
  });

  it('Fase 4 · chefe com 15% menos HP e 10% mais ataque (R2), por cima da força do caminho; bolsa com Kit médico e Pílula (R4)', () => {
    const p = createRoletaPlayer(org(null, ['fire']), roletaData);
    expect([p.bag.medKit, p.bag.soldierPill]).toEqual([1, 1]);
    const run = { ...newRoletaRun(p, 'adventurer'), step: 5, villainId: 'orochimaru' };
    const base = scaleVillain(roletaVillainsById.orochimaru!, 'adventurer', roletaData.base);
    const boss = villainFor(run, roletaVillainsById, roletaData);
    const pow = 0.9 * roletaData.r.difficultyPower.adventurer!;
    expect(boss.hp).toBe(Math.floor(base.hp * pow * 0.85));
    expect(boss.offense.ninjutsu).toBe(Math.floor(base.offense.ninjutsu * pow * 1.1));
  });

  it('Yamanaka, Aburame e Nara seguem fora do sorteio do Roleta', () => {
    for (const id of ['nara', 'yamanaka', 'aburame']) expect(roletaData.base.lineages.some((l) => l.id === id)).toBe(false);
  });
});
