// Tipos compartilhados entre core, dados e simulação.
import type { OriginJornada } from './jornada/classes';

export type Element = 'fire' | 'wind' | 'lightning' | 'earth' | 'water';

export type AttackType = 'taijutsu' | 'ninjutsu' | 'genjutsu';
export type AttackStats = Record<AttackType, number>;

/** Espaço de técnica: um por tipo de ataque, mais o de ninjutsu médico (suporte). */
export type TechniqueSlot = AttackType | 'medical';

export type StatKey = 'hp' | AttackType | 'chakra' | 'speed';
export type Stats = Record<StatKey, number>;

/** Resistência física (dano de taijutsu e ninjutsu) e mental (genjutsu e efeitos mentais). */
export type ResistanceKind = 'physical' | 'mental';
export type Resistances = Record<ResistanceKind, number>;

/** Pesos das reações de um vilão (fundamentos.md#reações). Resistir é sempre possível. */
export interface ReactionWeights {
  resist: number;
  clash?: number;
  substitution?: number;
}

/** Estado elemental ativo no corpo (Armadura de Raio): conta como encontro de elementos. */
export type ElementalStateId = 'lightningArmor';

// Passivas são comportamento (código); os parâmetros delas ficam em `balance.passives` e `balance.gates`.
export type PassiveKind =
  | 'determination'
  | 'genius'
  | 'heavyBody'
  | 'mindReading'
  | 'hive'
  | 'duo'
  | 'youth'
  | 'genjutsuResistance'
  | 'preciseFist'
  | 'vitality'
  | 'vitalForce';

/** Ativa de linhagem (gasta ou não o turno; parâmetros em `balance`). */
export type ActiveKind = 'gates' | 'expansion' | 'effort' | 'beast' | 'plague' | 'transmission' | 'seal';

/** Kekkei genkai de natureza: dois elementos-pai fundidos (docs/base/fundamentos.md#kekkei-genkai). */
export type KekkeiGenkaiId = 'ice' | 'sand' | 'lava' | 'storm' | 'steam' | 'explosion' | 'wood';

export interface KekkeiGenkaiDef {
  id: KekkeiGenkaiId;
  parents: [Element, Element];
  /** Chance na roleta do sorteio, para quem tem os dois pais. */
  chance: number;
  /** Só estas linhagens (a Madeira é do Senju); sem o campo, quem tem potencial pleno. */
  lineages?: string[];
}

/** Elementos da origem: quantos (roleta) e se algum vem fixo (docs/base/origens.md#sorteio). */
export interface ElementRule {
  /** Elemento que a origem sempre tem; é o principal. */
  fixed?: Element;
  /** Peso de cada quantidade total de elementos (índice = quantidade, o fixo conta). */
  countWeights: number[];
  /**
   * Natureza sorteada em silêncio (v0.59.0): a origem não usa ninjutsu elemental, então a natureza só aparece na ficha
   * (sem roleta na tela). Ela continua valendo na vantagem elemental.
   */
  silent?: boolean;
}

/**
 * Até onde a origem leva as linhas elementais: `full` sem teto próprio, `fixedOnly` só o elemento fixo
 * sem teto (os outros como `partial`), `partial` até `balance.elements.partialCap`, `none` nenhum.
 */
export type ElementalPotential = 'full' | 'fixedOnly' | 'partial' | 'none';

/** Técnica ocular ativável em batalha (parâmetros em `balance.dojutsu`). */
export type DojutsuId = 'sharingan' | 'byakugan';

/** Nível de raridade na roleta de linhagem (a cor da fatia). */
export type LineageTier = 'common' | 'clan' | 'rare' | 'legendary';

export interface LineageDef {
  id: string;
  tier: LineageTier;
  /** Peso na roleta de linhagem (uma roleta só, com todos os níveis). */
  weight: number;
  /** Status iniciais absolutos (orçamento de 90 pontos com as resistências, ver docs/base/origens.md). */
  stats: Stats;
  resistance: Resistances;
  elements: ElementRule;
  elementalPotential: ElementalPotential;
  passive: PassiveKind;
  active?: ActiveKind;
  /** Tipos de técnica que a linhagem não pode usar nem aprender. */
  forbiddenAttackTypes?: AttackType[];
  /** Kit inicial além do Taijutsu básico (e do ninjutsu básico do elemento principal, no potencial pleno). */
  startingTechniques?: string[];
  dojutsu?: DojutsuId;
  /** Fração do taijutsu que a origem ganha em estágios, Treino e Lição (prodígio: 0,5). */
  taijutsuGrowth?: number;
  /** Vontades do Fogo a mais no início da run (Herdeiro do fundador, Senju). */
  extraRevives?: number;
  /** Caminho Ninja (base única, v0.64.0): protagonista e classe que a origem abre; os status vêm de `stats`. */
  jornada?: OriginJornada;
}

/** `'affinity'` = usa o elemento principal do jogador. */
export type TechniqueElement = Element | null | 'affinity';

/** Efeitos que tiram a vez, atrapalham ou drenam (efeitos.md). */
export type MentalEffect = 'prison' | 'sleep' | 'fear' | 'confusion' | 'torment' | 'possession';
/** Efeitos físicos aplicáveis por chance no acerto. */
export type HitEffect = 'stun' | 'burn' | 'freeze' | 'poison';

/** Golpe com lâmina: o crítico de espada causa sangramento; quem sangra toma mais dano de lâminas. */
export type BladeKind = 'sword' | 'cutting';

export interface TechniqueDef {
  id: string;
  /** Tipo de chakra da técnica (filtro de origem). O ninjutsu médico é do tipo ninjutsu. */
  type: AttackType;
  /** Omitido = o próprio tipo. Técnicas de suporte ocupam um espaço próprio. */
  slot?: TechniqueSlot;
  element: TechniqueElement;
  /** Dano base por golpe. */
  baseDamage: number;
  chakraCost: number;
  /** Golpes; cada um rola acerto. Omitido = 1. */
  hits?: number;
  /** Chance de acerto. Omitido = `balance.hit.defaultAccuracy`. 1 = não erra. */
  accuracy?: number;
  /** Somado à chance de crítico. */
  critBonus?: number;
  /** Fração da resistência do alvo ignorada (soma com outras fontes, até o teto). */
  penetration?: number;
  /** Efeito com chance no acerto. */
  onHit?: { effect: HitEffect; chance: number };
  /** Age antes na rodada, mesmo sem a iniciativa. */
  priority?: boolean;
  blade?: BladeKind;
  /**
   * Genjutsu (ou a Imitação de Sombra): efeito mental aplicado ao acertar. Genjutsu com `baseDamage` > 0
   * é uma ilusão de dano (Uchiha): base + genjutsu − resistência mental usada pelo alvo.
   */
  mental?: MentalEffect;
  /** Força base do efeito mental (efeitos.md#duração-dos-efeitos-mentais). */
  mentalStrength?: number;
  /** Poder extra somado ao status do usuário no cálculo da força. */
  mentalPower?: number;
  /** Status usado no lugar do genjutsu na rolagem e na duração (Imitação de Sombra: ninjutsu). */
  mentalStat?: AttackType;
  /** Só ninjutsu médico: fração do HP máximo curada. */
  healPct?: number;
  /** Barreira (ação de turno): pontos do escudo que absorve dano antes do HP. */
  barrier?: number;
  /** Barreira que devolve esta fração do dano bloqueado a quem bateu (Rotação). */
  reflectPct?: number;
  /** Barreira de fogo: chance de queimar quem bate nela com taijutsu. */
  burnOnBreakAttempt?: number;
  /** Barreira de vento: técnicas de vários golpes causam esta fração a menos no escudo. */
  multiHitBonus?: number;
  /** Poder extra na disputa (Rasengan). */
  clashBonus?: number;
  /** Ativa um estado elemental no corpo (Armadura de Raio). */
  state?: ElementalStateId;
  /** Linha de upgrade com nome próprio (linhas elementais, Rasengan) e o nível desta ficha nela. */
  line?: string;
  lineLevel?: number;
  /** Ninjutsu básico do elemento (kit inicial; a recompensa lendária de elemento ensina). */
  elementalBasic?: boolean;
  /** Só o guru ensina. */
  premium?: boolean;
  /** Técnicas de nível: aprendidas sozinhas neste nível. Na pool da recompensa: entra a partir dele. */
  minLevel?: number;
  /** Só estas linhagens aprendem. */
  lineages?: string[];
  /** Só pode ser usada com este dōjutsu ativado. */
  requiresDojutsu?: DojutsuId;
  /** Técnica de kekkei genkai: só para quem a tem; no encontro de elementos conta como o pai mais vantajoso. */
  kekkeiGenkai?: KekkeiGenkaiId;
  /** Multiplica o dano no escudo (Lava derrete). */
  shieldMult?: number;
  /** O golpe passa pelo escudo (Explosão). */
  ignoreShield?: boolean;
  /** Cura o atacante em parte do dano causado (Madeira). */
  lifestealPct?: number;
  /** Esmaga quem está preso por esta técnica (Funeral do Deserto; o Enforcamento usa a Imitação de Sombra). */
  strangleHold?: string;
  /** Força do controle × este fator vira dano base (no lugar de `shadowStrangle.damagePerStrength`). */
  strangleFactor?: number;
  /** Só com um portão aberto deste estágio ou acima (Lótus do prodígio). */
  requiresGate?: number;
  /** Ação que ergue a Armadura de Vapor (quem bate com taijutsu se queima). */
  steamArmor?: boolean;
  /** Ao acertar, drena esta quantidade do chakra do vilão. */
  chakraDrain?: number;
  /** Controle que drena: o vilão preso por esta técnica perde este chakra a cada vez perdida (Correntes). */
  holdChakraDrain?: number;
  /** Devorar (Aburame): consome os insetos presos no vilão; o custo depende de quantos são. */
  devour?: boolean;
  /** Enforcamento por Sombra (Nara): só com o vilão preso pela Imitação de Sombra; dano pela força do controle. */
  shadowStrangle?: boolean;
  /** Dano fixo por golpe: ignora status, resistência, crítico e multiplicadores (Enxame). */
  fixedDamage?: number;
  /** Técnica copiada de um vilão pelo Sharingan (só existe na luta em que foi copiada). */
  copied?: boolean;
}

export interface VillainTechnique {
  id: string;
  type: AttackType;
  baseDamage: number;
  /** Taijutsu é sempre 0. Sem chakra para nenhuma técnica, o vilão concentra chakra. */
  chakraCost: number;
  /** Peso na escolha da técnica pelo vilão (entre as que ele pode pagar). Barreiras: peso na reação. */
  weight: number;
  hits?: number;
  /** Barreira (ação): pontos do escudo. Entra no sorteio só sem escudo ativo. */
  barrier?: number;
  /** Omitido = elemento do vilão. Taijutsu é sempre neutro. */
  element?: Element | null;
  /** Omitido = `balance.hit.defaultAccuracy`. */
  accuracy?: number;
  mentalStrength?: number;
  blade?: BladeKind;
  /** Técnica médica: cura esta fração do HP máximo, sem rolar acerto. */
  healPct?: number;
  /** Só entra no sorteio com o HP abaixo desta fração do máximo. */
  useBelowHpPct?: number;
}

export interface VillainBehavior {
  /** Golpe carregado: ao sortear esta técnica, gasta a vez anunciando; na seguinte, dano ×2 sem crítico. */
  charged?: string;
}

export interface VillainDef {
  id: string;
  element: Element;
  hp: number;
  /** Reserva de chakra do vilão. */
  chakra: number;
  speed: number;
  /** Ataque por tipo (mesma ficha do jogador). */
  offense: AttackStats;
  /** Resistência física e mental (mesma ficha do jogador). */
  resistance: Resistances;
  /** Pesos das reações. Omitido = só resiste. */
  reactions?: ReactionWeights;
  /** Estado elemental a luta toda (Armadura de Areia do Gaara). */
  elementalState?: Element;
  /** Natureza de Kekkei Genkai (Gelo do Haku, Areia do Gaara): conta como uma natureza só (src/core/nature.ts). */
  kekkeiGenkai?: KekkeiGenkaiId;
  /** Barreira (id de uma técnica dele) já erguida no início da luta, sem custo. */
  startingShield?: string;
  /** Diferencial de crítico do vilão (somado aos 5% base). */
  critBonus: number;
  /** Experiência que o jogador ganha ao derrotar o vilão. */
  xp: number;
  techniques: VillainTechnique[];
  /** Passiva única do vilão. */
  passive?: VillainPassive;
  /**
   * Versão cruel da passiva, guardada para os modificadores por ciclo (docs/decisoes.md, item 53). Nenhum caminho a usa.
   */
  cruelPassive?: VillainPassive;
  behavior?: VillainBehavior;
  /** Retrato emprestado (Roleta, vilões vindos da Jornada): `ninja:<clã>` ou `villain:<id>`. Sem o campo: o desenho do id. */
  portrait?: string;
}

/** Manto: abaixo do limiar de HP, uma vez por luta, por alguns turnos (jinchuuriki, marca da maldição). */
export interface CloakDef {
  hpThresholdPct: number;
  /** Multiplica taijutsu/ninjutsu/genjutsu e speed (jogador) ou o dano (vilão) enquanto ativo. */
  statMult: number;
  /** Multiplica as resistências enquanto ativo. */
  resistanceMult: number;
  /** Fração do HP máximo recuperada no início de cada rodada, enquanto ativo. */
  regenPct: number;
  /** Fração do chakra máximo paga no início de cada rodada; sem chakra, o manto se desfaz. */
  chakraPctPerRound: number;
  turns: number;
}

export type VillainPassive =
  /** Enganador: sobrevive ao primeiro golpe fatal com 1 de HP e perde a vez acovardado
   * (`counterCrit`: no lugar de perder a vez, o próximo ataque dele é crítico garantido). */
  | { kind: 'trickster'; counterCrit?: boolean }
  /** Espelhos: `actions` ações por turno, cada uma com `damageMult` do dano. */
  | { kind: 'mirrors'; actions: number; damageMult: number }
  /** Névoa oculta: começa a luta na névoa; a chance de erro do jogador × `evasionMult`.
   * `lastStand` (passiva cruel): ao tomar o golpe fatal, volta com parte do HP, mais forte e fazendo sangrar. */
  | {
      kind: 'mist';
      turns: number;
      evasionMult: number;
      lastStand?: { healPct: number; damageMult: number };
    }
  /** Jinchuuriki ou marca da maldição. `resistanceMult` vale a luta toda.
   * `monster` (Gaara na passiva cruel): ao ser derrotado pela 1ª vez, volta na forma do bijuu com `healPct` do HP,
   * troca as técnicas pelas de monstro e fica com os multiplicadores do manto até morrer (sem custo nem cura). */
  | {
      kind: 'cloak';
      variant: 'beast' | 'curseMark';
      cloak: CloakDef;
      genjutsuImmune: boolean;
      fromStart?: boolean;
      resistanceMult?: Partial<Resistances>;
      monster?: { healPct: number; techniques: VillainTechnique[]; reactions?: ReactionWeights };
    }
  /** Bisturi: crítico extra e críticos fazem sangrar; na versão cruel, todos os golpes sangram e furam a resistência. */
  | { kind: 'scalpel'; critBonus: number; bleedOnHit?: boolean; resistancePierce?: number }
  /** Insano: cobra (veneno nos acertos). Abaixo do limiar de HP, se não for derrotado em `killWindow`
   * rodadas, revive com `revivePct` do HP máximo, até `maxRevives` vezes por luta (omitido = sem limite).
   * `revivesByDifficulty`: o limite por caminho (`scaleVillain` o copia para `maxRevives`).
   * `critImmune` (passiva cruel): não recebe acerto crítico. */
  | {
      kind: 'insane';
      snakeBonus: number;
      hpThresholdPct: number;
      killWindow: number;
      revivePct: number;
      maxRevives?: number;
      revivesByDifficulty?: { adventurer: number; expert: number };
      critImmune?: boolean;
    };

export interface Origin {
  /** null = comum. */
  lineageId: string | null;
  /** Elementos dominados, o principal primeiro (vazio = nenhum). */
  elements: Element[];
  jinchuuriki: boolean;
  /** Kekkei genkai sorteada (ausente nos registros antigos). */
  kekkeiGenkai?: KekkeiGenkaiId | null;

}

export type SummonAnimal = 'toad' | 'snake' | 'slug';

/** Invocação passiva: o animal acompanha o jogador em todas as lutas. */
export interface SummonState {
  animal: SummonAnimal;
  /** Começa em 1; sobe quando o encontro de invocação se repete. */
  level: number;
}

/** Consumíveis da bolsa (ação "Usar item"). */
export type ConsumableId = 'soldierPill' | 'medKit' | 'explosiveTag' | 'smokeBomb';
