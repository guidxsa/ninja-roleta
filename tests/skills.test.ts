import { describe, expect, it } from 'vitest';
import {
  activeUses,
  availableActions,
  canDojutsuExtra,
  canFreeActive,
  DOG_ATTACK,
  canGenius,
  effectiveOffense,
  effectiveSpeed,
  heavyBodyMult,
  geniusUses,
  illusionDamage,
  mentalEscapeChance,
  playerGenjutsuHitChance,
  playerResistance,
  playRound,
  possessionOptions,
  sharinganStage,
  startBattle,
  villainResistance,
  type BattleEvent,
  type BattleState,
  devourPreview,
  insectsPerHit,
  maxInsects,
} from '../src/core/combat';
import { applyLevelUp, createPlayer, gainXp, learnTechnique, upgradeTechnique, type PlayerState } from '../src/core/player';
import { applyPremium, chooseUpgrade, learnableTechniques, levelUp } from '../src/core/progression';
import type { Element, Origin, VillainPassive } from '../src/core/types';
import { formulaData as gameData } from './helpers';
import { levelTechniques, lineageTechniques, lineTechniques, premiumTechniques, techniquesById } from '../src/data/techniques';
import { villainsById } from '../src/data/villains';
import { battle, hold, noRegen, seq, testVillain, withInitiative } from './helpers';
const at = (p: PlayerState, level: number): PlayerState => ({ ...p, level });

const common: Origin = { lineageId: null, elements: ['fire'], jinchuuriki: false };
const uchiha: Origin = { lineageId: 'uchiha', elements: ['fire'], jinchuuriki: false };
const hyuuga: Origin = { lineageId: 'hyuuga', elements: ['water'], jinchuuriki: false };
const prodigy: Origin = { lineageId: 'taijutsuProdigy', elements: [], jinchuuriki: false };
const clan = (id: string, element: Element | null = 'earth'): Origin => ({ lineageId: id, elements: element ? [element] : [], jinchuuriki: false });

const ofType = <T extends BattleEvent['type']>(log: BattleEvent[], type: T) =>
  log.filter((e): e is Extract<BattleEvent, { type: T }> => e.type === type);
const ofRound = (prev: BattleState, next: BattleState) => next.log.slice(prev.log.length);

/** Sobe o jogador até `level`. */
function toLevel(p: PlayerState, level: number): PlayerState {
  while (p.level < level) p = applyLevelUp(gainXp(p, 10_000, gameData), gameData);
  return p;
}

const active = (s: BattleState): BattleState => ({
  ...s,
  playerFx: { ...s.playerFx, dojutsuActive: true, dojutsuTurns: gameData.balance.dojutsu.duration },
});

describe('skill set por categoria, técnicas de nível e linhas', () => {
  it('técnicas de nível com dano batem mais e custam mais que o Taijutsu básico', () => {
    for (const t of levelTechniques.filter((t) => t.baseDamage > 0)) {
      const basic = techniquesById.basicTaijutsu!;
      expect(t.baseDamage * (t.hits ?? 1)).toBeGreaterThan(basic.baseDamage * (basic.hits ?? 1));
      expect(t.chakraCost).toBeGreaterThan(basic.chakraCost);
    }
  });

  it('cada nível de uma linha bate mais e custa mais que o anterior', () => {
    for (const t of lineTechniques) {
      const prev = Object.values(techniquesById).find((b) => b.line === t.line && b.lineLevel === t.lineLevel! - 1)!;
      expect(t.baseDamage * (t.hits ?? 1)).toBeGreaterThan(prev.baseDamage * (prev.hits ?? 1));
      expect(t.chakraCost).toBeGreaterThan(prev.chakraCost);
    }
  });

  it('no nível 4 o comum ganha 1 upgrade grátis: a linha de fogo sobe para o nível II no mesmo espaço', () => {
    const lv3 = toLevel(createPlayer(common, gameData), 3);
    const step = levelUp(gainXp(lv3, 10_000, gameData), gameData);
    expect(step.effect).toMatchObject({ kind: 'levelUp', level: 4, learned: [], upgrades: 1 });
    expect(step.player.techniques).toEqual(['basicTaijutsu', 'fireSpark']);
    const up = chooseUpgrade(step.player, 'fireSpark', gameData);
    expect(up.effect).toEqual({ kind: 'techniqueUpgrade', from: 'fireSpark', techniqueId: 'phoenixFlower', level: 2 });
    expect(up.player.techniques).toEqual(['basicTaijutsu', 'phoenixFlower']);
    expect(up.player.pendingUpgrades).toBe(0);
    const actions = availableActions(startBattle(up.player, testVillain()), gameData);
    expect(actions).toEqual(expect.arrayContaining(['tech:basicTaijutsu', 'tech:phoenixFlower']));
    expect(actions).not.toContain('tech:fireSpark');
  });

  it('o teto pelo nível do personagem: nível II só a partir do 4, III a partir do 7', () => {
    const p = createPlayer(common, gameData);
    expect(() => upgradeTechnique(p, 'fireSpark', gameData)).toThrow();
    const lv4 = upgradeTechnique(toLevel(p, 4), 'fireSpark', gameData);
    expect(() => upgradeTechnique(lv4, 'phoenixFlower', gameData)).toThrow();
    expect(upgradeTechnique(toLevel(lv4, 7), 'phoenixFlower', gameData).techniques).toContain('greatBlaze');
  });

  it('no nível 7 vêm as mais fortes; os combos de taijutsu são do prodígio, Rotação do Hyuuga e Rolo Colossal do Akimichi', () => {
    // A linha elemental não sobe sozinha: o comum chega ao 7 com 2 upgrades à escolha (marcos 4 e 7).
    const common7 = toLevel(createPlayer(common, gameData), 7);
    expect(common7.techniques).toEqual(['basicTaijutsu', 'fireSpark']);
    expect(common7.pendingUpgrades).toBe(2);
    expect(toLevel(createPlayer(prodigy, gameData), 7).techniques).toEqual(['basicTaijutsu', 'leafHurricane', 'primaryLotus', 'hiddenLotus']);
    const hyuuga7 = toLevel(createPlayer(hyuuga, gameData), 7).techniques;
    expect(hyuuga7).toContain('rotation');
    expect(hyuuga7).not.toContain('primaryLotus');
    expect(toLevel(createPlayer(clan('akimichi'), gameData), 4).techniques).toContain('humanBoulder');
    expect(() => learnTechnique(createPlayer(hyuuga, gameData), 'hiddenLotus', gameData)).toThrow();
  });

  it('Uchiha recebe genjutsu de nível; quem aprende um genjutsu libera a categoria', () => {
    expect(toLevel(createPlayer(uchiha, gameData), 4).techniques).toContain('fearIllusion');
    const lv4 = toLevel(createPlayer(common, gameData), 4);
    expect(lv4.techniques).not.toContain('fearIllusion');
    expect(learnTechnique(lv4, 'crowIllusion', gameData).techniques).toEqual(expect.arrayContaining(['crowIllusion', 'fearIllusion']));
  });

  it('técnicas de nível, de linhagem, níveis II e III das linhas e premium não saem na recompensa "nova técnica"', () => {
    const special = [...levelTechniques, ...lineageTechniques, ...lineTechniques, ...premiumTechniques].map((t) => t.id);
    for (const o of [common, uchiha, hyuuga, prodigy, clan('nara')]) {
      const pool = learnableTechniques(toLevel(createPlayer(o, gameData), 9), gameData);
      expect(pool.filter((id) => special.includes(id))).toEqual([]);
    }
  });

  it('Impacto Concentrado: ninguém nasce com ele; sai na recompensa e serve a todas as origens', () => {
    for (const o of [common, uchiha, hyuuga, prodigy]) {
      const p = createPlayer(o, gameData);
      expect(p.techniques).not.toContain('empoweredTaijutsu');
      expect(learnableTechniques(p, gameData)).toContain('empoweredTaijutsu');
    }
  });

  it('Impacto Concentrado gasta chakra e bate mais forte que o Taijutsu básico', () => {
    const p = learnTechnique(createPlayer(common, gameData), 'empoweredTaijutsu', gameData);
    const s1 = playRound(startBattle(p, testVillain({ hp: 200 }), { playerStartsFirst: true }), 'tech:empoweredTaijutsu', seq(0.5), gameData);
    // 14 + 10 − 7 = 17, contra 11 do básico
    expect(ofType(s1.log, 'attack')[0]).toMatchObject({ techniqueId: 'empoweredTaijutsu', damage: 17 });
    expect(s1.player.chakra).toBe(27);
  });
});

describe('ficha de técnica', () => {
  it('golpes: cada golpe rola o próprio acerto (Enxame do Aburame, 2 golpes; cada acerto prende 2 insetos)', () => {
    const p = createPlayer(clan('aburame'), gameData);
    const s1 = playRound(withInitiative(startBattle(p, testVillain())), 'tech:insectSwarm', seq(0.5, 0.5, 0.01, 0.5, 0.5), gameData);
    const hits = ofType(s1.log, 'attack').filter((a) => a.side === 'player');
    expect(hits.map((a) => a.outcome)).toEqual(['hit', 'hit']);
    // Dano fixo de 4 por golpe.
    expect(hits.map((a) => a.damage)).toEqual([4, 4]);
    expect(s1.villain.insects).toBe(4);
    // O Enxame não drena; a Colônia só suga a partir de 5 insetos (1 a cada 5): com 4, nada.
    expect(ofType(s1.log, 'chakraDrain')).toEqual([]);
  });

  it('Enxame sobe em linha: +2 golpes por nível (II 4 golpes, III 6), sempre 4 de dano fixo', () => {
    const p = { ...createPlayer(clan('aburame'), gameData), level: 7 };
    const two = upgradeTechnique(p, 'insectSwarm', gameData);
    expect(two.techniques).toContain('insectSwarm2');
    const three = upgradeTechnique(two, 'insectSwarm2', gameData);
    expect(three.techniques).toContain('insectSwarm3');
    expect([techniquesById.insectSwarm2, techniquesById.insectSwarm3].map((t) => [t!.fixedDamage, t!.hits])).toEqual([
      [4, 4],
      [4, 6],
    ]);
  });

  it('golpes: um erro não para os golpes seguintes; acerto e crítico rolam em cada golpe', () => {
    const p = createPlayer(clan('aburame'), gameData);
    const s0 = withInitiative(startBattle(p, testVillain({ hp: 200 })));
    const outcomes = (rng: ReturnType<typeof seq>) =>
      ofType(playRound(s0, 'tech:insectSwarm', rng, gameData).log, 'attack')
        .filter((a) => a.side === 'player')
        .map((a) => a.outcome);
    expect(outcomes(seq(0.01))).toEqual(['miss', 'miss']);
    // O primeiro erra e o segundo acerta: os insetos entram mesmo assim.
    expect(outcomes(seq(0.01, 0.5))).toEqual(['miss', 'hit']);
    expect(playRound(s0, 'tech:insectSwarm', seq(0.01, 0.5), gameData).villain.insects).toBe(2);
    expect(outcomes(seq(0.999, 0.5))).toEqual(['crit', 'hit']);
  });

  it('precisão: cada técnica tem a sua (Faísca 80%, Punho de Rocha 95%)', () => {
    const hit = (element: Element, id: string) =>
      ofType(playRound(withInitiative(startBattle(createPlayer({ lineageId: null, elements: [element], jinchuuriki: false }, gameData), testVillain({ hp: 200 }))), `tech:${id}`, seq(0.5), gameData).log, 'attack')[0]!.hitChance;
    expect(hit('lightning', 'spark')).toBeCloseTo(0.8);
    expect(hit('earth', 'rockFist')).toBeCloseTo(0.95);
  });

  it('penetração: a técnica ignora parte da resistência; o sapo não dá mais penetração', () => {
    const p = createPlayer({ lineageId: null, elements: ['lightning'], jinchuuriki: false }, gameData);
    const v = testVillain({ hp: 200 });
    const dmg = (pl: PlayerState) => ofType(playRound(withInitiative(startBattle(pl, v)), 'tech:spark', seq(0.5), gameData).log, 'attack')[0]!.damage;
    // Faísca: 13 + 10 − 10 × 0,7 × 0,9 = 16
    expect(dmg(p)).toBe(16);
    expect(dmg({ ...p, summon: { animal: 'toad', level: 1 } })).toBe(16);
  });

  it('sapo: um ataque que acerta causa dano verdadeiro uma vez, mesmo com vários golpes; errar não dá nada', () => {
    const p = { ...createPlayer(clan('aburame'), gameData), summon: { animal: 'toad' as const, level: 1 } };
    const v = testVillain({ hp: 200 });
    // Enxame (vários golpes) que acerta: 6% de 200 = 12, uma vez só.
    const hit = playRound(withInitiative(startBattle(p, v)), 'tech:insectSwarm', seq(0.5), gameData);
    expect(ofType(hit.log, 'toad')).toEqual([{ type: 'toad', damage: 12 }]);
    const miss = playRound(withInitiative(startBattle(p, v)), 'tech:insectSwarm', seq(0.01), gameData);
    expect(ofType(miss.log, 'toad')).toHaveLength(0);
    // Nível 3: 10% = 20.
    const lv3 = playRound(withInitiative(startBattle({ ...p, summon: { animal: 'toad', level: 3 } }, v)), 'tech:basicTaijutsu', seq(0.5), gameData);
    expect(ofType(lv3.log, 'toad')).toEqual([{ type: 'toad', damage: 20 }]);
  });

  it('efeito no acerto: Muralha Esmagadora tem 15% de atordoar', () => {
    const earth = toLevel(createPlayer({ lineageId: null, elements: ['earth'], jinchuuriki: false }, gameData), 4);
    const p = upgradeTechnique(earth, 'rockFist', gameData);
    const s1 = playRound(withInitiative(startBattle(p, testVillain({ hp: 200 }))), 'tech:earthSpear', seq(0.5, 0.0, 0.5), gameData);
    expect(ofType(s1.log, 'status')).toEqual([{ type: 'status', target: 'villain', kind: 'stun', turns: 2 }]);
    const s2 = playRound(withInitiative(startBattle(p, testVillain({ hp: 200 }))), 'tech:earthSpear', seq(0.5, 0.99, 0.5), gameData);
    expect(ofType(s2.log, 'status')).toHaveLength(0);
  });

  it('prioridade: Torrente Serpente age antes mesmo sem a iniciativa', () => {
    const water = toLevel(createPlayer({ lineageId: null, elements: ['water'], jinchuuriki: false }, gameData), 4);
    const p = upgradeTechnique(water, 'waterBullet', gameData);
    const s1 = playRound(withInitiative(startBattle(p, testVillain({ hp: 200 })), 'villain'), 'tech:waterShark', seq(0.5), gameData);
    expect(ofType(s1.log, 'priority')).toHaveLength(1);
    expect(ofType(s1.log, 'attack')[0]!.side).toBe('player');
  });

  it('a resistência física reduz taijutsu e ninjutsu; o ataque não dá defesa', () => {
    const ninjutsuVillain = testVillain({ techniques: [{ id: 'blast', type: 'ninjutsu', baseDamage: 20, chakraCost: 0, weight: 1 }], element: 'fire' });
    const taken = (p: PlayerState) =>
      ofType(playRound(withInitiative(startBattle(p, ninjutsuVillain), 'villain'), 'rest', seq(0.5), gameData).log, 'attack')[0]!.damage;
    // comum: 20 − 10 × 0,7 = 13, com qualquer ninjutsu
    const c = createPlayer({ lineageId: null, elements: ['earth'], jinchuuriki: false }, gameData);
    expect(taken(c)).toBe(13);
    expect(taken({ ...c, offense: { ...c.offense, ninjutsu: 0 } })).toBe(13);
    // Prodígio (sem o Corpo de ferro desde a v0.34.2): Resistir normal, 20 − 12 × 0,7 = 11, contra ninjutsu e taijutsu.
    expect(taken(createPlayer(prodigy, gameData))).toBe(11);
    const taijutsuVillain = testVillain({ techniques: [{ id: 'punch', type: 'taijutsu', baseDamage: 20, chakraCost: 0, weight: 1 }] });
    const s = playRound(withInitiative(startBattle(createPlayer(prodigy, gameData), taijutsuVillain), 'villain'), 'rest', seq(0.5), gameData);
    expect(ofType(s.log, 'attack')[0]!.damage).toBe(11);
  });
});

describe('ações universais e itens', () => {
  it('Concentrar chakra recupera 4 (mais 1 da regeneração)', () => {
    const s1 = playRound(withInitiative(battle({ ...createPlayer(common, gameData), chakra: 0 }, testVillain())), 'rest', seq(0.5), gameData);
    expect(s1.player.chakra).toBe(5);
  });

  it('Postura defensiva: gasta o turno; até o próximo turno do jogador, Resistir usa 100%', () => {
    const v = testVillain({ techniques: [{ id: 'punch', type: 'taijutsu', baseDamage: 20, chakraCost: 0, weight: 1 }] });
    const s0 = withInitiative(startBattle(createPlayer(common, gameData), v));
    const s1 = playRound(s0, 'stance', seq(0.5), gameData);
    expect(ofType(s1.log, 'stance')).toHaveLength(1);
    // 20 − 10 × 1,0 = 10 (sem postura: 20 − 7 = 13)
    expect(ofType(s1.log, 'attack')[0]).toMatchObject({ side: 'villain', damage: 10 });
    // No turno seguinte do jogador a postura acaba.
    const s2 = playRound(s1, 'rest', seq(0.5), gameData);
    expect(ofType(ofRound(s1, s2), 'attack')[0]).toMatchObject({ side: 'villain', damage: 13 });
    expect(s2.playerFx.stance).toBe(false);
  });

  it('a esquiva da Bomba de fumaça dura até o fim da próxima rodada se nenhum ataque vier', () => {
    const p = { ...createPlayer(common, gameData), bag: { soldierPill: 0, medKit: 0, explosiveTag: 0, smokeBomb: 1 } };
    const s0 = withInitiative(startBattle(p, testVillain()));
    const stunned = { ...s0, villain: { ...s0.villain, fx: { ...s0.villain.fx, debilitated: hold(1) } } };
    const s1 = playRound(stunned, 'item:smokeBomb', seq(0.5), gameData);
    expect(s1.playerFx.dodge).not.toBeNull();
    const s2 = playRound(s1, 'rest', seq(0.5), gameData);
    expect(s2.playerFx.dodge).toBeNull();
  });

  it('Usar item: Bomba de fumaça, Selo explosivo, Pílula de soldado e Kit médico', () => {
    const bag = { soldierPill: 1, medKit: 1, explosiveTag: 1, smokeBomb: 1 };
    const p = { ...createPlayer(common, gameData), bag, chakra: 0 };
    const s0 = withInitiative(battle(p, testVillain()));
    const smoke = playRound(s0, 'item:smokeBomb', seq(0.5, 0.99), gameData);
    expect(ofType(smoke.log, 'dodge')).toEqual([{ type: 'dodge', source: 'smokeBomb' }]);
    expect(smoke.player.bag.smokeBomb).toBe(0);
    const tag = playRound(s0, 'item:explosiveTag', seq(0.5), gameData);
    expect(tag.villain.hp).toBe(35);
    const pill = playRound(s0, 'item:soldierPill', seq(0.5), gameData);
    expect(pill.player.chakra).toBe(16); // 1 da regeneração + 15 da pílula
    const sick = { ...s0, playerFx: { ...s0.playerFx, poison: { bonus: 1, ticks: 2 }, bleeding: true } };
    const kit = playRound(sick, 'item:medKit', seq(0.5), gameData);
    expect(kit.playerFx).toMatchObject({ poison: null, bleeding: false });
    expect(availableActions(kit, gameData)).not.toContain('item:medKit');
  });
});

describe('efeitos de genjutsu', () => {
  const withTech = (id: string) => {
    const p = createPlayer(common, gameData);
    return { ...p, techniques: [...p.techniques, id] };
  };

  it('Sono: perde a vez com +1 de força, mas acorda ao tomar dano', () => {
    const s0 = withInitiative(startBattle(withTech('sleepSong'), testVillain({ hp: 200 })));
    const s1 = playRound(s0, 'tech:sleepSong', seq(0.5, 0.99), gameData);
    // Força base 2 + 1 do sono + vantagem 3 (genjutsu 10 contra 7) / 8.
    const strength = 3 + 3 / 8;
    expect(ofType(s1.log, 'debilitate')).toEqual([{ type: 'debilitate', target: 'villain', kind: 'sleep', escape: mentalEscapeChance(strength, 1, gameData) }]);
    expect(ofType(s1.log, 'skip')).toEqual([{ type: 'skip', side: 'villain', reason: 'sleep' }]);
    expect(s1.villain.fx.asleep).toMatchObject({ strength, served: 1 });
    const s2 = playRound(s1, 'tech:basicTaijutsu', seq(0.5), gameData);
    expect(ofType(ofRound(s1, s2), 'wake')).toEqual([{ type: 'wake', side: 'villain' }]);
    expect(s2.villain.fx.asleep).toBeNull();
  });

  it('Pavor: o apavorado tem 25% menos resistência física e mental', () => {
    const s0 = withInitiative(startBattle(createPlayer(common, gameData), testVillain({ hp: 200 })));
    const feared = { ...s0, villain: { ...s0.villain, fx: { ...s0.villain.fx, feared: hold() } } };
    expect(villainResistance(feared, 'physical', gameData)).toBe(7.5);
    expect(villainResistance(feared, 'mental', gameData)).toBe(7.5);
    // 8 + 10 − 10 × 0,7 = 11 sem pavor; 8 + 10 − 7,5 × 0,7 = 12 com pavor
    expect(ofType(playRound(s0, 'tech:basicTaijutsu', seq(0.5), gameData).log, 'attack')[0]!.damage).toBe(11);
    expect(ofType(playRound(feared, 'tech:basicTaijutsu', seq(0.5), gameData).log, 'attack')[0]!.damage).toBe(12);
    const p = { ...s0, playerFx: { ...s0.playerFx, feared: hold() } };
    expect(playerResistance(p, 'physical', gameData)).toBe(s0.player.resistance.physical * 0.75);
  });

  it('Pavor: o alvo causa 35% menos dano', () => {
    const s0 = withInitiative(startBattle(createPlayer(common, gameData), testVillain({ techniques: [{ id: 'punch', type: 'taijutsu', baseDamage: 20, chakraCost: 0, weight: 1 }] })), 'villain');
    const feared = { ...s0, villain: { ...s0.villain, fx: { ...s0.villain.fx, feared: hold() } } };
    // (20 − 7) × 0,65 = 8 (sem pavor: 13)
    expect(ofType(playRound(feared, 'rest', seq(0.5), gameData).log, 'attack')[0]!.damage).toBe(8);
    expect(ofType(playRound(s0, 'rest', seq(0.5), gameData).log, 'attack')[0]!.damage).toBe(13);
  });

  it('Confusão: 40% de falhar; metade das falhas acerta o próprio lutador', () => {
    const s0 = withInitiative(startBattle(createPlayer(common, gameData), testVillain()), 'villain');
    const confused = { ...s0, villain: { ...s0.villain, fx: { ...s0.villain.fx, confused: hold() } } };
    // técnica, falha (0.0 < 40%), acerta a si mesmo (0.0 < 50%): 10 − 10 × 0,4 (a própria resistência passiva) = 6
    const s1 = playRound(confused, 'rest', seq(0.5, 0.0, 0.0), gameData);
    expect(ofType(s1.log, 'confusionFail')).toEqual([{ type: 'confusionFail', side: 'villain', selfHit: 6 }]);
    expect(s1.villain.hp).toBe(44);
    expect(s1.player.hp).toBe(100);
  });

  it('Tormento: o alvo perde 5 de chakra no início de cada rodada', () => {
    const s0 = withInitiative(startBattle(createPlayer(common, gameData), testVillain()));
    const tormented = { ...s0, villain: { ...s0.villain, fx: { ...s0.villain.fx, tormented: hold() } } };
    const s1 = playRound(tormented, 'rest', seq(0.99), gameData);
    expect(ofType(s1.log, 'torment')).toEqual([{ type: 'torment', side: 'villain', chakra: 5 }]);
    expect(s1.villain.chakra).toBe(16); // −5 do tormento, +1 da regeneração
    expect(s1.villain.fx.tormented).toEqual({ strength: 1, served: 1 });
    // Na rodada seguinte perde de novo e se livra (0.0).
    const s2 = playRound(s1, 'rest', seq(0.0), gameData);
    expect(ofType(ofRound(s1, s2), 'torment')).toHaveLength(1);
    expect(ofType(ofRound(s1, s2), 'mentalBroken')).toEqual([{ type: 'mentalBroken', side: 'villain', effect: 'torment' }]);
    expect(s2.villain.fx.tormented).toBeNull();
  });

  it('Transferência de Mente (Yamanaka): possessão; o vilão perde a vez golpeando a si mesmo', () => {
    const s1 = playRound(withInitiative(startBattle(createPlayer(clan('yamanaka'), gameData), testVillain())), 'tech:mindTransfer', seq(0.9), gameData);
    expect(ofType(s1.log, 'debilitate')[0]).toMatchObject({ target: 'villain', kind: 'possession' });
    expect(ofType(s1.log, 'skip')).toEqual([{ type: 'skip', side: 'villain', reason: 'possession' }]);
    // Soco do próprio vilão: 10 + 0 − 10 × 0,4 (a própria resistência física passiva) = 6
    expect(ofType(s1.log, 'possessed')).toEqual([{ type: 'possessed', side: 'villain', techniqueId: 'punch', damage: 6 }]);
    expect(s1.villain.hp).toBe(44);
    expect(s1.player.hp).toBe(s1.player.maxHp);
  });

  it('Ilusão da Dor (Uchiha): fere com genjutsu contra a resistência mental, sem reação além de Resistir', () => {
    const s0 = withInitiative(startBattle(createPlayer(uchiha, gameData), testVillain({ hp: 200 })));
    expect(illusionDamage(s0, 'painIllusion', gameData)).toBe(21); // 15 + 13 − 10 × 0,7
    const s1 = playRound(s0, 'tech:painIllusion', seq(0.9), gameData);
    expect(ofType(s1.log, 'attack')[0]).toMatchObject({ side: 'player', techniqueId: 'painIllusion', damage: 21, outcome: 'hit' });
    expect(s1.villain.hp).toBe(179);
    // Com o Sharingan: +3 de genjutsu e +3 de poder.
    expect(illusionDamage(active(s0), 'painIllusion', gameData)).toBe(27);
    // Contra imune a genjutsu (Gaara), não pega.
    const gaara = withInitiative(startBattle(createPlayer(uchiha, gameData), testVillain({ passive: villainsById.gaara!.passive })));
    expect(ofType(playRound(gaara, 'tech:painIllusion', seq(0.9), gameData).log, 'genjutsuImmune')).toHaveLength(1);
  });

  it('Imitação de Sombra (Nara): ninjutsu que aprisiona e funciona em quem é imune a genjutsu', () => {
    const gaara = testVillain({ passive: villainsById.gaara!.passive, resistance: { physical: 5, mental: 10 } });
    const s0 = withInitiative(startBattle(createPlayer(clan('nara'), gameData), gaara));
    expect(playerGenjutsuHitChance(s0, gameData, 'shadowImitation')).toBeCloseTo(0.8);
    const s1 = playRound(s0, 'tech:shadowImitation', seq(0.5), gameData);
    // ninjutsu 14 contra a resistência física usada (5 × 0,7 = 3,5): força 1 + 10,5 / 8
    expect(ofType(s1.log, 'debilitate')).toEqual([{ type: 'debilitate', target: 'villain', kind: 'prison', escape: mentalEscapeChance(1 + 10.5 / 8, 1, gameData) }]);
  });
});

describe('Sharingan (Uchiha)', () => {
  it('evolui com o nível: 1, 2 e 3 tomoe', () => {
    const p = createPlayer(uchiha, gameData);
    expect(sharinganStage(p, gameData)).toBe(1);
    expect(sharinganStage({ ...p, level: 4 }, gameData)).toBe(2);
    expect(sharinganStage({ ...p, level: 7 }, gameData)).toBe(3);
    expect(sharinganStage(createPlayer(common, gameData), gameData)).toBe(0);
  });

  it('ativar não gasta o turno (escolha grátis) e custa chakra; ativo aumenta os status e custa por rodada', () => {
    const s0 = startBattle(createPlayer(uchiha, gameData), testVillain(), { playerStartsFirst: true });
    expect(availableActions(s0, gameData)).not.toContain('dojutsu');
    expect(canDojutsuExtra(s0, 'stance', gameData)).toBe(true);
    const s1 = playRound(s0, 'stance', seq(0.5), gameData, { dojutsu: true });
    expect(ofType(s1.log, 'dojutsu')).toEqual([{ type: 'dojutsu', dojutsu: 'sharingan', stage: 1, chakra: 4 }]);
    expect(ofType(s1.log, 'stance')).toHaveLength(1);
    expect(s1.playerFx.dojutsuActive).toBe(true);
    expect(s1.playerFx.dojutsuTurns).toBe(5); // a contagem começa na rodada seguinte
    expect(s1.player.chakra).toBe(28 - 4 - 2); // ativação + manutenção
    expect(effectiveOffense(s1, 'taijutsu', gameData)).toBe(11 + 3);
    expect(canDojutsuExtra(s1, 'stance', gameData)).toBe(false);
    // O ataque maior não dá defesa: 10 − 9 (postura, resistência física do Uchiha) = 1.
    expect(ofType(s1.log, 'attack')[0]).toMatchObject({ side: 'villain', damage: 1 });
  });

  it('sem chakra para a manutenção, desliga sozinho', () => {
    // Sem a regeneração: com ela, o +1 da rodada paga a manutenção de 1.
    const s0 = active(battle({ ...createPlayer(uchiha, gameData), chakra: 0 }, testVillain(), { playerStartsFirst: true }));
    const s1 = playRound(s0, 'tech:basicTaijutsu', seq(0.5), noRegen);
    expect(ofType(s1.log, 'dojutsuEnd')).toEqual([{ type: 'dojutsuEnd', dojutsu: 'sharingan', reason: 'chakra' }]);
    expect(s1.playerFx.dojutsuActive).toBe(false);
  });

  it('desliga sozinho depois de 5 rodadas e pode ser ativado de novo', () => {
    let s = withInitiative(startBattle(createPlayer(uchiha, gameData), testVillain({ hp: 500 })));
    s = playRound(s, 'rest', seq(0.5, 0.01), gameData, { dojutsu: true });
    for (let i = 0; i < 4; i++) s = playRound(s, 'rest', seq(0.5, 0.01), gameData);
    expect(s.playerFx.dojutsuActive).toBe(true);
    s = playRound(s, 'rest', seq(0.5, 0.01), gameData);
    expect(ofType(s.log, 'dojutsuEnd')).toEqual([{ type: 'dojutsuEnd', dojutsu: 'sharingan', reason: 'time' }]);
    expect(canDojutsuExtra(s, 'rest', gameData)).toBe(true);
  });

  it('ativo, lê o movimento do vilão e reduz o dano à metade', () => {
    const s0 = active(startBattle(createPlayer(uchiha, gameData), testVillain()));
    // vilão primeiro (0.9), técnica, acerto, leitura (0.0)
    const s1 = playRound(s0, 'rest', seq(0.9, 0.5, 0.5, 0.0, 0.5), gameData);
    // 10 − 10 × 0,7 = 3 → metade (mínimo 1)
    expect(ofType(s1.log, 'movementReading')).toEqual([{ type: 'movementReading', damageBefore: 3, damage: 1 }]);
    const s2 = playRound(startBattle(createPlayer(uchiha, gameData), testVillain()), 'rest', seq(0.9, 0.5, 0.5, 0.0), gameData);
    expect(ofType(s2.log, 'movementReading')).toHaveLength(0);
  });

  it('ativo, melhora o acerto do genjutsu; cada técnica aplica o próprio efeito (sem modo Pavor)', () => {
    const s0 = startBattle(createPlayer(uchiha, gameData), testVillain({ hp: 200 }), { playerStartsFirst: true });
    expect(playerGenjutsuHitChance(active(s0), gameData)).toBeGreaterThan(playerGenjutsuHitChance(s0, gameData));
    const s1 = playRound(active(s0), 'tech:basicGenjutsu', seq(0.5), gameData);
    expect(ofType(s1.log, 'mental')).toHaveLength(0);
    expect(ofType(s1.log, 'debilitate')[0]).toMatchObject({ target: 'villain', kind: 'prison' });
  });

  it('Olhos treinados: o genjutsu do vilão acerta menos o Uchiha (e Leitura mental tira 10 do Yamanaka)', () => {
    const v = testVillain({
      offense: { taijutsu: 0, ninjutsu: 0, genjutsu: 20 },
      techniques: [{ id: 'illusion', type: 'genjutsu', baseDamage: 0, chakraCost: 4, weight: 1, mentalStrength: 1 }],
    });
    const chance = (o: Origin) =>
      ofType(playRound(startBattle(createPlayer(o, gameData), v, { villainStartsFirst: true }), 'rest', seq(0.99), gameData).log, 'attack')[0]!
        .hitChance;
    // A defesa é a resistência mental resistindo (70%).
    expect(chance(common)).toBeCloseTo(0.86); // 0.6 + (20 − 7) × 0.02
    expect(chance(uchiha)).toBeCloseTo(0.726); // 0.6 + (20 − (7,7 + 6)) × 0.02
    expect(chance(clan('yamanaka'))).toBeCloseTo(0.69); // 0.6 + (20 − 10,5) × 0.02 − 0.1
  });
});

describe('Byakugan e Rotação (Hyuuga)', () => {
  it('ativo, o taijutsu não erra e fica mais forte', () => {
    const s0 = startBattle(createPlayer(hyuuga, gameData), testVillain({ hp: 200 }), { playerStartsFirst: true });
    expect(ofType(playRound(s0, 'tech:basicTaijutsu', seq(0.01), gameData).log, 'attack')[0]).toMatchObject({ outcome: 'miss' });
    const s1 = playRound(active(s0), 'tech:basicTaijutsu', seq(0.01), gameData);
    // (8 + 15 − 10 × 0,7 × 0,7) × 1,1 = 19
    expect(ofType(s1.log, 'attack')[0]).toMatchObject({ outcome: 'hit', hitChance: 1, damage: 19 });
  });

  it('ativo, o ninjutsu continua podendo errar', () => {
    const s0 = startBattle(learnTechnique(createPlayer(hyuuga, gameData), 'waterBullet', gameData), testVillain({ hp: 200 }), { playerStartsFirst: true });
    expect(ofType(playRound(active(s0), 'tech:waterBullet', seq(0.01), gameData).log, 'attack')[0]).toMatchObject({ outcome: 'miss' });
  });

  it('Selo dos Pontos Vitais: só com o Byakugan ativo; não erra e drena o chakra do vilão', () => {
    const s0 = startBattle(createPlayer(hyuuga, gameData), testVillain({ hp: 200 }), { playerStartsFirst: true });
    expect(availableActions(s0, gameData)).not.toContain('tech:chakraBlockStrike');
    expect(() => playRound(s0, 'tech:chakraBlockStrike', seq(0.5), gameData)).toThrow();
    const s1 = playRound(active(s0), 'tech:chakraBlockStrike', seq(0.01), gameData);
    expect(ofType(s1.log, 'chakraDrain')).toEqual([{ type: 'chakraDrain', amount: 6, source: 'seal' }]);
    expect(s1.villain.chakra).toBe(14);
  });

  it('ativar é grátis (não gasta o turno) e custa 3 de chakra; o golpe da rodada já não erra', () => {
    const s0 = startBattle(createPlayer(hyuuga, gameData), testVillain({ hp: 200 }), { playerStartsFirst: true });
    expect(availableActions(s0, gameData)).not.toContain('dojutsu');
    const s1 = playRound(s0, 'tech:basicTaijutsu', seq(0.01), gameData, { dojutsu: true });
    expect(ofType(s1.log, 'dojutsu')).toEqual([{ type: 'dojutsu', dojutsu: 'byakugan', stage: 0, chakra: 3 }]);
    expect(ofType(s1.log, 'attack')[0]).toMatchObject({ side: 'player', outcome: 'hit', hitChance: 1 });
    expect(s1.player.chakra).toBe(28 - 3 - 2);
  });

  it('Rotação: barreira neutra; o escudo absorve e devolve metade do dano bloqueado', () => {
    const p = toLevel(createPlayer(hyuuga, gameData), 4);
    const v = testVillain({ hp: 200, techniques: [{ id: 'punch', type: 'taijutsu', baseDamage: 30, chakraCost: 0, weight: 1 }] });
    const s0 = withInitiative(startBattle(p, v));
    expect(availableActions(s0, gameData)).toContain('tech:rotation');
    const s1 = playRound(s0, 'tech:rotation', seq(0.5), gameData);
    // 30 − 11 × 0,7 = 22 no escudo de 26; devolve 11
    expect(ofType(s1.log, 'shieldHit')).toEqual([{ type: 'shieldHit', side: 'player', absorbed: 22, left: 4, elementMult: 1 }]);
    expect(ofType(s1.log, 'shieldReflect')).toEqual([{ type: 'shieldReflect', side: 'player', damage: 11 }]);
    expect(s1.player.hp).toBe(p.maxHp);
    expect(s1.villain.hp).toBe(189);
    expect(s1.player.chakra).toBe(p.chakra - 5);
  });
});

describe('passivas e ativas de clã', () => {
  it('Determinação (comum): +25% de XP', () => {
    expect(gainXp(createPlayer(common, gameData), 100, gameData).xp).toBe(125);
    expect(gainXp(createPlayer(uchiha, gameData), 100, gameData).xp).toBe(100);
  });

  it('Corpo pesado (Akimichi): taijutsu pela razão de peso (HP máximo) contra o vilão, só bônus, com teto ×1,3', () => {
    const p = createPlayer(clan('akimichi'), gameData);
    const mult = (hp: number) => heavyBodyMult(startBattle(p, testVillain({ hp })), gameData);
    // Akimichi com 145 de HP máximo.
    expect([300, 145, 116, 96, 72, 40].map(mult)).toEqual([1, 1.05, 1.1, 1.2, 1.3, 1.3]);
    // O HP atual não pesa.
    expect(heavyBodyMult(startBattle({ ...p, hp: 10 }, testVillain({ hp: 72 })), gameData)).toBe(1.3);
    // Despertar do nível 4: +10% de peso (159,5 contra 116 → 1,375).
    expect(heavyBodyMult(startBattle({ ...p, level: 4 }, testVillain({ hp: 116 })), gameData)).toBe(1.1);
    expect(heavyBodyMult(startBattle({ ...p, level: 4 }, testVillain({ hp: 106 })), gameData)).toBe(1.2);
  });

  it('Expansão (Akimichi): grátis; peso ×1,5 e degraus acima do teto, speed −3, por 3 rodadas', () => {
    const p = createPlayer(clan('akimichi'), gameData);
    const s0 = withInitiative(startBattle(p, testVillain({ hp: 70, techniques: [{ id: 'wait', type: 'taijutsu', baseDamage: 0, chakraCost: 0, weight: 1 }] })));
    expect(availableActions(s0, gameData)).not.toContain('expansion');
    // Sem a Expansão: 145 ÷ 70 = 2,07 → ×1,3: (8 + 15 − 7) × 1,3 = 20.
    expect(ofType(playRound(s0, 'tech:basicTaijutsu', seq(0.5), gameData).log, 'attack')[0]).toMatchObject({ damage: 20 });
    const s1 = playRound(s0, 'tech:basicTaijutsu', seq(0.5), gameData, { expansion: true });
    expect(s1.player.chakra).toBe(28);
    // Com ela: 217,5 ÷ 70 = 3,1 → ×1,5: 16 × 1,5 = 24.
    expect(ofType(s1.log, 'attack')[0]).toMatchObject({ side: 'player', damage: 24 });
    expect(effectiveSpeed(s1, gameData)).toBe(3);
    expect(s1.playerFx.expansionTurns).toBe(2);
    let s = s1;
    for (let i = 0; i < 2; i++) s = playRound(s, 'stance', seq(0.5), gameData);
    expect(s.playerFx.expansionTurns).toBe(0);
    expect(ofType(s.log, 'expansionEnd')).toHaveLength(1);
  });

  it('Clones das Sombras (premium): o ataque principal sai inteiro e cada clone bate com 35%; +1 clone por nível', () => {
    const base = createPlayer(clan('uzumaki', 'wind'), gameData);
    const s0 = withInitiative(startBattle(base, testVillain({ hp: 200 })));
    expect(() => playRound(s0, 'tech:basicTaijutsu', seq(0.5), gameData, { clones: true })).toThrow();
    const hitsOf = (level: number) => {
      const s = withInitiative(startBattle({ ...base, shadowClonesLevel: level }, testVillain({ hp: 200 })));
      const s1 = playRound(s, 'tech:basicTaijutsu', seq(0.5), gameData, { clones: true });
      expect(s1.player.chakra).toBe(base.maxChakra - 6);
      return ofType(s1.log, 'attack').filter((a) => a.side === 'player').map((a) => a.damage);
    };
    // 8 + 10 − 7 = 11 no principal; 11 × 0,35 = 3 em cada clone.
    expect(hitsOf(1)).toEqual([11, 3, 3]);
    expect(hitsOf(2)).toEqual([11, 3, 3, 3]);
  });

  it('Corpo Cintilante (premium): age primeiro na 1ª rodada; o castigo de evento vence; nível 2 dá +2 de speed', () => {
    const base = { ...createPlayer(clan('uzumaki', 'wind'), gameData), glimmerLevel: 1 };
    const s0 = withInitiative(startBattle(base, testVillain({ hp: 200 })), 'villain');
    const r1 = playRound(s0, 'stance', seq(0.5), gameData);
    expect(ofType(r1.log, 'glimmer')).toHaveLength(1);
    expect(r1.initiative).toBe('villain');
    const r2 = playRound(r1, 'stance', seq(0.5), gameData);
    expect(ofType(r2.log.slice(r1.log.length), 'glimmer')).toHaveLength(0);
    const late = playRound(startBattle(base, testVillain({ hp: 200 }), { villainStartsFirst: true }), 'stance', seq(0.5), gameData);
    expect(ofType(late.log, 'glimmer')).toHaveLength(0);
    const lv0 = createPlayer(clan('uzumaki', 'wind'), gameData);
    const lv2 = applyPremium(applyPremium(lv0, 'glimmer', gameData).player, 'glimmer', gameData).player;
    expect([lv2.glimmerLevel, lv2.speed]).toEqual([2, lv0.speed + 2]);
  });

  it('Dupla (Inuzuka): depois de um acerto, 25% de o cão atacar também', () => {
    const s0 = withInitiative(startBattle(createPlayer(clan('inuzuka'), gameData), testVillain({ hp: 200 })));
    const s1 = playRound(s0, 'tech:basicTaijutsu', seq(0.5, 0.0, 0.5), gameData);
    const hits = ofType(s1.log, 'attack').filter((a) => a.side === 'player');
    // golpe: 8 + 14 − 7 = 15; cão: floor(8 × 0,4) + 14 − 7 = 10
    expect(hits.map((a) => [a.techniqueId, a.damage])).toEqual([
      ['basicTaijutsu', 15],
      ['dogAttack', 10],
    ]);
  });

  it('Gênio (Nara): a próxima ação do vilão já fica sorteada antes da escolha', () => {
    const s0 = startBattle(createPlayer(clan('nara'), gameData), testVillain(), {}, gameData, seq(0.5));
    expect(s0.villain.intent).toEqual({ kind: 'technique', id: 'punch' });
  });

  it('Gênio (Nara): 2 usos por luta, +1 nos níveis 4 e 7; só o Nara', () => {
    const nara = createPlayer(clan('nara'), gameData);
    expect([1, 4, 7].map((level) => geniusUses({ ...nara, level }, gameData))).toEqual([2, 3, 4]);
    expect(geniusUses(createPlayer(common, gameData), gameData)).toBe(0);
  });

  it('Gênio (Nara): armado de graça, a próxima roleta gira duas vezes e fica com a melhor', () => {
    const s0 = withInitiative(startBattle(createPlayer(clan('nara'), gameData), testVillain({ hp: 200 })));
    expect(canGenius(s0, gameData)).toBe(true);
    // 1º giro erra (0.0), 2º critica (0.99): fica o crítico.
    const s1 = playRound(s0, 'tech:basicTaijutsu', seq(0.0, 0.99, 0.5), gameData, { genius: true });
    expect(ofType(s1.log, 'genius')).toEqual([{ type: 'genius', results: ['miss', 'crit'], kept: 'crit' }]);
    expect(ofType(s1.log, 'attack')[0]).toMatchObject({ side: 'player', outcome: 'crit' });
    expect(s1.playerFx).toMatchObject({ geniusUsed: 1, geniusArmed: false });
    // Sem o Gênio, o mesmo 0.0 erra.
    const plain = playRound(s0, 'tech:basicTaijutsu', seq(0.0, 0.99, 0.5), gameData);
    expect(ofType(plain.log, 'attack')[0]).toMatchObject({ side: 'player', outcome: 'miss' });
    // Gastos os 2 usos, não arma mais.
    const s2 = playRound(s1, 'rest', seq(0.5), gameData, { genius: true });
    expect(canGenius(s2, gameData)).toBe(false);
    expect(() => playRound(s2, 'rest', seq(0.5), gameData, { genius: true })).toThrow();
  });

  it('Gênio vale na Substituição do jogador', () => {
    const s0 = withInitiative(startBattle(createPlayer(clan('nara'), gameData), testVillain()), 'villain');
    // vilão: técnica; acerto do vilão não rola (esquivou); substituição: 0.99 falha, 0.0 acerta.
    const s1 = playRound(s0, 'rest', seq(0.5, 0.99, 0.0, 0.5), gameData, { genius: true }, () => 'substitution');
    expect(ofType(s1.log, 'genius')).toEqual([{ type: 'genius', results: ['false', 'true'], kept: 'true' }]);
    expect(ofType(s1.log, 'substitutionRoll')[0]).toMatchObject({ success: true });
  });

  it('Esforço (comum): grátis, +3 em taijutsu/ninjutsu/genjutsu já na rodada, por 3 rodadas; 1 uso por luta, +1 nos níveis 4 e 7', () => {
    const p = createPlayer(common, gameData);
    expect([1, 4, 7].map((level) => activeUses({ ...p, level }, 'effort', gameData))).toEqual([1, 2, 3]);
    expect(activeUses(createPlayer(uchiha, gameData), 'effort', gameData)).toBe(0);
    const s0 = withInitiative(startBattle(p, testVillain({ hp: 200 })));
    const s1 = playRound(s0, 'tech:basicTaijutsu', seq(0.5), gameData, { effort: true });
    // 8 + (10 + 3) − 7 = 14 (sem o Esforço, 11)
    expect(ofType(s1.log, 'attack')[0]).toMatchObject({ side: 'player', damage: 14 });
    expect(effectiveOffense(s1, 'genjutsu', gameData)).toBe(13);
    expect(s1.playerFx).toMatchObject({ effortUsed: 1, effortTurns: 2 });
    let s = s1;
    for (let i = 0; i < 2; i++) s = playRound(s, 'stance', seq(0.5), gameData);
    expect(s.playerFx.effortTurns).toBe(0);
    expect(ofType(s.log, 'effortEnd')).toHaveLength(1);
    // O único uso do nível 1 já foi.
    expect(() => playRound(s, 'stance', seq(0.5), gameData, { effort: true })).toThrow();
  });

  it('Fera de quatro patas (Inuzuka): speed +3, Dupla com 60% e Substituição sem gastar usos', () => {
    const p = createPlayer(clan('inuzuka'), gameData);
    const s0 = withInitiative(startBattle(p, testVillain({ hp: 200 })));
    // Dupla: 0.5 fica abaixo dos 60% (sem a Fera, 25%: o cão não ataca).
    const plain = playRound(s0, 'tech:basicTaijutsu', seq(0.5), gameData);
    expect(ofType(plain.log, 'attack').filter((a) => a.techniqueId === DOG_ATTACK)).toHaveLength(0);
    const s1 = playRound(s0, 'tech:basicTaijutsu', seq(0.5), gameData, { beast: true });
    expect(ofType(s1.log, 'attack').filter((a) => a.techniqueId === DOG_ATTACK)).toHaveLength(1);
    expect(effectiveSpeed(s1, gameData)).toBe(17);
    expect(s1.playerFx.beastTurns).toBe(2);
    // Isca: o vilão ataca primeiro e a Substituição só custa chakra.
    const first = withInitiative(startBattle(p, testVillain()), 'villain');
    const s2 = playRound(first, 'stance', seq(0.5, 0.0, 0.5), gameData, { beast: true }, () => 'substitution');
    expect(ofType(s2.log, 'substitutionRoll')).toHaveLength(1);
    expect(s2.playerFx.substitutionsUsed).toBe(0);
    expect(s2.player.chakra).toBe(p.maxChakra - 5 - 2);
  });

  it('Colônia e Enxame (Aburame): só o Enxame prende insetos; cada golpe causa 4 de dano fixo; 2/4/6 golpes', () => {
    const p = createPlayer(clan('aburame'), gameData);
    const s0 = withInitiative(startBattle(p, testVillain({ hp: 200 })));
    expect(availableActions(s0, gameData)).not.toContain('tech:insectDevour');
    // Outro ataque que acerta não prende inseto.
    expect(playRound(s0, 'tech:basicTaijutsu', seq(0.5), gameData).villain.insects).toBe(0);
    const swarm = playRound(s0, 'tech:insectSwarm', seq(0.5), gameData);
    expect(ofType(swarm.log, 'attack').filter((a) => a.side === 'player').map((a) => a.damage)).toEqual([4, 4]);
    expect(swarm.villain.insects).toBe(4);
    expect(['insectSwarm', 'insectSwarm2', 'insectSwarm3'].map((id) => gameData.techniquesById[id]!.hits)).toEqual([2, 4, 6]);
  });

  it('Devorar (Aburame): % do HP máximo por inseto pela razão ninjutsu ÷ resistência física; 1 ck a cada 2 insetos', () => {
    const p = createPlayer(clan('aburame'), gameData);
    // Ninjutsu 13 ÷ resistência 10 = 1,3: 1,25% por inseto. 6 insetos × 1,25% × 200 = 15; custa 3.
    // Usa os 6, ficam 2 (40%) e suga 10% do chakra máximo do vilão (2 de 20) para o Aburame.
    const s0 = withInitiative(startBattle(p, testVillain({ hp: 200 })));
    const six = { ...s0, villain: { ...s0.villain, insects: 6 } };
    expect(availableActions(six, gameData)).toContain('tech:insectDevour');
    const s1 = playRound(six, 'tech:insectDevour', seq(0.5), gameData);
    expect(ofType(s1.log, 'devour')).toEqual([{ type: 'devour', insects: 6, pct: 0.0125, damage: 15, kept: 2, chakra: 2, gained: 2 }]);
    // O Devorar conta como ataque da colônia: os 2 que ficaram não se soltam e roem 1 de HP no fim da rodada.
    expect([s1.villain.insects, s1.villain.chakra, s1.villain.hp]).toEqual([2, 18, 184]);
    expect(s1.player.chakra).toBe(p.maxChakra - 3 + 2);
    // 10 insetos: ficam 4 e suga 20%; o chakra sugado não passa do que o vilão tem.
    const ten = { ...s0, villain: { ...s0.villain, insects: 10 } };
    expect(devourPreview(ten, gameData)).toMatchObject({ insects: 10, kept: 4, chakra: 4 });
    expect(devourPreview({ ...ten, villain: { ...ten.villain, chakra: 1 } }, gameData).chakra).toBe(1);
    expect([1, 3, 4, 7, 9, 10, 20].map((n) => devourPreview({ ...s0, villain: { ...s0.villain, insects: n } }, gameData).chakra)).toEqual([1, 1, 2, 3, 3, 4, 4]);
    // Degraus: resistência 8 (1,6) → 1,5%; 13 (1) → 1%; 20 (0,65) → 0,5%. Sem teto de dano: quem limita são os insetos.
    const pctAt = (physical: number, level = 1) => {
      const s = withInitiative(startBattle(at(p, level), testVillain({ hp: 200, resistance: { physical, mental: 10 } })));
      return devourPreview({ ...s, villain: { ...s.villain, insects: 10 } }, gameData);
    };
    expect([8, 13, 20].map((r) => pctAt(r).damage)).toEqual([30, 20, 10]);
    // Despertar: +0,25% por inseto no nível 4 e mais +0,25% no 7.
    expect([4, 7].map((level) => pctAt(8, level).damage)).toEqual([35, 40]);
  });

  it('Praga (Aburame): dobra insetos por acerto e o teto; ao acabar, o excesso fica mas não cresce; 1 uso por luta (+1 no nível 7)', () => {
    const p = createPlayer(clan('aburame'), gameData);
    expect([1, 7].map((level) => activeUses({ ...p, level }, 'plague', gameData))).toEqual([1, 2]);
    const s0 = withInitiative(startBattle(p, testVillain({ hp: 500 })));
    const s1 = playRound({ ...s0, villain: { ...s0.villain, insects: 9 } }, 'tech:insectSwarm', seq(0.5, 0.5, 0.01, 0.5), gameData, { plague: true });
    // 2 golpes × 4 insetos (2 × Praga), até o teto dobrado de 20.
    expect(s1.villain.insects).toBe(17);
    // Duas rodadas sem Enxame: 2 insetos se soltam por rodada; a Praga acaba e o excesso fica.
    let s = s1;
    while (s.playerFx.plagueTurns > 0) s = playRound(s, 'stance', seq(0.5), gameData);
    expect(s.villain.insects).toBe(13);
    expect(ofType(s.log, 'plagueEnd').at(-1)).toEqual({ type: 'plagueEnd', insects: 13 });
    // Acima do teto normal (10), o Enxame não prende mais, mas os insetos também não se soltam.
    const after = playRound(s, 'tech:insectSwarm', seq(0.5, 0.5, 0.01, 0.5), gameData);
    expect(after.villain.insects).toBe(13);
    expect(() => playRound(s, 'stance', seq(0.5), gameData, { plague: true })).toThrow();
  });

  it('Enxame: insetos por acerto sobem com o ninjutsu base (2, +1 a cada 5 a partir de 15); crítico dobra', () => {
    const p = createPlayer(clan('aburame'), gameData);
    const s0 = withInitiative(startBattle(p, testVillain({ hp: 200 })));
    const per = (ninjutsu: number, crit = false) => insectsPerHit({ ...s0, player: { ...s0.player, offense: { ...s0.player.offense, ninjutsu } } }, crit, gameData);
    expect([13, 14, 15, 19, 20, 25].map((n) => per(n))).toEqual([2, 2, 3, 3, 4, 5]);
    expect(per(13, true)).toBe(4);
    // Crítico no primeiro golpe (0.999), acerto no segundo: 4 + 2.
    expect(playRound(s0, 'tech:insectSwarm', seq(0.999, 0.5), gameData).villain.insects).toBe(6);
  });

  it('teto de insetos pelo nível do Enxame: 10 / 15 / 20', () => {
    const p = { ...createPlayer(clan('aburame'), gameData), level: 7 };
    const two = upgradeTechnique(p, 'insectSwarm', gameData);
    const three = upgradeTechnique(two, 'insectSwarm2', gameData);
    const cap = (player: PlayerState) => maxInsects(startBattle(player, testVillain()), gameData);
    expect([p, two, three].map(cap)).toEqual([10, 15, 20]);
  });

  it('Colônia: roe 1 de HP a cada 2 insetos (até 6) e suga 1 de chakra a cada 5 para o Aburame (até 3)', () => {
    const p = { ...createPlayer(clan('aburame'), gameData), chakra: 10 };
    const s0 = withInitiative(startBattle(p, testVillain({ hp: 200, chakra: 0 })));
    // 15 insetos: 7 de dano, no teto de 6; o vilão sem chakra não perde nada.
    const s1 = playRound({ ...s0, villain: { ...s0.villain, insects: 15 } }, 'stance', seq(0.5), gameData);
    expect(ofType(s1.log, 'chakraDrain')).toEqual([]);
    expect(ofType(s1.log, 'hiveBurn')).toEqual([{ type: 'hiveBurn', damage: 6 }]);
    // Rodada sem acerto do Enxame: 2 insetos se soltam (depois da Colônia).
    expect(ofType(s1.log, 'insectsShed')).toEqual([{ type: 'insectsShed', insects: 2, left: 13 }]);
    // Com chakra: 10 insetos levam 2 de 20 para o Aburame (10 + 1 da regeneração + 2); 4 insetos não levam nada.
    const withChakra = (insects: number) =>
      playRound({ ...withInitiative(startBattle(p, testVillain({ hp: 200 }))), villain: { ...s0.villain, chakra: 20, insects } }, 'stance', seq(0.5), gameData);
    const s2 = withChakra(10);
    expect(ofType(s2.log, 'chakraDrain')).toEqual([{ type: 'chakraDrain', amount: 2, source: 'hive', gained: 2 }]);
    expect(s2.player.chakra).toBe(13);
    expect(ofType(s2.log, 'hiveBurn')).toEqual([{ type: 'hiveBurn', damage: 5 }]);
    const four = withChakra(4);
    expect([ofType(four.log, 'chakraDrain'), ofType(four.log, 'hiveBurn')]).toEqual([[], [{ type: 'hiveBurn', damage: 2 }]]);
    // 20 insetos: 4 de chakra e 10 de dano, nos tetos de 3 e 6.
    const twenty = withChakra(20);
    expect(ofType(twenty.log, 'chakraDrain')[0]).toMatchObject({ amount: 3 });
    expect(ofType(twenty.log, 'hiveBurn')).toEqual([{ type: 'hiveBurn', damage: 6 }]);
  });

  it('Transmissão mental (Yamanaka): contra golpe carregado, rola o genjutsu; pegou, o vilão perde o golpe e a vez', () => {
    const p = createPlayer(clan('yamanaka'), gameData);
    expect([1, 4, 7].map((level) => activeUses({ ...p, level }, 'transmission', gameData))).toEqual([1, 2, 3]);
    const s0 = withInitiative(startBattle(p, testVillain({ behavior: { charged: 'punch' } })));
    expect(canFreeActive(s0, 'transmission', 'stance', gameData)).toBe(false);
    const charging = { ...s0, villain: { ...s0.villain, charging: 'punch', intent: { kind: 'technique' as const, id: 'punch' } } };
    expect(canFreeActive(charging, 'transmission', 'stance', gameData)).toBe(true);
    const ok = playRound(charging, 'stance', seq(0.0, 0.5), gameData, { transmission: true });
    expect(ofType(ok.log, 'transmission')[0]).toMatchObject({ success: true, techniqueId: 'punch' });
    expect(ofType(ok.log, 'skip')).toEqual([{ type: 'skip', side: 'villain', reason: 'disrupted' }]);
    expect(ofType(ok.log, 'chargeRelease')).toHaveLength(0);
    expect(ok.player.hp).toBe(ok.player.maxHp);
    expect(ok.player.chakra).toBe(p.maxChakra - 5);
    expect(ok.playerFx.transmissionUsed).toBe(1);
    // Falhou: o golpe carregado sai.
    const fail = playRound(charging, 'stance', seq(0.99, 0.5), gameData, { transmission: true });
    expect(ofType(fail.log, 'transmission')[0]).toMatchObject({ success: false });
    expect(ofType(fail.log, 'chargeRelease')).toHaveLength(1);
  });

  it('Mente no controle (Yamanaka): na Possessão, o vilão usa a técnica escolhida e paga o chakra dela', () => {
    const p = createPlayer(clan('yamanaka'), gameData);
    const v = testVillain({
      hp: 200,
      techniques: [
        { id: 'punch', type: 'taijutsu', baseDamage: 10, chakraCost: 0, weight: 1 },
        { id: 'blast', type: 'ninjutsu', baseDamage: 20, chakraCost: 6, weight: 1 },
      ],
    });
    const s0 = withInitiative(startBattle(p, v));
    const possessed = { ...s0, villain: { ...s0.villain, fx: { ...s0.villain.fx, possessed: hold() } } };
    expect(possessionOptions(possessed).map((t) => t.id)).toEqual(['punch', 'blast']);
    // Sem escolha: a de mais dano, pagando o chakra.
    const auto = playRound(possessed, 'stance', seq(0.99), gameData);
    expect(ofType(auto.log, 'possessed')[0]).toMatchObject({ techniqueId: 'blast' });
    expect(auto.villain.chakra).toBe(20 - 6);
    // Escolhendo o soco: não gasta chakra.
    const picked = playRound(possessed, 'stance', seq(0.99), gameData, { possession: 'punch' });
    expect(ofType(picked.log, 'possessed')[0]).toMatchObject({ techniqueId: 'punch', damage: 6 });
    expect(picked.villain.chakra).toBe(20);
    // Sem chakra para a técnica, ela sai das opções.
    const broke = { ...possessed, villain: { ...possessed.villain, chakra: 3 } };
    expect(possessionOptions(broke).map((t) => t.id)).toEqual(['punch']);
  });
});

describe('passivas e comportamentos dos vilões', () => {
  it('cada vilão tem a passiva da tabela, e uma versão cruel', () => {
    expect(villainsById.mizuki!.passive?.kind).toBe('trickster');
    expect(villainsById.haku!.passive).toMatchObject({ kind: 'mirrors', damageMult: 0.6 });
    expect(villainsById.zabuza!.passive?.kind).toBe('mist');
    expect(villainsById.gaara!.passive).toMatchObject({ kind: 'cloak', variant: 'beast', genjutsuImmune: true });
    for (const id of ['jirobo', 'kidomaru', 'tayuya', 'sakon']) {
      expect(villainsById[id]!.passive).toMatchObject({ kind: 'cloak', variant: 'curseMark' });
    }
    expect(villainsById.kabuto!.passive).toEqual({ kind: 'scalpel', critBonus: 0.1 });
    expect(villainsById.orochimaru!.passive).toMatchObject({ kind: 'insane', killWindow: 5, revivePct: 0.5 });
    const charged = Object.values(villainsById).filter((v) => v.behavior?.charged).map((v) => v.id);
    expect(charged).toEqual(['zabuza', 'gaara', 'sakon', 'orochimaru']);
  });

  it('Enganador (Mizuki): sobrevive ao primeiro golpe fatal com 1 de HP e segue lutando', () => {
    const s0 = withInitiative(startBattle(createPlayer(common, gameData), testVillain({ hp: 10, passive: { kind: 'trickster' } })));
    const s1 = playRound(s0, 'tech:basicTaijutsu', seq(0.5), gameData);
    expect(s1.status).toBe('ongoing');
    expect(s1.villain.hp).toBe(1);
    expect(ofType(s1.log, 'trickster')).toEqual([{ type: 'trickster', counterCrit: false }]);
    expect(ofType(s1.log, 'skip')).toEqual([]);
    expect(playRound(s1, 'tech:basicTaijutsu', seq(0.5), gameData).status).toBe('won');
  });

  it('Enganador na passiva cruel: no lugar de se acovardar, revida com crítico garantido', () => {
    const v = testVillain({ hp: 10, passive: { kind: 'trickster', counterCrit: true } });
    const s1 = playRound(withInitiative(startBattle(createPlayer(common, gameData), v)), 'tech:basicTaijutsu', seq(0.5), gameData);
    expect(ofType(s1.log, 'skip')).toHaveLength(0);
    // (10 − 7) × 2 = 6
    expect(ofType(s1.log, 'attack').find((a) => a.side === 'villain')).toMatchObject({ outcome: 'crit', damage: 6 });
  });

  it('Espelhos (Haku): duas ações por turno com 60% do dano', () => {
    const v = testVillain({
      hp: 200,
      passive: villainsById.haku!.passive,
      techniques: [{ id: 'needle', type: 'taijutsu', baseDamage: 20, chakraCost: 0, weight: 1 }],
    });
    const s1 = playRound(withInitiative(startBattle(createPlayer(common, gameData), v), 'villain'), 'rest', seq(0.5), gameData);
    // (20 − 7) × 0,6 = 7, duas vezes
    expect(ofType(s1.log, 'attack').map((a) => [a.side, a.damage])).toEqual([
      ['villain', 7],
      ['villain', 7],
    ]);
  });

  it('Espelhos (Haku): as duas ações são um ataque só (uma reação; cada golpe rola o próprio acerto)', () => {
    const v = testVillain({
      hp: 200,
      passive: villainsById.haku!.passive,
      techniques: [{ id: 'needle', type: 'taijutsu', baseDamage: 20, chakraCost: 0, weight: 1 }],
    });
    const s0 = withInitiative(startBattle(createPlayer(common, gameData), v), 'villain');
    const s1 = playRound(s0, 'rest', seq(0.5), gameData);
    expect(ofType(s1.log, 'declare').filter((d) => d.side === 'villain')).toHaveLength(1);
    expect(ofType(s1.log, 'reaction').filter((r) => r.side === 'player')).toHaveLength(1);
    const miss = playRound(s0, 'rest', seq(0.01), gameData);
    expect(ofType(miss.log, 'attack').map((a) => a.outcome)).toEqual(['miss', 'miss']);
  });

  it('Névoa oculta (Zabuza): começa na névoa, a chance de erro do jogador cresce 50% por 4 rodadas', () => {
    const v = testVillain({ hp: 500, passive: { kind: 'mist', turns: 4, evasionMult: 1.5 } });
    let s = withInitiative(startBattle(createPlayer(common, gameData), v));
    s = playRound(s, 'tech:basicTaijutsu', seq(0.5, 0.5, 0.01), gameData);
    expect(ofType(s.log, 'mist')).toEqual([{ type: 'mist', turns: 4 }]);
    // Taijutsu básico: erro de 10% vira 15%
    expect(ofType(s.log, 'attack')[0]!.hitChance).toBeCloseTo(0.85);
    for (let i = 0; i < 3; i++) s = playRound(s, 'rest', seq(0.5, 0.01), gameData);
    expect(ofType(s.log, 'mistEnd')).toHaveLength(1);
    const after = playRound(s, 'tech:basicTaijutsu', seq(0.5, 0.5, 0.01), gameData);
    expect(ofType(ofRound(s, after), 'attack')[0]!.hitChance).toBeCloseTo(0.9);
  });

  it('Zabuza na passiva cruel: ao cair, Haku se sacrifica; volta com 50% do HP, 10% mais forte e fazendo sangrar', () => {
    const v = testVillain({
      hp: 50,
      passive: { kind: 'mist', turns: 4, evasionMult: 1.5, lastStand: { healPct: 0.5, damageMult: 1.1 } },
    });
    const s0 = withInitiative(startBattle(createPlayer(common, gameData), v));
    const s1 = playRound({ ...s0, villain: { ...s0.villain, hp: 10, chakra: 0 } }, 'tech:basicTaijutsu', seq(0.5), gameData);
    // O chakra volta na mesma fração do HP: 50% de 20.
    expect(ofType(s1.log, 'lastStand')).toEqual([{ type: 'lastStand', healed: 25, chakra: 10 }]);
    // (10 − 7) × 1,1 = 3
    expect(ofType(s1.log, 'attack').find((a) => a.side === 'villain')).toMatchObject({ damage: 3 });
    expect(s1.playerFx.bleeding).toBe(true);
  });

  it('golpe carregado: gasta a vez anunciando; na seguinte, dano ×2 sem crítico', () => {
    const v = testVillain({ hp: 200, behavior: { charged: 'punch' } });
    const s0 = withInitiative(startBattle(createPlayer(common, gameData), v), 'villain');
    const s1 = playRound(s0, 'rest', seq(0.5), gameData);
    expect(ofType(s1.log, 'charge')).toEqual([{ type: 'charge', techniqueId: 'punch', chakra: 0 }]);
    expect(ofType(s1.log, 'attack')).toHaveLength(0);
    expect(s1.villain.charging).toBe('punch');
    // 0.99 seria crítico; o golpe carregado não critica: (10 − 7) × 2 = 6
    const s2 = playRound(s1, 'rest', seq(0.99), gameData);
    expect(ofType(ofRound(s1, s2), 'attack')[0]).toMatchObject({ side: 'villain', outcome: 'hit', damage: 6, critChance: 0 });
  });

  describe('manto do vilão (Gaara jinchuuriki, marca da maldição do Quarteto)', () => {
    const gaara = (extra: object = {}) =>
      testVillain({ hp: 100, passive: { ...villainsById.gaara!.passive!, ...extra } as VillainPassive });

    it('abaixo de 50% de HP: dano ×1,5 e resistências ×1,25, sem recoil', () => {
      const s0 = withInitiative(startBattle(createPlayer(common, gameData), gaara()));
      const s1 = playRound({ ...s0, villain: { ...s0.villain, hp: 55 } }, 'tech:basicTaijutsu', seq(0.5), gameData);
      expect(ofType(s1.log, 'cloak')).toEqual([{ type: 'cloak', side: 'villain' }]);
      expect(villainResistance(s1, 'physical', gameData)).toBe(12.5);
      // (10 − 7) × 1,5 = 4
      expect(ofType(s1.log, 'attack').find((a) => a.side === 'villain')).toMatchObject({ damage: 4 });
      expect(s1.villain.hp).toBe(55 - 11);
    });

    it('o manto do vilão paga com o chakra dele (10% do máximo por rodada)', () => {
      const s0 = withInitiative(startBattle(createPlayer(common, gameData), gaara()));
      const s1 = playRound({ ...s0, villain: { ...s0.villain, hp: 55 } }, 'tech:basicTaijutsu', seq(0.5), gameData);
      const s2 = playRound(s1, 'rest', seq(0.5), gameData);
      expect(ofType(ofRound(s1, s2), 'cloakCost')).toEqual([{ type: 'cloakCost', side: 'villain', chakra: 2 }]);
    });

    it('jinchuuriki é imune a genjutsu', () => {
      const s0 = withInitiative(startBattle(createPlayer(uchiha, gameData), gaara()));
      expect(playerGenjutsuHitChance(s0, gameData)).toBe(0);
      const s1 = playRound(s0, 'tech:basicGenjutsu', seq(0.5), gameData);
      expect(ofType(s1.log, 'genjutsuImmune')).toEqual([{ type: 'genjutsuImmune', target: 'villain' }]);
      expect(s1.villain.fx.debilitated).toBeNull();
    });

    it('Gaara na passiva cruel (Monstro): derrotado pela 1ª vez, volta como Shukaku com 50% do HP e golpes de monstro', () => {
      const s0 = withInitiative(startBattle(createPlayer(common, gameData), gaara(villainsById.gaara!.cruelPassive!)));
      const s1 = playRound({ ...s0, villain: { ...s0.villain, hp: 5, chakra: 0 } }, 'tech:basicTaijutsu', seq(0.5), gameData);
      expect(s1.status).toBe('ongoing');
      const chakra = Math.floor(s0.villain.def.chakra * 0.5);
      expect(ofType(s1.log, 'monster')).toEqual([{ type: 'monster', hp: 50, chakra }]);
      expect(s1.villain.monster).toBe(true);
      expect(s1.villain.def.techniques.map((t) => t.id)).toEqual(['shukakuClaw', 'airBullet', 'sandBurial']);
      // Manto permanente: resistências ×1,25 sem pagar chakra e sem acabar.
      expect(villainResistance(s1, 'physical', gameData)).toBe(12.5);
      let s = s1;
      for (let i = 0; i < 8; i++) s = playRound(s, 'stance', seq(0.5), gameData);
      expect(villainResistance(s, 'physical', gameData)).toBe(12.5);
      expect(ofType(s.log, 'cloakCost')).toHaveLength(0);
      // Derrotado de novo, morre.
      const end = playRound({ ...s, villain: { ...s.villain, hp: 1 } }, 'tech:basicTaijutsu', seq(0.5), gameData);
      expect(end.status).toBe('won');
    });

    it('golpes de monstro: mais dano e menos precisão que os normais', () => {
      const passive = villainsById.gaara!.cruelPassive!;
      if (passive.kind !== 'cloak') throw new Error('manto esperado');
      const normal = villainsById.gaara!.techniques.filter((t) => t.barrier === undefined);
      const monster = passive.monster!.techniques;
      expect(Math.min(...monster.map((t) => t.baseDamage))).toBeGreaterThan(Math.min(...normal.map((t) => t.baseDamage)));
      expect(Math.max(...monster.map((t) => t.accuracy!))).toBeLessThan(gameData.balance.hit.defaultAccuracy);
    });

    it('marca da maldição: mesmos valores do manto do jinchuuriki', () => {
      const passive = villainsById.jirobo!.passive;
      expect(passive?.kind === 'cloak' && passive.cloak).toEqual(gameData.balance.jinchuuriki.cloak);
    });

    it('Punho de Areia: sem chakra, o Gaara bate em vez de concentrar', () => {
      const s0 = withInitiative(startBattle(createPlayer(common, gameData), villainsById.gaara!), 'villain');
      const s1 = playRound({ ...s0, villain: { ...s0.villain, chakra: 0 } }, 'rest', seq(0.5), gameData);
      expect(ofType(s1.log, 'villainRest')).toHaveLength(0);
      expect(ofType(s1.log, 'attack')[0]).toMatchObject({ side: 'villain', techniqueId: 'sandFist' });
    });

    it('marca da maldição na passiva cruel: já começa ativa', () => {
      const curse = testVillain({ hp: 100, passive: villainsById.jirobo!.cruelPassive });
      const s1 = playRound(withInitiative(startBattle(createPlayer(common, gameData), curse)), 'rest', seq(0.5), gameData);
      expect(ofType(s1.log, 'cloak')).toEqual([{ type: 'cloak', side: 'villain' }]);
    });
  });

  describe('Kabuto', () => {
    it('Bisturi: +10% de crítico, e o crítico faz sangrar', () => {
      const v = testVillain({ hp: 100, passive: villainsById.kabuto!.passive });
      const s1 = playRound(withInitiative(startBattle(createPlayer(common, gameData), v), 'villain'), 'rest', seq(0.5, 0.99), gameData);
      expect(ofType(s1.log, 'attack')[0]).toMatchObject({ side: 'villain', outcome: 'crit' });
      expect(ofType(s1.log, 'attack')[0]!.critChance).toBeCloseTo(0.15);
      expect(s1.playerFx.bleeding).toBe(true);
    });

    it('passiva cruel: golpes fazem sangrar e furam 30% da resistência', () => {
      const v = testVillain({ hp: 100, passive: villainsById.kabuto!.cruelPassive });
      const s1 = playRound(withInitiative(startBattle(createPlayer(common, gameData), v), 'villain'), 'rest', seq(0.5), gameData);
      // resistência usada 10 × 0,7 × 0,7 = 4,9: 10 − 4,9 = 5
      expect(ofType(s1.log, 'attack')[0]).toMatchObject({ side: 'villain', damage: 5 });
      expect(s1.playerFx.bleeding).toBe(true);
    });

    it('Palma Mística: só abaixo de 50% de HP; cura 15% sem rolar acerto e gasta 7 de chakra', () => {
      const palm = villainsById.kabuto!.techniques.find((t) => t.id === 'mysticPalm')!;
      const v = testVillain({ hp: 100, techniques: [{ id: 'punch', type: 'taijutsu', baseDamage: 10, chakraCost: 0, weight: 1 }, { ...palm, weight: 1000 }] });
      const s0 = withInitiative(startBattle(createPlayer(common, gameData), v), 'villain');
      const healthy = playRound({ ...s0, villain: { ...s0.villain, hp: 60 } }, 'rest', seq(0.99, 0.5), gameData);
      expect(ofType(healthy.log, 'villainHeal')).toHaveLength(0);
      const hurt = playRound({ ...s0, villain: { ...s0.villain, hp: 40 } }, 'rest', seq(0.5), gameData);
      expect(ofType(hurt.log, 'villainHeal')).toEqual([{ type: 'villainHeal', techniqueId: 'mysticPalm', healed: 15 }]);
      expect(hurt.villain.hp).toBe(55);
      expect(hurt.villain.chakra).toBe(13);
    });
  });

  describe('Insano (Orochimaru)', () => {
    const insane = (extra: object = {}) =>
      testVillain({ hp: 100, passive: { ...villainsById.orochimaru!.passive!, ...extra } as VillainPassive });

    it('cobra: acertos envenenam o jogador', () => {
      const s1 = playRound(withInitiative(startBattle(createPlayer(common, gameData), insane()), 'villain'), 'rest', seq(0.5, 0.5, 0.99), gameData);
      expect(ofType(s1.log, 'status')).toEqual([{ type: 'status', target: 'player', kind: 'poison', turns: 0 }]);
      expect(s1.playerFx.poison).toEqual({ bonus: 1, ticks: 1 });
    });

    it('abaixo de 50% de HP, se não for derrotado em 5 rodadas, revive com 50% do HP máximo', () => {
      // Duas ressurreições, para ver a contagem recomeçar (sem escala, o limite é o do Aventureiro: 1).
      const s0 = withInitiative(startBattle(createPlayer(common, gameData), insane({ maxRevives: 2 })));
      let s = playRound({ ...s0, villain: { ...s0.villain, hp: 60 } }, 'tech:basicTaijutsu', seq(0.5), gameData);
      expect(ofType(s.log, 'insaneTimer')).toEqual([{ type: 'insaneTimer', rounds: 5 }]);
      s = { ...s, villain: { ...s.villain, hp: 20, chakra: 0 } };
      for (let i = 0; i < 4; i++) s = playRound(s, 'rest', seq(0.5), gameData);
      expect(ofType(s.log, 'insaneRevive')).toMatchObject([{ type: 'insaneRevive', hp: 50 }]);
      // Revive com o chakra na mesma fração do HP (50% do máximo), sem baixar o que já tinha.
      const ev = ofType(s.log, 'insaneRevive')[0]!;
      expect(ev.chakra).toBeGreaterThanOrEqual(Math.floor(s0.villain.def.chakra * 0.5));
      // A contagem recomeça sempre que ele cair abaixo de 50% de novo.
      s = playRound({ ...s, villain: { ...s.villain, hp: 55 } }, 'tech:basicTaijutsu', seq(0.5), gameData);
      expect(ofType(s.log, 'insaneTimer')).toHaveLength(2);
    });

    it('derrotado dentro do prazo, não revive', () => {
      const s0 = withInitiative(startBattle(createPlayer(common, gameData), insane()));
      const s1 = playRound({ ...s0, villain: { ...s0.villain, hp: 60 } }, 'tech:basicTaijutsu', seq(0.5), gameData);
      const s2 = playRound({ ...s1, villain: { ...s1.villain, hp: 10 } }, 'tech:basicTaijutsu', seq(0.5), gameData);
      expect(s2.status).toBe('won');
    });

    it('passiva cruel: 4 rodadas de prazo, revive com 50% do HP e não sofre crítico', () => {
      const s0 = withInitiative(startBattle(createPlayer(common, gameData), insane(villainsById.orochimaru!.cruelPassive!)));
      let s = playRound({ ...s0, villain: { ...s0.villain, hp: 60 } }, 'tech:basicTaijutsu', seq(0.999), gameData);
      expect(ofType(s.log, 'attack').find((a) => a.side === 'player')).toMatchObject({ outcome: 'hit', critChance: 0 });
      for (let i = 0; i < 3; i++) s = playRound(s, 'rest', seq(0.5), gameData);
      expect(ofType(s.log, 'insaneRevive')).toMatchObject([{ type: 'insaneRevive', hp: 50 }]);
    });

    const reviveCycle = (start: ReturnType<typeof startBattle>, times: number) => {
      let s = start;
      // O jogador é curado a cada rodada para a luta não acabar; o golpe que derruba abaixo de 50% inicia a contagem.
      const healed = (x: typeof s) => ({ ...x, player: { ...x.player, hp: x.player.maxHp } });
      for (let n = 0; n < times; n++) {
        s = playRound(healed({ ...s, villain: { ...s.villain, hp: 55 } }), 'tech:basicTaijutsu', seq(0.5), gameData);
        for (let i = 0; i < 5; i++) s = playRound(healed(s), 'stance', seq(0.5), gameData);
      }
      return s;
    };

    it('revive no máximo maxRevives vezes; depois disso a contagem nem começa', () => {
      const s0 = withInitiative(startBattle(createPlayer(common, gameData), insane({ maxRevives: 1 })));
      const s = reviveCycle(s0, 2);
      expect(ofType(s.log, 'insaneRevive')).toHaveLength(1);
      expect(ofType(s.log, 'insaneTimer')).toHaveLength(1);
      expect(s.villain.hp).toBeLessThan(50);
    });

    it('passiva cruel: revive sem limite', () => {
      const v = testVillain({ hp: 100, passive: villainsById.orochimaru!.cruelPassive! });
      const s0 = withInitiative(startBattle(createPlayer(common, gameData), v));
      expect(ofType(reviveCycle(s0, 4).log, 'insaneRevive')).toHaveLength(4);
    });
  });
});
