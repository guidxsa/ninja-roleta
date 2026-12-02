import type { GameData } from './gameData';
import type { VillainDef, VillainTechnique } from './types';

export type Difficulty = keyof GameData['balance']['difficulty']['multipliers'];

const scale = (n: number, mult: number) => Math.max(1, Math.floor(n * mult));

/**
 * Aplica o modificador de força do caminho ao vilão: HP, dano base e barreira das técnicas (inclusive as da forma de
 * monstro), ataques e resistências. Speed, chakra, crítico e XP ficam iguais. O limite de ressurreições do Orochimaru
 * (`revivesByDifficulty`) vira `maxRevives` do caminho. A passiva cruel (`cruelPassive`) não entra em nenhum caminho.
 */
export function scaleVillain(def: VillainDef, difficulty: Difficulty, data: GameData): VillainDef {
  const mult = data.balance.difficulty.multipliers[difficulty];
  let passive = def.passive;
  if (passive?.kind === 'insane' && passive.revivesByDifficulty) {
    passive = { ...passive, maxRevives: passive.revivesByDifficulty[difficulty] };
  }
  if (mult === 1 && passive === def.passive) return def;
  // Ataques zerados continuam zerados (o 0 não vira 1).
  const stat = (n: number) => (n > 0 ? scale(n, mult) : 0);
  const techniques = (list: VillainTechnique[]) =>
    list.map((t) => ({
      ...t,
      baseDamage: t.baseDamage > 0 ? scale(t.baseDamage, mult) : 0,
      ...(t.barrier !== undefined ? { barrier: scale(t.barrier, mult) } : {}),
    }));
  if (passive?.kind === 'cloak' && passive.monster) {
    passive = { ...passive, monster: { ...passive.monster, techniques: techniques(passive.monster.techniques) } };
  }
  return {
    ...def,
    hp: scale(def.hp, mult),
    offense: { taijutsu: stat(def.offense.taijutsu), ninjutsu: stat(def.offense.ninjutsu), genjutsu: stat(def.offense.genjutsu) },
    resistance: { physical: stat(def.resistance.physical), mental: stat(def.resistance.mental) },
    techniques: techniques(def.techniques),
    ...(passive ? { passive } : {}),
  };
}
