// Eventos da trilha (docs/jornada/run.md#eventos): escolhas com efeito, algumas com minijogo e algumas
// que dependem de escolhas anteriores (marcas da run).
import type { RelicTier } from './relics';
import type { ConsumableId } from './types';

export type Minigame = 'memory' | 'seals' | 'jokenpo' | 'kunai' | 'water' | 'clone' | 'bell';
/** Pele de um minijogo: só texto e desenho, a regra é a mesma (docs/jornada/run.md#minijogos). */
export type MinigameSkin = 'power' | 'tree' | 'balloon';

export type EventEffect =
  | { kind: 'ryo'; n: number }
  | { kind: 'talent'; n: number }
  | { kind: 'xp'; n: number }
  | { kind: 'healTeam'; hp: number; chakra: number }
  | { kind: 'healFull' }
  | { kind: 'relic'; tier: RelicTier }
  | { kind: 'item'; id: ConsumableId; n: number }
  | { kind: 'flag'; id: string }
  | { kind: 'maxStat'; who: 'hero' | 'team'; stat: 'hp' | 'chakra'; n: number }
  /** Perde uma fração do HP atual da equipe (nunca abaixo de 1). */
  | { kind: 'hurtTeam'; pct: number }
  /** Maldição do mercador: cada compra encarece a loja até ela sair (marca `SHOP_CURSE`). */
  | { kind: 'curse' }
  /** Tira a maldição do mercador. */
  | { kind: 'cleanse' }
  /** O protagonista aprende uma técnica (marco da história ou treino de evento; não passa pela árvore). */
  | { kind: 'learn'; technique: string }
  /** Ganha esta relíquia (marco da história); se ela evolui uma inicial (`storyEvolves`), toma o lugar dela. */
  | { kind: 'storyRelic'; id: string };

/** Marca da maldição do mercador (docs/jornada/run.md#loja). */
export const SHOP_CURSE = 'shopCurse';

export interface EventOption {
  id: string;
  /** Só aparece com esta marca na run. */
  requires?: string;
  /** Some com esta marca. */
  hiddenBy?: string;
  /** Minijogo antes do efeito: ganhar dá `effects`, perder dá `onLose`. */
  minigame?: Minigame;
  /** Pele do minijogo (kunai: `power`; água: `tree` ou `balloon`). */
  skin?: MinigameSkin;
  /** Ryō pago ao escolher (a opção some sem ryō suficiente). */
  cost?: number;
  effects: EventEffect[];
  onLose?: EventEffect[];
}

/**
 * Categoria do evento na cronologia (docs/jornada/cronologia.md, v0.68.0): presenciado (o Naruto assiste e escolhe como
 * reage), narrativo (o Naruto decide) ou treino (aprender ou evoluir técnica). Sem o campo: narrativo. Toda escolha tem
 * pelo menos duas opções (v0.70.0).
 */
export type EventCategory = 'witness' | 'narrative' | 'training' | 'passage';

/**
 * Quadro de uma cena da História (docs/jornada/historia.md#cenas-em-quadros): só apresentação. `art` é a vaga da
 * arte (`public/img/cenas/historia/<vaga>.webp`; sem o arquivo, vale a arte do arco) e `face`, quem está no quadro.
 * O texto fica em `strings/jornada.ts` (`events.<id>.panels`), na mesma ordem.
 */
export interface ScenePanel {
  art?: string;
  face?: string;
}

export interface EventDef {
  id: string;
  category?: EventCategory;
  /**
   * Quem está em cena: só apresentação. É um id de ficha (personagem ou inimigo) ou só de nome (`strings/jornada.ts`,
   * `names`); sem retrato próprio, a cena mostra só o nome. Nunca o rosto de outro personagem.
   */
  face?: string;
  /** Vaga da arte do quadro principal (o da escolha). Só apresentação. */
  art?: string;
  /** Quadros que vêm antes do principal, um toque cada. Só apresentação. */
  panels?: ScenePanel[];
  options: EventOption[];
}

/**
 * Passagem (v1.x): cena curta, sem escolha e sem efeito. Tem uma opção só, `continue`, que não dá nada. Os quadros
 * extras são passagens fora da trilha, que o jogador abre se quiser.
 */
export const isPassage = (def: EventDef): boolean => def.category === 'passage';

export function eventOptions(def: EventDef, flags: readonly string[], ryo = Infinity): EventOption[] {
  return def.options.filter(
    (o) => (!o.requires || flags.includes(o.requires)) && (!o.hiddenBy || !flags.includes(o.hiddenBy)) && (o.cost ?? 0) <= ryo,
  );
}
