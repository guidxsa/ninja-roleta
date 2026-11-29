import { damage as computeDamage } from './damage';
import { elementMultiplier } from './elements';
import { natureParents } from './nature';
import type { GameData } from './gameData';
import { critChance, genjutsuHitChance, hitChance, rollHit, type HitOutcome } from './hit';
import { initiativeChance, rollInitiative } from './initiative';
import {
  BASIC_TAIJUTSU,
  fullRestore,
  gatesStage,
  knownLine,
  knownTechniques,
  leveledTechnique,
  medicalHealPct,
  techniqueSlot,
  type PlayerState,
} from './player';
import type { Rng } from './rng';
import { clamp } from './rng';
import { chanceSlices, spin } from './roulette';
import type {
  AttackType,
  BladeKind,
  CloakDef,
  ConsumableId,
  DojutsuId,
  Element,
  HitEffect,
  MentalEffect,
  ResistanceKind,
  SummonAnimal,
  TechniqueDef,
  VillainDef,
  VillainTechnique,
} from './types';

/** Usar uma técnica do skill set: `tech:<id>`. */
export type TechniqueAction = `tech:${string}`;
/** Usar um consumível da bolsa: `item:<id>`. */
export type ItemAction = `item:${ConsumableId}`;
/**
 * Ação do turno. `stance` = postura defensiva. `pass` = a ação já foi gasta numa reação
 * (única opção enquanto o jogador deve a ação).
 */
export type PlayerAction =
  | TechniqueAction
  | ItemAction
  | 'medical'
  | 'rest'
  | 'stance'
  | 'pass';

export const techAction = (id: string): TechniqueAction => `tech:${id}`;
export const itemAction = (id: ConsumableId): ItemAction => `item:${id}`;

/** Id da técnica de uma ação `tech:<id>` (null para as outras). */
export function actionTechniqueId(action: PlayerAction): string | null {
  return action.startsWith('tech:') ? action.slice(5) : null;
}

export function actionItemId(action: PlayerAction): ConsumableId | null {
  return action.startsWith('item:') ? (action.slice(5) as ConsumableId) : null;
}

/**
 * Reação a um ataque recebido (fundamentos.md#reações): Resistir (grátis), Substituição ou Disputa com um
 * ninjutsu de ataque (`clash:<id>`), que gasta a próxima ação. Barreiras são ações de turno (escudo).
 */
export type ReactionChoice = 'resist' | 'substitution' | `clash:${string}`;

export const clashReaction = (id: string): ReactionChoice => `clash:${id}`;

/** Id da técnica de uma reação de disputa (null para as outras). */
export function reactionTechniqueId(choice: ReactionChoice): string | null {
  const i = choice.indexOf(':');
  return i >= 0 ? choice.slice(i + 1) : null;
}

/** Ataque que está chegando, como quem reage o vê. */
export interface IncomingAttack {
  attacker: Side;
  techniqueId: string;
  type: AttackType;
  element: Element | null;
  hits: number;
  /** Golpe carregado (×2 no dano e no poder da disputa). */
  charged: boolean;
}

/** Reação do jogador pendente: a rodada parou esperando a escolha (`resumeRound`). */
export interface PendingReaction {
  incoming: IncomingAttack;
  options: ReactionChoice[];
  /** Chakra que o vilão gastou no ataque (para o log). */
  chakra: number;
}

/** Escolha automática da reação do jogador (simulação, testes). */
export type ReactionPolicy = (s: BattleState, incoming: IncomingAttack, options: ReactionChoice[], data: GameData) => ReactionChoice;

/** Escolhas grátis da rodada, feitas junto com a ação (não gastam o turno). */
export interface RoundExtras {
  /** Foco do guru: o próximo ataque é crítico garantido. */
  focus?: boolean;
  /** Clones das Sombras (premium do guru): o próximo ataque ganha clones que repetem os golpes com 35% do dano. */
  clones?: boolean;
  /** Ativa o dōjutsu (Sharingan, Byakugan). */
  dojutsu?: boolean;
  /** Abre os portões (prodígio do taijutsu). */
  gates?: boolean;
  /** Expansão (Akimichi). */
  expansion?: boolean;
  /** Gênio (Nara): a próxima roleta do jogador gira duas vezes e fica com a melhor. */
  genius?: boolean;
  /** Esforço (comum). */
  effort?: boolean;
  /** Fera de quatro patas (Inuzuka). */
  beast?: boolean;
  /** Praga (Aburame): dobra os insetos por acerto e o teto por algumas rodadas. */
  plague?: boolean;
  /** Punho Bêbado (prodígio): roleta de dano nos golpes e Substituição grátis. */
  drunkenFist?: boolean;
  /** Transmissão mental (Yamanaka): tenta cancelar o golpe carregado do vilão. */
  transmission?: boolean;
  /** Mente no controle (Yamanaka): técnica que o vilão possuído usa em si mesmo nesta rodada. */
  possession?: string;
  /** Cópia (Uchiha, com o Sharingan): tenta copiar a última técnica de dano que o vilão usou. */
  copy?: boolean;
  /** Selamento (Uzumaki): sela a próxima técnica do vilão. */
  seal?: boolean;
  /** Pílulas do clã (Akimichi): gira a roleta das 3 pílulas. */
  pills?: boolean;
  /** Junto com os portões: tenta forçar um portão além do liberado (prodígio). */
  forceGates?: boolean;
}

/** Escolhas grátis feitas junto com a reação (não gastam a reação). */
export interface ReactionExtras {
  /** Cópia (Uchiha): tenta copiar a técnica que está vindo. */
  copy?: boolean;
}

export type Side = 'player' | 'villain';
export type BattleStatus = 'ongoing' | 'won' | 'lost';

/** Por que o lutador perdeu a vez. `reacted` = a ação foi gasta numa reação. */
export type SkipReason = 'prison' | 'sleep' | 'paralysis' | 'possession' | 'cower' | 'reacted' | 'disrupted';
/** Efeitos que aparecem como "status" na luta. */
export type StatusKind = 'stun' | 'burn' | 'poison' | 'bleed' | 'freeze';
/** Efeitos que tiram a vez (anti-trava). */
export type DebilitateKind = 'prison' | 'sleep' | 'paralysis' | 'possession';

/** Como quem recebe o golpe usa a resistência: passiva (40%) ou Resistir (70%, 100% em postura). */
export type Guard = 'passive' | 'resist';

/** Envenenamento em curso: bônus da fonte e quantos tiques já causou. */
export interface PoisonState {
  bonus: number;
  ticks: number;
}

/**
 * Escudo de uma barreira (tecnicas.md#barreiras): pontos que absorvem o dano de taijutsu e ninjutsu
 * antes do HP, por algumas rodadas. O elemento do golpe contra o do escudo multiplica o dano nele.
 */
export interface ShieldState {
  techniqueId: string;
  element: Element | null;
  points: number;
  max: number;
  /** Rodadas restantes, contadas a partir da seguinte à que ergueu. */
  turns: number;
  round: number;
  /** Rotação: devolve esta fração do dano bloqueado a quem bateu. */
  reflectPct?: number;
  /** Muralha de Chamas: chance de queimar quem bate com taijutsu. */
  burnOnTouch?: number;
  /** Escudo de Vento: técnicas de vários golpes causam esta fração a menos no escudo. */
  multiHitResist?: number;
}

/** Estado de luta comum ao jogador e ao vilão. */
/**
 * Efeito mental valendo (efeitos.md#duração-dos-efeitos-mentais): não tem turnos fixos. Depois de cada
 * turno cumprido, o alvo gira para se livrar com uma chance que cresce com `served` e cai com `strength`.
 */
export interface MentalHold {
  strength: number;
  /** Turnos já cumpridos. */
  served: number;
  /** Técnica do jogador que aplicou o efeito (Imitação de Sombra, Correntes). */
  source?: string;
}

export interface StatusFx {
  /** Aprisionado: perde a vez. */
  debilitated: MentalHold | null;
  /** Dormindo: perde a vez e acorda ao tomar dano. */
  asleep: MentalHold | null;
  /** Ações que o lutador ainda vai perder paralisado (crítico de raio). */
  paralyzed: number;
  /** Possuído (Yamanaka): perde a vez golpeando a si mesmo. */
  possessed: MentalHold | null;
  /** Ações que o lutador precisa fazer antes de poder perder a vez de novo. */
  debilitateImmunity: number;
  /** Tenacidade (0 a 1): a chance do próximo controle × (1 − tenacidade). Sobe ao ser controlado e cai por rodada. */
  tenacity: number;
  /** Próximas ações com a chance de acerto reduzida. */
  stunned: number;
  /** Congelado (Gelo): ações que ainda erram mais e com menos speed. */
  frozen: number;
  /** Rodadas de queimadura restantes. */
  burn: number;
  /** Tiques da queimadura atual (o próximo causa 2^(tiques+1) %). Zera ao apagar. */
  burnTicks: number;
  /** Já queimou nesta luta: um acerto de fogo comum reacende. */
  burnUnlocked: boolean;
  poison: PoisonState | null;
  /** Sangramento: dura a luta toda. */
  bleeding: boolean;
  /** Pavor: ações com menos dano e menos resistência. */
  feared: MentalHold | null;
  /** Confusão: ações com chance de falhar (e de acertar a si mesmo). */
  confused: MentalHold | null;
  /** Tormento: rodadas perdendo chakra no início. */
  tormented: MentalHold | null;
  /** Rodadas restantes do manto (jinchuuriki, marca da maldição). */
  cloakTurns: number;
  cloakUsed: boolean;
  /** O próximo ataque é crítico garantido (Mizuki na passiva cruel). */
  guaranteedCrit: boolean;
  /** Gastou a próxima ação numa reação: perde o próximo turno. */
  owesAction: boolean;
  /** Substituições usadas nesta luta. */
  substitutionsUsed: number;
  /** Escudo de barreira ativo. */
  shield: ShieldState | null;
}

/** Esquiva preparada (Bomba de fumaça): vale para o próximo ataque recebido. */
export interface Dodge {
  chance: number;
  /** Expira no fim desta rodada. */
  untilRound: number;
  source: 'smokeBomb';
}

export interface PlayerFx extends StatusFx {
  /** Portões abertos nesta luta. */
  gatesUsed: number;
  /** Portão aberto (1, 2, 3...). */
  gatesStage: number;
  /** Rodadas de portões que faltam (a da abertura conta). */
  gatesTurns: number;
  /** Sharingan/Byakugan ativado. */
  dojutsuActive: boolean;
  dojutsuTurns: number;
  dojutsuRound: number;
  /** Expansão (Akimichi): rodadas que faltam (a da ativação conta). */
  expansionTurns: number;
  /** Clones das Sombras armados para o próximo ataque. */
  clonesArmed: boolean;
  /** Armadura de Raio (estado elemental), contada a partir da rodada seguinte à ativação. */
  armorTurns: number;
  /** Armadura de Vapor (kekkei genkai): rodadas restantes. */
  steamArmorTurns: number;
  armorRound: number;
  /** Postura defensiva: Resistir usa 100% até o próximo turno do jogador. */
  stance: boolean;
  dodge: Dodge | null;
  /** Usos do foco do guru nesta luta. */
  focusUsed: number;
  /** Foco ativo: o próximo ataque soma `balance.guru.focusCritBonus` à chance de crítico. */
  focusArmed: boolean;
  /** Usos do Gênio nesta luta e se ele está armado para a próxima roleta. */
  geniusUsed: number;
  geniusArmed: boolean;
  /** Esforço (comum): usos nesta luta e rodadas que faltam (a da ativação conta). */
  effortUsed: number;
  /** Fera de quatro patas já ativada nesta luta (limite de `activeUses`). */
  beastUsed: number;
  effortTurns: number;
  /** Fera de quatro patas (Inuzuka): rodadas que faltam (a da ativação conta). */
  beastTurns: number;
  /** Praga (Aburame): rodadas que faltam (a da ativação conta). */
  plagueTurns: number;
  /** Punho Bêbado (prodígio): rodadas restantes e usos na luta. */
  drunkenTurns: number;
  drunkenUsed: number;
  /** Algum golpe do Enxame acertou nesta rodada (os insetos não se soltam). */
  swarmHit: boolean;
  /** Praga já ativada nesta luta. */
  plagueUsed: number;
  /** Transmissão mental (Yamanaka): usos nesta luta. */
  transmissionUsed: number;
  /** Mente no controle (Yamanaka): técnica escolhida para o vilão possuído usar em si mesmo. */
  possessionPick: string | null;
  /** Cópia (Uchiha): técnica copiada nesta luta (id `copy:<vilão>.<técnica>`). */
  copied: string | null;
  /** Selamento (Uzumaki): usos nesta luta. */
  sealUsed: number;
  /** Pílulas do clã (Akimichi): usos, pílula ativa, rodadas dela e da exaustão depois da vermelha. */
  pillsUsed: number;
  pill: string | null;
  pillTurns: number;
  exhaustedTurns: number;
  /** Nunca desistir (comum, nível 4): já recuperou HP nesta luta. */
  comebackUsed: boolean;
  /** Força vital (Senju): rodadas restantes de regeneração e vezes usada na luta. */
  vitalForceTurns: number;
  vitalForceUsed: number;
}

/** Próxima ação do vilão, sorteada no fim da rodada anterior (Gênio mostra). */
export type VillainIntent = { kind: 'technique'; id: string } | { kind: 'rest' };

export interface VillainState {
  def: VillainDef;
  hp: number;
  chakra: number;
  fx: StatusFx;
  /** Rodadas restantes da névoa oculta (Zabuza). */
  mistTurns: number;
  /** Enganador (Mizuki) já usado. */
  tricksterUsed: boolean;
  /** Acovardado: perde a próxima vez. */
  cowering: boolean;
  /** Último suspiro do Zabuza (passiva cruel) ativo: mais forte e fazendo sangrar. */
  lastStand: boolean;
  /** Rodadas para derrotar o Orochimaru antes que ele reviva. 0 = sem contagem. */
  insaneTimer: number;
  /** Vezes que o Orochimaru já reviveu nesta luta. */
  insaneRevives: number;
  /** Forma de monstro (Gaara na passiva cruel): técnicas trocadas e manto permanente. */
  monster: boolean;
  intent: VillainIntent | null;
  /** Golpe carregado anunciado: sai na próxima vez dele. */
  charging: string | null;
  /** Insetos da Colônia (Aburame) acumulados no vilão. */
  insects: number;
  /** Golpe carregado cancelado pela Transmissão mental: perde a próxima vez. */
  disrupted: boolean;
  /** Última técnica de taijutsu ou ninjutsu de dano que o vilão usou (alvo da Cópia no turno). */
  lastTechnique: string | null;
  /** Técnica selada (Uzumaki): fora da roleta dele por `turns` rodadas. */
  sealed: { techniqueId: string; turns: number } | null;
}

export interface BattleOptions {
  /** false no exame chunin: a Vontade do Fogo não é consumida e perder só encerra a luta. */
  allowRevive: boolean;
  /** Vantagem de ação (ramen): o jogador age primeiro, sem rolar iniciativa. */
  playerStartsFirst: boolean;
  /** Desvantagem de ação: o vilão age primeiro, sem rolar iniciativa. */
  villainStartsFirst: boolean;
  /** Buff temporário do vilão (evento pré-luta). */
  villainDamageMult: number;
  /** Restaura HP e chakra no início (padrão: `balance.combat.restoreOnStart`, desligado). */
  restore: boolean;
  /**
   * A interface escolhe a reação do jogador: a rodada para em `pending` quando há mais de uma
   * reação possível. Sem isso (simulação), vale a política passada ou Resistir.
   */
  interactive: boolean;
}

export type ReactionKind = 'passive' | 'resist' | 'substitution' | 'clash';

export type BattleEvent =
  | { type: 'round'; round: number }
  | { type: 'ambush' }
  | { type: 'late' }
  | { type: 'focus' }
  | { type: 'geniusArmed' }
  /** Gênio: a roleta girou duas vezes; `kept` é o resultado que ficou. */
  | { type: 'genius'; results: [string, string]; kept: string }
  | { type: 'guaranteedCrit'; side: Side }
  | { type: 'initiative'; first: Side; playerChance: number }
  | { type: 'priority'; side: Side }
  | { type: 'skip'; side: Side; reason: SkipReason }
  | { type: 'rest'; chakra: number }
  | { type: 'villainRest'; chakra: number }
  | { type: 'stance' }
  | { type: 'medical'; healed: number; chakra: number }
  | { type: 'villainHeal'; techniqueId: string; healed: number }
  | { type: 'gates'; stage: number; hpLost: number; chakra: number }
  | { type: 'expansion'; chakra: number }
  | { type: 'expansionEnd' }
  | { type: 'effort'; bonus: number }
  | { type: 'effortEnd' }
  | { type: 'beast'; chakra: number }
  | { type: 'beastEnd' }
  | { type: 'plague'; chakra: number }
  | { type: 'drunkenFist' }
  | { type: 'drunkenFistEnd' }
  /** Punho Bêbado: o multiplicador de dano que a roleta deu ao golpe. */
  | { type: 'drunkenRoll'; mult: number }
  | { type: 'plagueEnd'; insects: number }
  /** `kept`: insetos que continuam no vilão; `chakra`: absorvido do vilão; `gained`: o que entrou no Aburame. */
  | { type: 'devour'; insects: number; pct: number; damage: number; kept: number; chakra: number; gained: number }
  | { type: 'transmission'; chance: number; success: boolean; techniqueId: string }
  | { type: 'copy'; chance: number; success: boolean; techniqueId: string }
  | { type: 'seal'; techniqueId: string; turns: number; charged: boolean }
  | { type: 'sealEnd'; techniqueId: string }
  | { type: 'strangle'; damage: number }
  | { type: 'toad'; damage: number }
  | { type: 'glimmer' }
  | { type: 'pill'; pill: string; hpLost: number }
  | { type: 'pillEnd'; pill: string; exhausted: boolean }
  | { type: 'exhaustedEnd' }
  | { type: 'comeback'; healed: number }
  /** Força vital (Senju): despertou (`turns`) ou regenerou na rodada (`hp`, `chakra`). */
  | { type: 'vitalForce'; hp: number; chakra: number; start: boolean }
  | { type: 'gatesForce'; chance: number; success: boolean; hpLost: number }
  | { type: 'clones'; chakra: number }
  | { type: 'armor'; techniqueId: string; chakra: number }
  | { type: 'armorEnd' }
  | { type: 'steamArmor'; chakra: number }
  | { type: 'steamArmorEnd' }
  /** Armadura de Vapor: quem bateu com taijutsu se queimou. */
  | { type: 'steamBurn'; damage: number }
  /** Madeira: cura parte do dano causado. */
  | { type: 'lifesteal'; hp: number }
  /** Madeira: desfaz o manto de chakra do vilão. */
  | { type: 'cloakSuppressed' }
  /** Areia: escudo do início da luta. */
  | { type: 'sandShield'; points: number }
  /** Quem ataca anuncia a técnica antes da reação do outro lado. */
  | { type: 'declare'; side: Side; techniqueId: string; attackType: AttackType; element: Element | null; chakra: number }
  | { type: 'reaction'; side: Side; kind: ReactionKind; techniqueId: string | null; chakra: number }
  | { type: 'substitutionRoll'; side: Side; chance: number; success: boolean }
  | {
      type: 'clash';
      attacker: Side;
      attackTechnique: string;
      defenseTechnique: string;
      attackPower: number;
      defensePower: number;
      /** Fatias da roleta: vitória do atacante, anulação, vitória do defensor (somam 1). */
      odds: [number, number, number];
      result: 'attacker' | 'cancel' | 'defender';
      crushed: boolean;
    }
  | { type: 'clashHit'; target: Side; techniqueId: string; damage: number; passPct: number }
  /** Barreira erguida: escudo de `points` pontos em `side`. */
  | { type: 'shield'; side: Side; techniqueId: string; points: number; chakra: number }
  /** O escudo de `side` absorveu dano (`elementMult`: encontro de elementos com o golpe). */
  | { type: 'shieldHit'; side: Side; absorbed: number; left: number; elementMult: number }
  | { type: 'shieldBreak'; side: Side }
  | { type: 'shieldEnd'; side: Side }
  | { type: 'shieldReflect'; side: Side; damage: number }
  | { type: 'extinguish'; side: Side }
  | {
      type: 'attack';
      side: Side;
      techniqueId: string;
      attackType: AttackType;
      outcome: HitOutcome;
      damage: number;
      elementMult: number;
      hitChance: number;
      critChance: number;
      chakra: number;
    }
  | { type: 'charge'; techniqueId: string; chakra: number }
  | { type: 'chargeRelease'; techniqueId: string }
  | { type: 'movementReading'; damageBefore: number; damage: number }
  | { type: 'dojutsu'; dojutsu: DojutsuId; stage: number; chakra: number }
  | { type: 'dojutsuEnd'; dojutsu: DojutsuId; reason: 'time' | 'chakra' }
  /** `gained`: quanto voltou para o Aburame (Colônia). */
  | { type: 'chakraDrain'; amount: number; source: 'seal' | 'hive' | 'chains'; gained?: number }
  /** Colônia: os insetos roem o HP do vilão no fim da rodada. */
  | { type: 'hiveBurn'; damage: number }
  /** Rodada sem acerto do Enxame: o vilão se livra de insetos. */
  | { type: 'insectsShed'; insects: number; left: number }
  /** Regeneração passiva de chakra no início da rodada. */
  | { type: 'chakraRegen'; side: Side; amount: number }
  /** Perdeu a vez: `turns` na paralisia; nos efeitos mentais, `escape` é a chance de se livrar após o 1º turno. */
  | { type: 'debilitate'; target: Side; kind: DebilitateKind; turns?: number; escape?: number }
  | { type: 'mental'; target: Side; effect: Exclude<MentalEffect, 'prison' | 'sleep' | 'possession'>; escape: number }
  /** O alvo se livrou do efeito mental na roleta de fuga. */
  | { type: 'mentalBroken'; side: Side; effect: MentalEffect }
  /** Possuído: perdeu a vez golpeando a si mesmo com a própria técnica. */
  | { type: 'possessed'; side: Side; techniqueId: string; damage: number }
  | { type: 'debilitateResisted'; target: Side }
  | { type: 'genjutsuImmune'; target: Side }
  | { type: 'wake'; side: Side }
  | { type: 'confusionFail'; side: Side; selfHit: number }
  | { type: 'torment'; side: Side; chakra: number }
  | { type: 'status'; target: Side; kind: StatusKind; turns: number }
  | { type: 'burnExtend'; target: Side; turns: number }
  | { type: 'burnTick'; target: Side; damage: number }
  | { type: 'burnOut'; target: Side }
  | { type: 'poisonTick'; target: Side; damage: number }
  | { type: 'poisonUp'; target: Side }
  | { type: 'poisonCured'; target: Side }
  | { type: 'cloak'; side: Side }
  | { type: 'cloakCost'; side: Side; chakra: number }
  | { type: 'cloakFade'; side: Side }
  | { type: 'cloakRegen'; side: Side; hp: number }
  | { type: 'regen'; hp: number; chakra: number }
  | { type: 'summonRegen'; hp: number }
  | { type: 'mist'; turns: number }
  | { type: 'mistEnd' }
  | { type: 'trickster'; counterCrit: boolean }
  | { type: 'lastStand'; healed: number; chakra: number }
  | { type: 'insaneTimer'; rounds: number }
  | { type: 'insaneRevive'; hp: number; chakra: number }
  | { type: 'monster'; hp: number; chakra: number }
  | { type: 'dodge'; source: Dodge['source'] }
  | { type: 'item'; item: ConsumableId; amount: number }
  | { type: 'revive'; revivesLeft: number }
  | { type: 'end'; status: 'won' | 'lost' };

/** Rodada em andamento: guarda onde parar e retomar quando a reação do jogador está pendente. */
export interface RoundPlan {
  action: PlayerAction;
  extras: RoundExtras;
  order: Side[];
  /** Posição em `order` do turno atual. */
  index: number;
  /** O turno do vilão já começou (passou pela checagem de perder a vez). */
  villainStarted: boolean;
  /** Ações do vilão já resolvidas neste turno. */
  villainActions: number;
}

export interface BattleState {
  round: number;
  status: BattleStatus;
  player: PlayerState;
  playerFx: PlayerFx;
  villain: VillainState;
  options: BattleOptions;
  /** Quem age primeiro: rolado uma vez no início da luta (ou definido pela vantagem/desvantagem de ação). */
  initiative: Side | null;
  /** Rodada parada no meio (só com `pending`). */
  plan: RoundPlan | null;
  /** Reação do jogador esperando escolha (`resumeRound`). */
  pending: PendingReaction | null;
  /** Log acumulado da luta, em ordem. A UI anima a partir dele. */
  log: BattleEvent[];
}

/** Id usado no log para o ataque do cão (Dupla, Inuzuka). */
export const DOG_ATTACK = 'dogAttack';
/** Devorar (Aburame): técnica de kit que consome os insetos. */
export const DEVOUR = 'insectDevour';
/** Id usado no log para o Selo explosivo. */
export const EXPLOSIVE_TAG = 'explosiveTag';

function newFx(): StatusFx {
  return {
    debilitated: null,
    asleep: null,
    paralyzed: 0,
    possessed: null,
    debilitateImmunity: 0,
    tenacity: 0,
    stunned: 0,
    frozen: 0,
    burn: 0,
    burnTicks: 0,
    burnUnlocked: false,
    poison: null,
    bleeding: false,
    feared: null,
    confused: null,
    tormented: null,
    cloakTurns: 0,
    cloakUsed: false,
    guaranteedCrit: false,
    owesAction: false,
    substitutionsUsed: 0,
    shield: null,
  };
}

/**
 * Começa a luta. HP e chakra seguem como estão (a luta não começa restaurada), salvo `restore: true`.
 * Com `rng`, a primeira intenção do vilão já fica sorteada (Gênio mostra na 1ª rodada).
 */
export function startBattle(
  player: PlayerState,
  villain: VillainDef,
  options: Partial<BattleOptions> = {},
  data?: GameData,
  rng?: Rng,
): BattleState {
  const opts: BattleOptions = {
    allowRevive: true,
    playerStartsFirst: false,
    villainStartsFirst: false,
    villainDamageMult: 1,
    restore: data?.balance.combat.restoreOnStart ?? false,
    interactive: false,
    ...options,
  };
  const s: BattleState = {
    round: 0,
    status: 'ongoing',
    player: opts.restore ? fullRestore(player) : { ...player },
    playerFx: {
      ...newFx(),
      gatesUsed: 0,
      gatesStage: 0,
      gatesTurns: 0,
      dojutsuActive: false,
      dojutsuTurns: 0,
      dojutsuRound: 0,
      expansionTurns: 0,
      clonesArmed: false,
      armorTurns: 0,
      steamArmorTurns: 0,
      armorRound: 0,
      stance: false,
      dodge: null,
      focusUsed: 0,
      focusArmed: false,
      geniusUsed: 0,
      geniusArmed: false,
      effortUsed: 0,
      beastUsed: 0,
      effortTurns: 0,
      beastTurns: 0,
      plagueTurns: 0,
      swarmHit: false,
      plagueUsed: 0,
      drunkenTurns: 0,
      drunkenUsed: 0,
      transmissionUsed: 0,
      possessionPick: null,
      copied: null,
      sealUsed: 0,
      pillsUsed: 0,
      pill: null,
      pillTurns: 0,
      exhaustedTurns: 0,
      comebackUsed: false,
      vitalForceTurns: 0,
      vitalForceUsed: 0,
    },
    villain: {
      def: villain,
      hp: villain.hp,
      chakra: villain.chakra,
      fx: newFx(),
      mistTurns: 0,
      tricksterUsed: false,
      cowering: false,
      lastStand: false,
      insaneTimer: 0,
      insaneRevives: 0,
      monster: false,
      intent: null,
      charging: null,
      insects: 0,
      disrupted: false,
      lastTechnique: null,
      sealed: null,
    },
    options: opts,
    initiative: null,
    plan: null,
    pending: null,
    log: [],
  };
  if (data && rng) s.villain.intent = rollIntent(s, rng);
  return s;
}

// ---------------------------------------------------------------------------
// Invocações

/** "Por nível" das invocações conta a partir do nível 2. */
function summonBonus(player: PlayerState, animal: SummonAnimal): number | null {
  return player.summon?.animal === animal ? player.summon.level - 1 : null;
}

/** Sapo: fração do HP máximo do vilão causada como dano verdadeiro por ataque que acerta. 0 = não tem sapo. */
export function toadDamagePct(player: PlayerState, data: GameData): number {
  const extra = summonBonus(player, 'toad');
  if (extra === null) return 0;
  const cfg = data.balance.summon.toad;
  return cfg.trueDamagePct + cfg.trueDamagePctPerLevel * extra;
}

/** Sapo: dano verdadeiro (ignora resistência e escudo) num vilão com este HP máximo. */
export function toadTrueDamage(player: PlayerState, villainMaxHp: number, data: GameData): number {
  return Math.floor(villainMaxHp * toadDamagePct(player, data));
}

/** Cobra: bônus inicial do envenenamento aplicado. null = não tem cobra. */
export function snakePoisonBonus(player: PlayerState, data: GameData): number | null {
  const extra = summonBonus(player, 'snake');
  if (extra === null) return null;
  const cfg = data.balance.summon.snake;
  return cfg.poisonBonus + cfg.poisonBonusPerLevel * extra;
}

/** Lesma: fração do HP máximo curada no início de cada rodada. 0 = não tem lesma. */
export function slugHealPct(player: PlayerState, data: GameData): number {
  const extra = summonBonus(player, 'slug');
  if (extra === null) return 0;
  const cfg = data.balance.summon.slug;
  return cfg.healPct + cfg.healPctPerLevel * extra;
}

/** Lesma: chance extra de curar o envenenamento (a partir do nível 2). */
function slugCureBonus(player: PlayerState, data: GameData): number {
  const extra = summonBonus(player, 'slug');
  return extra === null ? 0 : data.balance.summon.slug.cureChancePerLevel * extra;
}

// ---------------------------------------------------------------------------
// Técnicas

/**
 * Técnica do skill set com elemento resolvido, upgrade genérico e a ferramenta ninja somada ao dano
 * base. Técnicas sem dano (genjutsu, médico, barreiras, estados, Imitação de Sombra) ficam com 0 de dano.
 */
export function playerTechnique(
  player: PlayerState,
  techniqueId: string,
  data: GameData,
): TechniqueDef & { element: Element | null } {
  const tech = leveledTechnique(player, techniqueId, data);
  const element = tech.type === 'taijutsu' ? null : tech.element === 'affinity' ? (player.elements[0] ?? null) : tech.element;
  if (isIllusion(tech)) return { ...tech, element: null };
  if (!dealsDamage(tech)) return { ...tech, element, baseDamage: 0 };
  const baseDamage = tech.baseDamage + player.ninjaToolLevel * data.balance.ninjaTool.baseDamagePerLevel;
  return { ...tech, element, baseDamage };
}

/** A técnica causa dano (rola acerto e crítico). */
export function dealsDamage(tech: TechniqueDef): boolean {
  return (
    tech.type !== 'genjutsu' &&
    !tech.devour &&
    techniqueSlot(tech) !== 'medical' &&
    !tech.mental &&
    tech.barrier === undefined &&
    tech.state === undefined
  );
}

/** Ilusão de dano: genjutsu com dano base (rola o acerto do genjutsu e fere contra a resistência mental). */
export function isIllusion(tech: TechniqueDef): boolean {
  return tech.type === 'genjutsu' && tech.baseDamage > 0;
}

/** Barreira: ação de turno que ergue um escudo. */
export function isBarrier(tech: { barrier?: number }): boolean {
  return tech.barrier !== undefined;
}

/** Técnicas de ação do skill set (taijutsu, ninjutsu e genjutsu, inclusive barreiras), na ordem das categorias. Médico fica de fora. */
export function attackTechniques(player: PlayerState, data: GameData): TechniqueDef[] {
  return knownTechniques(player, data).filter((t) => techniqueSlot(t) !== 'medical');
}

/** Ficha comum aos dois lados para golpes, disputas e barreiras. */
interface CombatTech {
  id: string;
  type: AttackType;
  element: Element | null;
  /** Dano por golpe (já com upgrades e ferramenta ninja). */
  baseDamage: number;
  hits: number;
  chakraCost: number;
  accuracy?: number;
  critBonus?: number;
  penetration?: number;
  onHit?: { effect: HitEffect; chance: number };
  blade?: BladeKind;
  clashBonus?: number;
  fixedDamage?: number;
  /** Kekkei genkai: no encontro de elementos conta como o pai mais vantajoso. */
  parents?: Element[];
  shieldMult?: number;
  ignoreShield?: boolean;
}

function playerCombatTech(s: BattleState, techniqueId: string, data: GameData): CombatTech {
  const t = playerTechnique(s.player, techniqueId, data);
  const parents = t.kekkeiGenkai ? data.kekkeiGenkai.find((k) => k.id === t.kekkeiGenkai)?.parents : undefined;
  return { ...t, hits: t.hits ?? 1, ...(parents ? { parents } : {}) };
}

/** Multiplicador do encontro de elementos; a kekkei genkai usa o pai mais vantajoso. */
function techElementMult(atk: CombatTech, defense: Element | null, data: GameData, solid = false): number {
  const cfg = data.balance.elements;
  if (!atk.parents) return elementMultiplier(atk.element, defense, data.beats, cfg, solid);
  return Math.max(...atk.parents.map((e) => elementMultiplier(e, defense, data.beats, cfg, solid)));
}

/** Elemento de uma técnica do vilão: o dele, salvo indicação; taijutsu é neutro. */
function villainTechElement(def: VillainDef, tech: VillainTechnique): Element | null {
  if (tech.type === 'taijutsu') return null;
  return tech.element === undefined ? def.element : tech.element;
}

/** Espelhos (Haku): as ações extras viram golpes do mesmo ataque (um acerto, uma reação, um crítico). */
function villainCombatTech(s: BattleState, tech: VillainTechnique, data: GameData): CombatTech {
  const passive = s.villain.def.passive;
  const mirrors = passive?.kind === 'mirrors' && tech.barrier === undefined ? passive.actions : 1;
  return {
    id: tech.id,
    type: tech.type,
    element: villainTechElement(s.villain.def, tech),
    // Natureza de Kekkei Genkai do vilão (Gelo, Areia): nas técnicas do elemento dele, vale o pai mais vantajoso.
    ...(s.villain.def.kekkeiGenkai && tech.type !== 'taijutsu' && tech.element === undefined
      ? { parents: natureParents(s.villain.def.kekkeiGenkai, data.kekkeiGenkai) }
      : {}),
    baseDamage: tech.baseDamage,
    hits: (tech.hits ?? 1) * mirrors,
    chakraCost: tech.chakraCost,
    ...(tech.accuracy !== undefined ? { accuracy: tech.accuracy } : {}),
    ...(tech.blade ? { blade: tech.blade } : {}),
  };
}

function villainTech(s: BattleState, id: string): VillainTechnique {
  const tech = s.villain.def.techniques.find((t) => t.id === id);
  if (!tech) throw new Error(`Técnica do vilão desconhecida: ${id}`);
  return tech;
}

/** Ficha de quem ataca, a partir do ataque anunciado. */
function incomingTech(s: BattleState, incoming: IncomingAttack, data: GameData): CombatTech {
  return incoming.attacker === 'player'
    ? playerCombatTech(s, incoming.techniqueId, data)
    : villainCombatTech(s, villainTech(s, incoming.techniqueId), data);
}

// ---------------------------------------------------------------------------
// Dōjutsu, portões, expansão e clones

/** Estágio do Sharingan pelo nível (1, 2 ou 3 tomoe). 0 = não tem Sharingan. */
export function sharinganStage(player: PlayerState, data: GameData): number {
  if (player.dojutsu !== 'sharingan') return 0;
  let stage = 0;
  data.balance.dojutsu.sharingan.stages.forEach((st, i) => {
    if (player.level >= st.minLevel) stage = i + 1;
  });
  return stage;
}

/** Bônus do Sharingan ativo (null se não estiver ativo). */
function activeSharingan(s: BattleState, data: GameData) {
  if (!s.playerFx.dojutsuActive || s.player.dojutsu !== 'sharingan') return null;
  const stage = sharinganStage(s.player, data);
  return stage > 0 ? data.balance.dojutsu.sharingan.stages[stage - 1]! : null;
}

export function sharinganActive(s: BattleState): boolean {
  return s.playerFx.dojutsuActive && s.player.dojutsu === 'sharingan';
}

function byakuganActive(s: BattleState): boolean {
  return s.playerFx.dojutsuActive && s.player.dojutsu === 'byakugan';
}

/** Custo para ativar o dōjutsu do jogador (null = não tem). */
export function dojutsuActivationCost(player: PlayerState, data: GameData): number | null {
  return player.dojutsu ? data.balance.dojutsu[player.dojutsu].activationCost : null;
}

/** Portão que o jogador abriria agora (o maior liberado pelo taijutsu). null = não tem portões. */
export function gatesToOpen(player: PlayerState, data: GameData) {
  const stage = gatesStage(player, data);
  return stage > 0 ? { stage, ...data.balance.gates.stages[stage - 1]! } : null;
}

/** Portão que forçar tentaria abrir: um além do liberado (null = não há). */
export function forcedGate(player: PlayerState, data: GameData) {
  const stage = gatesStage(player, data);
  const next = data.balance.gates.stages[stage];
  return stage > 0 && next ? { stage: stage + 1, ...next } : null;
}

/** Chance de forçar: 50% + 3% por ponto de taijutsu acima do mínimo do portão forçado (+10% no despertar). */
export function forceGatesChance(player: PlayerState, data: GameData): number {
  const next = forcedGate(player, data);
  if (!next) return 0;
  const cfg = data.balance.gates.force;
  const aw = data.balance.awakening.taijutsuProdigy.force;
  const bonus = awakened(player, aw.level) ? aw.chanceBonus : 0;
  return clamp(cfg.base + cfg.perPoint * (player.offense.taijutsu - next.minTaijutsu) + bonus, cfg.min, cfg.max);
}

/** HP que abrir os portões custaria (nunca abaixo de 1). */
export function gatesHpCost(player: PlayerState, hpCostPct: number): number {
  return Math.max(0, Math.min(Math.floor(player.maxHp * hpCostPct), player.hp - 1));
}

/** Ativas de linhagem que são escolhas grátis da rodada (não gastam o turno). */
export type FreeActive =
  | 'clones'
  | 'dojutsu'
  | 'gates'
  | 'expansion'
  | 'effort'
  | 'beast'
  | 'plague'
  | 'drunkenFist'
  | 'transmission'
  | 'copy'
  | 'seal'
  | 'pills';

/** Chakra que a ativa grátis custa (null = o jogador não a tem ou não pode usá-la agora). */
export function freeActiveCost(s: BattleState, kind: FreeActive, data: GameData): number | null {
  const p = s.player;
  const fx = s.playerFx;
  switch (kind) {
    case 'clones':
      return p.shadowClonesLevel > 0 && !fx.clonesArmed ? data.balance.shadowClones.chakraCost : null;
    case 'dojutsu':
      return fx.dojutsuActive ? null : dojutsuActivationCost(p, data);
    case 'gates':
      return fx.gatesUsed >= gatesUses(p, data) ? null : (gatesToOpen(p, data)?.chakraCost ?? null);
    case 'expansion':
      return p.active === 'expansion' && fx.expansionTurns === 0 ? data.balance.expansion.chakraCost : null;
    case 'effort':
      return p.active === 'effort' && fx.effortTurns === 0 && fx.effortUsed < activeUses(p, 'effort', data) ? data.balance.effort.chakraCost : null;
    case 'beast':
      return p.active === 'beast' && fx.beastTurns === 0 && fx.beastUsed < activeUses(p, 'beast', data) ? beastConfig(p, data).chakraCost : null;
    case 'copy':
      return copyTarget(s, data) ? data.balance.copy.chakraCost : null;
    case 'seal':
      return p.active === 'seal' && sealTarget(s) && fx.sealUsed < activeUses(p, 'seal', data) ? data.balance.seal.chakraCost : null;
    case 'pills':
      return p.active === 'expansion' && awakened(p, data.balance.pills.minLevel) && fx.pillsUsed < data.balance.pills.usesPerFight && fx.pillTurns === 0 && fx.exhaustedTurns === 0 ? 0 : null;
    case 'plague':
      return p.active === 'plague' && fx.plagueTurns === 0 && fx.plagueUsed < activeUses(p, 'plague', data) ? data.balance.plague.chakraCost : null;
    case 'drunkenFist': {
      const cfg = data.balance.drunkenFist;
      return p.active === 'gates' && awakened(p, cfg.level) && fx.drunkenTurns === 0 && fx.drunkenUsed < cfg.uses ? 0 : null;
    }
    case 'transmission':
      return p.active === 'transmission' && s.villain.charging !== null && fx.transmissionUsed < activeUses(p, 'transmission', data)
        ? data.balance.transmission.chakraCost
        : null;
  }
}

/** Usos por luta das ativas com limite (Esforço, Fera, Praga, Transmissão mental, Selamento). */
export function activeUses(player: PlayerState, kind: 'effort' | 'beast' | 'plague' | 'transmission' | 'seal', data: GameData): number {
  if (player.active !== kind) return 0;
  if (kind === 'seal') {
    const aw = data.balance.awakening.uzumaki.seal;
    return data.balance.seal.uses + (awakened(player, aw.level) ? aw.extraUses : 0);
  }
  const cfg = data.balance[kind];
  return cfg.uses + cfg.extraUseLevels.filter((lv) => player.level >= lv).length;
}

/** Leitura mental (Yamanaka): acerto a menos dos ataques do vilão (−10; −15 no despertar do nível 4). */
export function mindReadingPenalty(player: PlayerState, data: GameData): number {
  if (player.passive !== 'mindReading') return 0;
  const aw = data.balance.awakening.yamanaka.mindReading;
  return awakened(player, aw.level) ? aw.villainHitPenalty : data.balance.passives.mindReading.villainHitPenalty;
}

/** Teto de insetos no vilão pelo nível do Enxame que o Aburame conhece (I/II/III); o dobro durante a Praga. */
export function maxInsects(s: BattleState, data: GameData): number {
  const cfg = data.balance.passives.hive;
  const swarm = knownLine(s.player, 'swarm', data);
  const level = Math.min(swarm?.lineLevel ?? 1, cfg.maxInsectsByLevel.length);
  const max = cfg.maxInsectsByLevel[level - 1]!;
  return s.playerFx.plagueTurns > 0 ? max * data.balance.plague.mult : max;
}

/**
 * Insetos que um golpe do Enxame prende: `insectsPerHit` (+1 a cada `ninjutsuStep` de ninjutsu base a partir de
 * `ninjutsuFrom`), ×2 no crítico e ×2 na Praga.
 */
export function insectsPerHit(s: BattleState, crit: boolean, data: GameData): number {
  const cfg = data.balance.passives.hive;
  const extra = Math.max(0, Math.floor((s.player.offense.ninjutsu - cfg.ninjutsuFrom) / cfg.ninjutsuStep) + 1);
  const base = cfg.insectsPerHit + extra;
  return base * (crit ? cfg.critMult : 1) * (s.playerFx.plagueTurns > 0 ? data.balance.plague.mult : 1);
}

/** Prende insetos no vilão: acima do teto (sobra da Praga) não entra mais, mas também não cai. */
function addInsects(s: BattleState, n: number, data: GameData): void {
  const v = s.villain;
  const cap = maxInsects(s, data);
  if (v.insects < cap) v.insects = Math.min(cap, v.insects + n);
  s.playerFx.swarmHit = true;
}

/** Peso do Akimichi: HP máximo (+10% no despertar do nível 4), ×1,5 na Expansão. Não muda o HP. */
export function playerWeight(s: BattleState, data: GameData): number {
  const p = s.player;
  const aw = data.balance.awakening.akimichi.heavyBody;
  let weight = p.maxHp * (awakened(p, aw.level) ? aw.weightMult : 1);
  if (expansionActive(s)) weight *= data.balance.expansion.weightMult;
  return weight;
}

/** Corpo pesado: multiplicador do taijutsu pela razão de peso contra o vilão (1 = sem bônus; nunca debuff). */
export function heavyBodyMult(s: BattleState, data: GameData): number {
  if (s.player.passive !== 'heavyBody') return 1;
  const cfg = data.balance.passives.heavyBody;
  const ratio = playerWeight(s, data) / s.villain.def.hp;
  const steps = expansionActive(s) ? [...cfg.table, ...cfg.expansionTable] : cfg.table;
  return steps.reduce((best, step) => (ratio >= step.ratio ? Math.max(best, step.mult) : best), 1);
}

/** Despertar (origens.md#despertar): a linhagem já chegou ao nível do despertar. */
export function awakened(player: PlayerState, level: number): boolean {
  return player.level >= level;
}

/** Esforço do comum: +3 por 3 rodadas; no despertar do nível 7, +5 por 4. */
function effortConfig(player: PlayerState, data: GameData): { offenseBonus: number; turns: number } {
  const aw = data.balance.awakening.common.effort;
  return awakened(player, aw.level) ? aw : data.balance.effort;
}

/** Fera de quatro patas: no despertar do nível 7, mais barata e mais longa. */
function beastConfig(player: PlayerState, data: GameData): { chakraCost: number; turns: number } {
  const aw = data.balance.awakening.inuzuka.beast;
  return awakened(player, aw.level) ? aw : data.balance.beast;
}

/** Usos dos portões por luta: 1; 2 no despertar do nível 7 do prodígio. */
export function gatesUses(player: PlayerState, data: GameData): number {
  const aw = data.balance.awakening.taijutsuProdigy.gates;
  return awakened(player, aw.level) ? aw.usesPerFight : data.balance.gates.usesPerFight;
}

/** Id da ficha copiável de uma técnica de vilão. */
export function copyTechniqueId(villainId: string, techniqueId: string): string {
  return `copy:${villainId}.${techniqueId}`;
}

/** Técnica que a Cópia no turno copiaria agora (null = sem Sharingan, nada para copiar ou já copiada). */
export function copyTarget(s: BattleState, data?: GameData): string | null {
  if (!sharinganActive(s) || !s.villain.lastTechnique) return null;
  const id = copyTechniqueId(s.villain.def.id, s.villain.lastTechnique);
  if (data && !data.techniquesById[id]) return null;
  return id === s.playerFx.copied ? null : id;
}

/** Chance da Cópia: a do estágio do Sharingan (50%, 65%, 80%). */
export function copyChance(s: BattleState, data: GameData): number {
  return activeSharingan(s, data)?.copyChance ?? 0;
}

/** Técnica que o Selamento selaria agora: o golpe carregado ou a próxima técnica sorteada. */
export function sealTarget(s: BattleState): string | null {
  const v = s.villain;
  if (v.sealed) return null;
  if (v.charging) return v.charging;
  return v.intent?.kind === 'technique' ? v.intent.id : null;
}

export const FREE_ACTIVES: FreeActive[] = [
  'dojutsu',
  'gates',
  'expansion',
  'pills',
  'effort',
  'beast',
  'plague',
  'drunkenFist',
  'transmission',
  'copy',
  'seal',
  'clones',
];

/** Chakra das ativas grátis já escolhidas em `ex`. */
function chosenActivesCost(s: BattleState, ex: RoundExtras, data: GameData): number {
  return FREE_ACTIVES.reduce((sum, k) => sum + (ex[k] ? (freeActiveCost(s, k, data) ?? 0) : 0), 0);
}

/**
 * A ativa grátis pode ser usada junto com esta ação: há chakra para ela, para a ação e para as
 * outras ativas já escolhidas em `chosen`.
 */
export function canFreeActive(s: BattleState, kind: FreeActive, action: PlayerAction, data: GameData, chosen: RoundExtras = {}): boolean {
  const cost = freeActiveCost(s, kind, data);
  if (cost === null) return false;
  const others = chosenActivesCost(s, { ...chosen, [kind]: false }, data);
  return s.player.chakra >= cost + others + actionCost(s, action, data);
}

/**
 * Estado como fica depois das escolhas grátis da rodada, para a interface mostrar ações e números
 * atualizados antes de confirmar (ex.: Tsukuyomi no turno em que o Sharingan acende). Aplica só o que
 * é certo: ativações e seus custos. O que gira roleta (cópia, transmissão, pílula, forçar portões) só
 * paga o chakra. Pura.
 */
export function previewExtras(s: BattleState, ex: RoundExtras, data: GameData): BattleState {
  const v = structuredClone(s);
  const costs = FREE_ACTIVES.map((k) => [k, ex[k] ? freeActiveCost(s, k, data) : null] as const);
  if (ex.focus && canFocus(s)) v.playerFx.focusArmed = true;
  if (ex.genius && canGenius(s, data)) v.playerFx.geniusArmed = true;
  for (const [k, cost] of costs) {
    if (cost === null) continue;
    if (k === 'dojutsu') activateDojutsu(v, data);
    else if (k === 'gates') openGates(v, false, () => 0, data);
    else if (k === 'expansion') activateExpansion(v, data);
    else if (k === 'effort') activateEffort(v, data);
    else if (k === 'beast') activateBeast(v, data);
    else if (k === 'drunkenFist') activateDrunkenFist(v, data);
    else {
      payChakra(v.player, cost);
      if (k === 'clones') v.playerFx.clonesArmed = true;
    }
  }
  // A cópia depende do Sharingan, que pode acender nesta mesma rodada.
  if (ex.copy && freeActiveCost(s, 'copy', data) === null) {
    const cost = freeActiveCost(v, 'copy', data);
    if (cost !== null) payChakra(v.player, cost);
  }
  return v;
}

/** Só o dōjutsu escolhido aplicado: é o que a cópia e as técnicas de dōjutsu exigem. */
function withDojutsu(s: BattleState, ex: RoundExtras, data: GameData): BattleState {
  return ex.dojutsu && freeActiveCost(s, 'dojutsu', data) !== null ? previewExtras(s, { dojutsu: true }, data) : s;
}

/** Clones que os Clones das Sombras criam: 2 no nível 1, +1 por nível. 0 = não sabe. */
export function shadowClonesCount(player: PlayerState, data: GameData): number {
  return player.shadowClonesLevel > 0 ? data.balance.shadowClones.baseClones + player.shadowClonesLevel - 1 : 0;
}

/** Os Clones das Sombras podem ser armados junto com esta ação (chakra para os dois). */
export function canClones(s: BattleState, action: PlayerAction, data: GameData, chosen: RoundExtras = {}): boolean {
  return canFreeActive(s, 'clones', action, data, chosen);
}

/** Chakra que a ação gasta. */
export function actionCost(s: BattleState, action: PlayerAction, data: GameData): number {
  const p = s.player;
  const techId = actionTechniqueId(action);
  if (techId) return techniqueCost(s, data.techniquesById[techId]!, data);
  if (action === 'medical') return playerMedical(p, data)?.chakraCost ?? 0;
  return 0;
}

// ---------------------------------------------------------------------------
// Atributos efetivos na luta

/** Manto do jinchuuriki ativo no jogador (multiplica taijutsu/ninjutsu/genjutsu, speed e as resistências). */
function playerCloak(s: BattleState, data: GameData): CloakDef | null {
  return s.player.jinchuuriki && s.playerFx.cloakTurns > 0 ? data.balance.jinchuuriki.cloak : null;
}

/** Armadura de Raio ativa (vale a partir da rodada seguinte à ativação). */
export function armorActive(s: BattleState): boolean {
  return s.playerFx.armorTurns > 0 && s.playerFx.armorRound !== s.round;
}

/** Ataque efetivo na luta (Sharingan, manto, Armadura de Raio). Tipos proibidos continuam zerados. */
export function effectiveOffense(s: BattleState, type: AttackType, data: GameData): number {
  const base = s.player.offense[type];
  if (s.player.forbiddenAttackTypes.includes(type)) return base;
  const effort = s.playerFx.effortTurns > 0 ? effortConfig(s.player, data).offenseBonus : 0;
  let value = (base + effort + (activeSharingan(s, data)?.statBonus ?? 0)) * (playerCloak(s, data)?.statMult ?? 1);
  if (type !== 'genjutsu' && armorActive(s)) value *= data.balance.states.lightningArmor.offenseMult;
  return Math.floor(value);
}

export function effectiveSpeed(s: BattleState, data: GameData): number {
  let value = s.player.speed + (activeSharingan(s, data)?.speed ?? 0);
  if (expansionActive(s) && !awakened(s.player, data.balance.awakening.akimichi.expansion.level)) value -= data.balance.expansion.speedPenalty;
  if (s.playerFx.beastTurns > 0) value += data.balance.beast.speedBonus;
  const pill = activePill(s, data);
  if (pill) value += pill.speed;
  if (s.playerFx.exhaustedTurns > 0) value -= data.balance.pills.exhausted.speedPenalty;
  if (armorActive(s)) value += data.balance.states.lightningArmor.speed;
  if (s.playerFx.frozen > 0) value -= data.balance.kekkeiGenkai.freeze.speed;
  return Math.max(1, Math.floor(value * (playerCloak(s, data)?.statMult ?? 1)));
}

/** Speed do vilão (o Gelo congela e reduz). */
function villainSpeedOf(s: BattleState, data: GameData): number {
  return Math.max(1, s.villain.def.speed - (s.villain.fx.frozen > 0 ? data.balance.kekkeiGenkai.freeze.speed : 0));
}

function expansionActive(s: BattleState): boolean {
  return s.playerFx.expansionTurns > 0;
}

/** Pílula do clã ativa (Akimichi). */
function activePill(s: BattleState, data: GameData) {
  const fx = s.playerFx;
  return fx.pillTurns > 0 && fx.pill ? (data.balance.pills.options.find((o) => o.id === fx.pill) ?? null) : null;
}

/** Pavor: o lado apavorado tem as resistências multiplicadas por `fear.resistanceMult`. */
function fearResistanceMult(fx: StatusFx, data: GameData): number {
  return fx.feared ? data.balance.status.fear.resistanceMult : 1;
}

/**
 * Resistência total do jogador (manto ×1,25; Armadura de Raio ×1,3 na física; pavor). `ignoreArmor`: o
 * vento ignora o bônus da armadura.
 */
export function playerResistance(s: BattleState, kind: ResistanceKind, data: GameData, ignoreArmor = false): number {
  let value = s.player.resistance[kind] * (playerCloak(s, data)?.resistanceMult ?? 1) * fearResistanceMult(s.playerFx, data);
  if (kind === 'physical' && armorActive(s) && !ignoreArmor) value *= data.balance.states.lightningArmor.resistanceMult;
  if (kind === 'physical') value += activePill(s, data)?.physical ?? 0;
  return value;
}

/** Manto do vilão (jinchuuriki ou marca da maldição). */
function villainCloak(s: BattleState) {
  const passive = s.villain.def.passive;
  return passive?.kind === 'cloak' ? passive : null;
}

/** Manto do vilão valendo agora: ativo ou forma de monstro (permanente). */
function villainCloakActive(s: BattleState): boolean {
  return s.villain.fx.cloakTurns > 0 || s.villain.monster;
}

/** Resistência total do vilão: multiplicador da passiva, manto ativo e pavor. */
export function villainResistance(s: BattleState, kind: ResistanceKind, data: GameData): number {
  const cloak = villainCloak(s);
  const base = s.villain.def.resistance[kind] * fearResistanceMult(s.villain.fx, data);
  if (!cloak) return base;
  const active = villainCloakActive(s) ? cloak.cloak.resistanceMult : 1;
  return base * (cloak.resistanceMult?.[kind] ?? 1) * active;
}

/** Ataque do vilão no tipo. O manto e as outras passivas multiplicam o dano (`villainDamageMult`). */
function villainOffense(s: BattleState, type: AttackType): number {
  return s.villain.def.offense[type];
}

/** Multiplicador de dano do vilão: evento, manto ativo, espelhos, último suspiro e pavor. */
function villainDamageMult(s: BattleState, data: GameData): number {
  const v = s.villain;
  const passive = v.def.passive;
  let mult = s.options.villainDamageMult;
  if (passive?.kind === 'cloak' && villainCloakActive(s)) mult *= passive.cloak.statMult;
  if (passive?.kind === 'mirrors') mult *= passive.damageMult;
  if (passive?.kind === 'mist' && passive.lastStand && v.lastStand) mult *= passive.lastStand.damageMult;
  if (v.fx.feared) mult *= data.balance.status.fear.damageMult;
  return mult;
}

/** Estado elemental ativo no lutador (Armadura de Raio, Armadura de Areia). */
export function elementalStateOf(s: BattleState, side: Side, data: GameData): Element | null {
  if (side === 'player') return armorActive(s) ? data.balance.states.lightningArmor.element : null;
  return s.villain.def.elementalState ?? null;
}

/** O alvo é imune a genjutsu (demônio interno do jinchuuriki). */
export function genjutsuImmune(s: BattleState, target: Side, data: GameData): boolean {
  if (target === 'player') return s.player.jinchuuriki && data.balance.jinchuuriki.genjutsuImmune;
  return villainCloak(s)?.genjutsuImmune ?? false;
}

/** Perde a vez agora (aprisionado, dormindo ou paralisado): recebe o golpe com dano extra. */
export function isControlled(fx: StatusFx): boolean {
  return fx.debilitated !== null || fx.asleep !== null || fx.paralyzed > 0 || fx.possessed !== null;
}

/** Multiplicador da chance de um controle contra o alvo: 1 − tenacidade. */
export function controlChanceMult(fx: StatusFx): number {
  return 1 - fx.tenacity;
}

/** Efeito mental que tira a vez (sofre a tenacidade). */
export function isControlEffect(effect: MentalEffect): boolean {
  return effect === 'prison' || effect === 'sleep' || effect === 'possession';
}

function stunPenalty(fx: StatusFx, data: GameData): number {
  return (fx.stunned > 0 ? data.balance.status.stun.hitPenalty : 0) + (fx.frozen > 0 ? data.balance.kekkeiGenkai.freeze.hitPenalty : 0);
}

/** O lutador pode reagir: não está aprisionado, dormindo, paralisado nem acovardado. */
export function canReact(s: BattleState, side: Side): boolean {
  const fx = fxOf(s, side);
  if (side === 'villain' && s.villain.cowering) return false;
  return !isControlled(fx);
}

/**
 * Fração da resistência usada. Passiva: 40%. Resistir: 70%; 100% em postura defensiva e, contra
 * taijutsu, com o Corpo de ferro (prodígio do taijutsu).
 */
export function guardFraction(
  s: BattleState,
  side: Side,
  guard: Guard,
  _kind: ResistanceKind,
  data: GameData,
  _attackType?: AttackType,
): number {
  const cfg = data.balance.resistance;
  if (guard === 'passive') return cfg.passive;
  if (side === 'player') {
    if (s.playerFx.stance) return cfg.stance;
  }
  return cfg.resist;
}

/** Guarda padrão de quem é atacado sem escolher reação: Resistir se pode reagir, senão passiva. */
function defaultGuard(s: BattleState, side: Side): Guard {
  return canReact(s, side) ? 'resist' : 'passive';
}

// ---------------------------------------------------------------------------
// Efeitos mentais (genjutsu e Imitação de Sombra)

/**
 * Força de um efeito mental que acerta: força base da técnica + a vantagem do poder do atacante sobre a
 * resistência usada pelo alvo, a cada `pointsPerStrength` (sem arredondar). O Sono soma `sleepStrengthBonus`.
 */
export function mentalStrength(power: number, targetResistance: number, baseStrength: number, effect: MentalEffect, data: GameData): number {
  const sleep = effect === 'sleep' ? data.balance.status.sleepStrengthBonus : 0;
  return baseStrength + Math.max(0, power - targetResistance) / data.balance.mentalHold.pointsPerStrength + sleep;
}

/**
 * Chance de se livrar depois do `served`-ésimo turno cumprido (1, 2, 3...): a inicial cai com a força e
 * cresce com o quadrado dos turnos, mais devagar quanto mais forte. Sempre chega a 100%.
 */
export function mentalEscapeChance(strength: number, served: number, data: GameData): number {
  const cfg = data.balance.mentalHold;
  const initial = clamp(cfg.escapeBase - cfg.escapePerStrength * (strength - 1), cfg.escapeMin, 1);
  return Math.min(1, initial + (cfg.escapeGrowth / Math.max(1, strength)) * (served - 1) ** 2);
}

/** Duração média (em turnos) de um efeito mental com essa força. */
export function expectedMentalTurns(strength: number, data: GameData): number {
  let stays = 1;
  let total = 0;
  for (let served = 1; stays > 1e-9; served++) {
    total += stays;
    stays *= 1 - mentalEscapeChance(strength, served, data);
  }
  return total;
}

/** Status que a técnica mental usa (genjutsu, ou ninjutsu na Imitação de Sombra). */
function mentalStat(tech: TechniqueDef): AttackType {
  return tech.mentalStat ?? 'genjutsu';
}

/** Resistência que o vilão opõe ao efeito mental: mental contra genjutsu, física contra a Imitação de Sombra. */
function villainMentalDefense(s: BattleState, tech: TechniqueDef, data: GameData): number {
  const kind: ResistanceKind = mentalStat(tech) === 'genjutsu' ? 'mental' : 'physical';
  return villainResistance(s, kind, data) * guardFraction(s, 'villain', defaultGuard(s, 'villain'), kind, data);
}

/**
 * Resistência mental usada pelo jogador contra ilusões: total × fração (Resistir, postura ou passiva)
 * + Olhos treinados (Uchiha).
 */
export function playerMentalDefense(s: BattleState, data: GameData): number {
  const bonus = s.player.passive === 'genjutsuResistance' ? data.balance.passives.genjutsuResistance.bonus : 0;
  const fraction = guardFraction(s, 'player', defaultGuard(s, 'player'), 'mental', data);
  return playerResistance(s, 'mental', data) * fraction + bonus;
}

/** Poder mental do jogador: status efetivo + poder da técnica (com upgrades) + Sharingan (no genjutsu). */
export function playerGenjutsuPower(s: BattleState, techniqueId: string, data: GameData): number {
  const tech = playerTechnique(s.player, techniqueId, data);
  const stat = mentalStat(tech);
  const sharingan = stat === 'genjutsu' ? (activeSharingan(s, data)?.genjutsuPower ?? 0) : 0;
  return effectiveOffense(s, stat, data) + (tech.mentalPower ?? 0) + sharingan;
}

/** Força do efeito mental do jogador no vilão, se acertar. */
export function playerMentalStrength(s: BattleState, techniqueId: string, data: GameData): number {
  const tech = playerTechnique(s.player, techniqueId, data);
  const power = playerGenjutsuPower(s, techniqueId, data);
  // Despertar do nível 4 do Nara: Imitação de Sombra com +1 de força.
  const aw = data.balance.awakening.nara.shadow;
  const bonus = techniqueId === 'shadowImitation' && awakened(s.player, aw.level) ? aw.strengthBonus : 0;
  return mentalStrength(power, villainMentalDefense(s, tech, data), (tech.mentalStrength ?? 1) + bonus, tech.mental ?? 'prison', data);
}

/** Chance de o efeito mental do jogador pegar (0 contra alvo imune a genjutsu). */
export function playerGenjutsuHitChance(s: BattleState, data: GameData, techniqueId?: string): number {
  const tech = techniqueId ? data.techniquesById[techniqueId] : undefined;
  // Imitação de Sombra: é ninjutsu, rola a precisão da técnica e funciona em jinchuuriki.
  // Controles (perder a vez) sofrem a tenacidade do alvo.
  const tenacity = tech?.mental && isControlEffect(tech.mental) ? controlChanceMult(s.villain.fx) : 1;
  if (tech && tech.type !== 'genjutsu') {
    return hitChance(tech.accuracy, -stunPenalty(s.playerFx, data), data.balance.hit) * tenacity;
  }
  if (genjutsuImmune(s, 'villain', data)) return 0;
  const cfg = data.balance.genjutsuHit;
  const bonus = activeSharingan(s, data)?.genjutsuHit ?? 0;
  const defense = villainResistance(s, 'mental', data) * guardFraction(s, 'villain', defaultGuard(s, 'villain'), 'mental', data);
  const base = genjutsuHitChance(effectiveOffense(s, 'genjutsu', data), defense, cfg);
  return clamp(base + bonus - stunPenalty(s.playerFx, data), 0, 1) * tenacity;
}

// ---------------------------------------------------------------------------
// Dano

/** Penetração do golpe do jogador: técnica e Punho preciso (taijutsu), com teto. */
function playerPenetration(s: BattleState, tech: CombatTech, data: GameData): number {
  let pen = tech.penetration ?? 0;
  if (tech.type === 'taijutsu' && s.player.passive === 'preciseFist') pen += data.balance.passives.preciseFist.penetration;
  return Math.min(pen, data.balance.penetration.max);
}

/** Penetração do golpe do vilão (Kabuto na passiva cruel). */
function villainPenetration(s: BattleState, data: GameData): number {
  const passive = s.villain.def.passive;
  return Math.min(passive?.kind === 'scalpel' ? (passive.resistancePierce ?? 0) : 0, data.balance.penetration.max);
}

/** Multiplicadores de dano do jogador: portões, Byakugan, expansão, corpo pesado e pavor. */
function playerDamageMult(s: BattleState, type: AttackType, data: GameData): number {
  const fx = s.playerFx;
  let mult = 1;
  if (type === 'taijutsu') {
    if (fx.gatesTurns > 0 && fx.gatesStage > 0) {
      mult *= data.balance.gates.stages[fx.gatesStage - 1]!.taijutsuMult;
    }
    if (byakuganActive(s)) mult *= data.balance.dojutsu.byakugan.taijutsuMult;
    mult *= heavyBodyMult(s, data);
    const pill = activePill(s, data);
    if (pill) mult *= pill.taijutsuMult;
    if (fx.exhaustedTurns > 0) mult *= data.balance.pills.exhausted.taijutsuMult;
  }
  if (fx.feared) mult *= data.balance.status.fear.damageMult;
  return mult;
}

const other = (side: Side): Side => (side === 'player' ? 'villain' : 'player');

/**
 * Dano de um golpe de `attacker` (fórmula única): base + ataque − resistência física usada pelo alvo,
 * × elemento (contra o estado elemental do alvo) × crítico × multiplicadores do lado e `extraMult`.
 */
function strikeDamage(
  s: BattleState,
  attacker: Side,
  tech: CombatTech,
  guard: Guard,
  critMult: number,
  extraMult: number,
  data: GameData,
): { damage: number; elementMult: number } {
  const defender = other(attacker);
  // Dano fixo (Enxame): ignora status, resistência, crítico e multiplicadores.
  if (tech.fixedDamage !== undefined) return { damage: tech.fixedDamage, elementMult: 1 };
  const state = elementalStateOf(s, defender, data);
  const elementMult = techElementMult(tech, state, data, true);
  // Vento contra a Armadura de Raio: ignora o bônus de resistência dela.
  const ignoreArmor = defender === 'player' && tech.element === 'wind';
  const resistance = defender === 'player' ? playerResistance(s, 'physical', data, ignoreArmor) : villainResistance(s, 'physical', data);
  const offense = attacker === 'player' ? effectiveOffense(s, tech.type, data) : villainOffense(s, tech.type);
  const sideMult = attacker === 'player' ? playerDamageMult(s, tech.type, data) : villainDamageMult(s, data);
  // Alvo que perdeu a vez (aprisionado, dormindo, paralisado) recebe mais dano.
  const vulnerable = isControlled(fxOf(s, defender)) ? data.balance.control.vulnerableDamageMult : 1;
  return {
    damage: computeDamage({
      baseDamage: tech.baseDamage,
      offense,
      resistance,
      fraction: guardFraction(s, defender, guard, 'physical', data, tech.type),
      penetration: attacker === 'player' ? playerPenetration(s, tech, data) : villainPenetration(s, data),
      elementMult,
      critMult,
      extraMult: sideMult * extraMult * vulnerable,
    }),
    elementMult,
  };
}

// ---------------------------------------------------------------------------
// Prévia de ataque (UI e jogador automático usam a mesma conta do combate)

export interface AttackPreview {
  hitChance: number;
  critChance: number;
  elementMult: number;
  /** Dano de um golpe normal contra o vilão resistindo (sem crítico nem passivas aleatórias). */
  damage: number;
  hits: number;
}

/** Chance de acerto do jogador: precisão − atordoamento; névoa aumenta o erro; Byakugan: taijutsu não erra. */
function playerHitChance(s: BattleState, tech: CombatTech, data: GameData): number {
  if (tech.type === 'taijutsu' && byakuganActive(s)) return 1;
  const drunk = s.playerFx.drunkenTurns > 0 && tech.type === 'taijutsu' ? data.balance.drunkenFist.hitPenalty : 0;
  let hit = hitChance(tech.accuracy, -stunPenalty(s.playerFx, data) - drunk, data.balance.hit);
  const passive = s.villain.def.passive;
  // O Byakugan enxerga através da névoa.
  if (passive?.kind === 'mist' && s.villain.mistTurns > 0 && !byakuganActive(s)) hit = 1 - (1 - hit) * passive.evasionMult;
  return clamp(hit, data.balance.hit.min, data.balance.hit.max);
}

/** Chance de crítico do jogador: bônus dele e da técnica + foco armado; 0 contra quem não sofre crítico. */
function techCritChance(s: BattleState, tech: CombatTech, hit: number, data: GameData): number {
  const passive = s.villain.def.passive;
  if (passive?.kind === 'insane' && passive.critImmune) return 0;
  const focus = s.playerFx.focusArmed ? data.balance.guru.focusCritBonus : 0;
  return critChance(s.player.critBonus + (tech.critBonus ?? 0) + focus, data.balance.crit, hit);
}

export function attackPreview(s: BattleState, techniqueId: string, data: GameData): AttackPreview {
  const tech = playerCombatTech(s, techniqueId, data);
  const { damage, elementMult } = strikeDamage(s, 'player', tech, defaultGuard(s, 'villain'), 1, 1, data);
  const hit = playerHitChance(s, tech, data);
  return { hitChance: hit, critChance: techCritChance(s, tech, hit, data), elementMult, damage, hits: tech.hits };
}

/** Ninjutsu médico do jogador (null = não sabe). */
export function playerMedical(player: PlayerState, data: GameData): TechniqueDef | null {
  const tech = knownTechniques(player, data).find((t) => techniqueSlot(t) === 'medical');
  return tech ? leveledTechnique(player, tech.id, data) : null;
}

/** Chakra que a técnica custa agora: com upgrades; o Devorar custa 1 a cada 2 insetos presos no vilão. */
export function techniqueCost(s: BattleState, tech: TechniqueDef, data?: GameData): number {
  if (tech.devour) return Math.ceil(s.villain.insects / (data ? data.balance.devour.insectsPerChakra : 2));
  return data ? leveledTechnique(s.player, tech.id, data).chakraCost : tech.chakraCost;
}

/** A técnica pode ser usada agora (dōjutsu exigido ativo e chakra suficiente, com upgrades). */
export function canUseTechnique(s: BattleState, tech: TechniqueDef, data?: GameData): boolean {
  const p = s.player;
  if (p.forbiddenAttackTypes.includes(tech.type)) return false;
  if (tech.requiresDojutsu && !(s.playerFx.dojutsuActive && p.dojutsu === tech.requiresDojutsu)) return false;
  if (tech.devour && s.villain.insects === 0) return false;
  if (tech.requiresGate && !(s.playerFx.gatesTurns > 0 && s.playerFx.gatesStage >= tech.requiresGate)) return false;
  if (tech.shadowStrangle && !heldBy(s, tech.strangleHold ?? 'shadowImitation')) return false;
  const cost = techniqueCost(s, tech, data);
  return cost === 0 || p.chakra >= cost;
}

/** Chakra que Concentrar chakra recupera: 15% do chakra máximo (mínimo 1). Vale para o jogador e o vilão. */
export function restChakraFor(maxChakra: number, data: GameData): number {
  return Math.max(1, Math.floor(maxChakra * data.balance.rest.chakraPct));
}

/** Chakra que o jogador recupera com Concentrar chakra. */
export function restChakra(player: PlayerState, data: GameData): number {
  return restChakraFor(player.maxChakra, data);
}

/** O foco do guru (+25% de chance de crítico no próximo ataque) pode ser ativado nesta rodada. */
export function canFocus(s: BattleState): boolean {
  return s.player.focusUses > s.playerFx.focusUsed;
}

/** Usos do Gênio por luta: base + 1 por nível de `extraUseLevels` já alcançado. 0 = não é Nara. */
export function geniusUses(player: PlayerState, data: GameData): number {
  if (player.passive !== 'genius') return 0;
  const cfg = data.balance.passives.genius;
  return cfg.uses + cfg.extraUseLevels.filter((lv) => player.level >= lv).length;
}

/** O Gênio pode ser armado nesta rodada. */
export function canGenius(s: BattleState, data: GameData): boolean {
  return !s.playerFx.geniusArmed && s.playerFx.geniusUsed < geniusUses(s.player, data);
}

/**
 * Roleta do jogador: com o Gênio armado, gira duas vezes e fica com o melhor resultado (`rank` maior)
 * e desarma; sem ele, gira uma vez.
 */
function playerRoll<T>(s: BattleState, roll: () => T, rank: (value: T) => number): T {
  if (!s.playerFx.geniusArmed) return roll();
  s.playerFx.geniusArmed = false;
  const a = roll();
  const b = roll();
  const kept = rank(b) > rank(a) ? b : a;
  s.log.push({ type: 'genius', results: [String(a), String(b)], kept: String(kept) });
  return kept;
}

const HIT_RANK: Record<HitOutcome, number> = { miss: 0, hit: 1, crit: 2 };

/** O dōjutsu pode ser ativado junto com esta ação (chakra para os dois). */
export function canDojutsuExtra(s: BattleState, action: PlayerAction, data: GameData, chosen: RoundExtras = {}): boolean {
  return canFreeActive(s, 'dojutsu', action, data, chosen);
}

export function availableActions(state: BattleState, data: GameData): PlayerAction[] {
  const p = state.player;
  const fx = state.playerFx;
  // A ação já foi gasta numa reação: o turno passa.
  if (fx.owesAction) return ['pass'];
  const actions: PlayerAction[] = [];
  for (const tech of attackTechniques(p, data)) {
    if (tech.state && fx.armorTurns > 0) continue;
    if (isBarrier(tech) && fx.shield) continue;
    if (canUseTechnique(state, tech, data)) actions.push(techAction(tech.id));
  }
  // Técnica copiada pelo Sharingan: vale até o fim da luta.
  const copied = fx.copied ? data.techniquesById[fx.copied] : undefined;
  if (copied && canUseTechnique(state, copied, data)) actions.push(techAction(copied.id));
  const medical = playerMedical(p, data);
  if (medical && p.chakra >= medical.chakraCost && p.hp < p.maxHp) actions.push('medical');
  actions.push('rest', 'stance');
  for (const [id, n] of Object.entries(p.bag) as [ConsumableId, number][]) {
    if (n > 0) actions.push(itemAction(id));
  }
  return actions;
}

// ---------------------------------------------------------------------------
// Reações (fundamentos.md#reações)

/** Usos de Substituição por luta: 2, mais o Mestre da Substituição do jogador. */
export function substitutionUses(s: BattleState, side: Side, data: GameData): number {
  const base = data.balance.substitution.usesPerFight;
  return side === 'player' ? base + s.player.substitutionBonus : base;
}

/** Chance da Substituição: 50% + 3% por ponto de speed a favor de quem reage, entre 25% e 85%. */
export function substitutionChance(s: BattleState, side: Side, data: GameData): number {
  const cfg = data.balance.substitution;
  const playerSpeed = effectiveSpeed(s, data);
  const villainSpeed = villainSpeedOf(s, data);
  const diff = side === 'player' ? playerSpeed - villainSpeed : villainSpeed - playerSpeed;
  return clamp(cfg.baseChance + diff * cfg.perSpeed, cfg.min, cfg.max);
}

function chakraOf(s: BattleState, side: Side): number {
  return side === 'player' ? s.player.chakra : s.villain.chakra;
}

function spendChakra(s: BattleState, side: Side, amount: number): void {
  if (side === 'player') payChakra(s.player, amount);
  else s.villain.chakra = Math.max(0, s.villain.chakra - amount);
}

/** Paga chakra do jogador sem deixá-lo negativo. */
function payChakra(p: PlayerState, amount: number): void {
  p.chakra = Math.max(0, p.chakra - amount);
}

/**
 * Chakra que o jogador já comprometeu com a ação da rodada que ainda não aconteceu. Reações no turno
 * do vilão (Substituição, Cópia) não podem gastá-lo, senão a ação fica sem chakra.
 */
function reservedChakra(s: BattleState, side: Side, data: GameData): number {
  const plan = s.plan;
  if (side !== 'player' || !plan || plan.order.indexOf('player') < plan.index) return 0;
  return actionCost(s, plan.action, data);
}

/** Chakra da Substituição. */
function substitutionCost(_s: BattleState, _side: Side, data: GameData): number {
  return data.balance.substitution.chakraCost;
}

function canSubstitute(s: BattleState, side: Side, data: GameData): boolean {
  const fx = fxOf(s, side);
  if (chakraOf(s, side) < substitutionCost(s, side, data) + reservedChakra(s, side, data)) return false;
  return dogDecoy(s, side) || fx.substitutionsUsed < substitutionUses(s, side, data);
}

/** Isca (Inuzuka com a Fera ativa): a Substituição usa o cão e não gasta usos. */
export function dogDecoy(s: BattleState, side: Side): boolean {
  return side === 'player' && s.playerFx.beastTurns > 0;
}

/**
 * Reações possíveis do jogador contra o ataque. Vazia = não pode reagir (recebe com a passiva).
 * Genjutsu: só Resistir. Sem ação livre pela frente: Resistir ou Substituição (que não gasta ação).
 */
export function playerReactionOptions(s: BattleState, incoming: IncomingAttack, data: GameData): ReactionChoice[] {
  if (!canReact(s, 'player')) return [];
  const options: ReactionChoice[] = ['resist'];
  if (incoming.type === 'genjutsu') return options;
  if (canSubstitute(s, 'player', data)) options.push('substitution');
  if (s.playerFx.owesAction) return options;
  const copied = s.playerFx.copied ? data.techniquesById[s.playerFx.copied] : undefined;
  for (const tech of copied ? [...knownTechniques(s.player, data), copied] : knownTechniques(s.player, data)) {
    if (!canUseTechnique(s, tech, data)) continue;
    if (incoming.type === 'ninjutsu' && tech.type === 'ninjutsu' && dealsDamage(tech)) options.push(clashReaction(tech.id));
  }
  return options;
}

/** Ninjutsu de ataque que o vilão pode pagar agora para disputar. */
function villainClashTechs(s: BattleState, incoming: IncomingAttack): VillainTechnique[] {
  const v = s.villain;
  if (incoming.type !== 'ninjutsu') return [];
  return v.def.techniques.filter((t) => t.chakraCost <= v.chakra && t.type === 'ninjutsu' && t.baseDamage > 0 && !isBarrier(t) && !t.healPct);
}

/** Reação do vilão: sorteada pelos pesos de `reactions`, só entre as possíveis (Resistir sempre). */
function chooseVillainReaction(s: BattleState, incoming: IncomingAttack, rng: Rng, data: GameData): ReactionChoice | 'passive' {
  if (!canReact(s, 'villain')) return 'passive';
  const v = s.villain;
  const weights = v.def.reactions ?? { resist: 1 };
  if (incoming.type === 'genjutsu') return 'resist';
  // Devendo a ação, só a Substituição (que não gasta ação) continua no sorteio.
  const clash = v.fx.owesAction ? [] : villainClashTechs(s, incoming);
  const kinds: { label: string; weight: number; value: 'resist' | 'clash' | 'substitution' }[] = [
    { label: 'resist', weight: weights.resist, value: 'resist' },
  ];
  if (weights.clash && clash.length) kinds.push({ label: 'clash', weight: weights.clash, value: 'clash' });
  if (weights.substitution && canSubstitute(s, 'villain', data)) {
    kinds.push({ label: 'substitution', weight: weights.substitution, value: 'substitution' });
  }
  if (kinds.length === 1) return 'resist';
  const kind = spin(kinds, rng).slice.value;
  if (kind === 'resist' || kind === 'substitution') return kind;
  const tech = clash.length === 1 ? clash[0]! : spin(clash.map((t) => ({ label: t.id, weight: Math.max(1, t.weight), value: t })), rng).slice.value;
  return clashReaction(tech.id);
}

/** Ficha da técnica de disputa de quem defende. */
function defenderTech(s: BattleState, side: Side, techniqueId: string, data: GameData): CombatTech {
  return side === 'player' ? playerCombatTech(s, techniqueId, data) : villainCombatTech(s, villainTech(s, techniqueId), data);
}

/** Poder na disputa: dano × golpes + ninjutsu × 0,5; Rasengan +25%; golpe carregado ×2. */
function clashPower(s: BattleState, side: Side, tech: CombatTech, charged: boolean, data: GameData): number {
  const ninjutsu = side === 'player' ? effectiveOffense(s, 'ninjutsu', data) : villainOffense(s, 'ninjutsu');
  let power = tech.baseDamage * tech.hits + ninjutsu * data.balance.clash.statFactor;
  if (tech.clashBonus) power *= 1 + tech.clashBonus;
  if (charged) power *= data.balance.charged.damageMult;
  return power;
}

/** Fatias da disputa: vitória do atacante (A²), anulação (0,5 × A × D) e vitória do defensor (D²). */
export function clashOdds(attackPower: number, defensePower: number, data: GameData): [number, number, number] {
  const a = attackPower ** 2;
  const d = defensePower ** 2;
  const c = data.balance.clash.cancelWeight * attackPower * defensePower;
  const total = a + c + d;
  return total > 0 ? [a / total, c / total, d / total] : [0, 1, 0];
}

/**
 * Poderes dos dois lados na disputa. Só a vantagem elemental multiplica (×1,5): a desvantagem não
 * reduz, para um jutsu básico com vantagem não anular um grande.
 */
function clashPowers(
  s: BattleState,
  attacker: Side,
  atk: CombatTech,
  charged: boolean,
  def: CombatTech,
  data: GameData,
): { attackPower: number; defensePower: number } {
  const edge = (mult: number) => Math.max(1, mult);
  let attackPower = clashPower(s, attacker, atk, charged, data);
  attackPower *= edge(techElementMult(atk, def.element, data));
  let defensePower = clashPower(s, other(attacker), def, false, data);
  defensePower *= edge(techElementMult(def, atk.element, data));
  return { attackPower, defensePower };
}

/** Prévia de uma reação do jogador ao ataque pendente (a UI mostra as chances). */
export type ReactionPreview =
  | { kind: 'resist'; fraction: number }
  | { kind: 'substitution'; chance: number; usesLeft: number; decoy: boolean }
  | { kind: 'clash'; attackPower: number; defensePower: number; odds: [number, number, number] };

export function reactionPreview(s: BattleState, incoming: IncomingAttack, choice: ReactionChoice, data: GameData): ReactionPreview {
  if (choice === 'resist') {
    const kind: ResistanceKind = incoming.type === 'genjutsu' ? 'mental' : 'physical';
    return { kind: 'resist', fraction: guardFraction(s, 'player', 'resist', kind, data, incoming.type) };
  }
  if (choice === 'substitution') {
    return {
      kind: 'substitution',
      chance: substitutionChance(s, 'player', data),
      usesLeft: substitutionUses(s, 'player', data) - s.playerFx.substitutionsUsed,
      decoy: dogDecoy(s, 'player'),
    };
  }
  const atk = incomingTech(s, incoming, data);
  const def = playerCombatTech(s, reactionTechniqueId(choice)!, data);
  const { attackPower, defensePower } = clashPowers(s, incoming.attacker, atk, incoming.charged, def, data);
  return { kind: 'clash', attackPower, defensePower, odds: clashOdds(attackPower, defensePower, data) };
}

/** Dano estimado do ataque que chega, se o jogador só Resistir (sem crítico; golpe carregado ×2). */
export function incomingDamagePreview(s: BattleState, incoming: IncomingAttack, data: GameData): number {
  if (incoming.type === 'genjutsu') return 0;
  const atk = incomingTech(s, incoming, data);
  const chargedMult = incoming.charged ? data.balance.charged.damageMult : 1;
  return strikeDamage(s, incoming.attacker, atk, 'resist', 1, chargedMult, data).damage * atk.hits;
}

type ReactionOutcome = { kind: 'strike'; guard: Guard } | { kind: 'resolved' };

/** Água que não perde para fogo apaga a queimadura de quem a usou. */
function extinguish(s: BattleState, side: Side): void {
  const fx = fxOf(s, side);
  if (fx.burn <= 0) return;
  fx.burn = 0;
  fx.burnTicks = 0;
  s.log.push({ type: 'extinguish', side });
}

function hurt(s: BattleState, side: Side, amount: number, data: GameData): number {
  return side === 'player' ? hurtPlayer(s, amount, data) : hurtVillain(s, amount);
}


/** Ergue o escudo de uma barreira em `side` (substitui um escudo anterior). */
function raiseShield(
  s: BattleState,
  side: Side,
  tech: { id: string; barrier?: number; reflectPct?: number; burnOnBreakAttempt?: number; multiHitBonus?: number },
  element: Element | null,
  chakra: number,
  data: GameData,
): void {
  const points = tech.barrier ?? 0;
  fxOf(s, side).shield = {
    techniqueId: tech.id,
    element,
    points,
    max: points,
    turns: data.balance.barrier.turns,
    round: s.round,
    ...(tech.reflectPct ? { reflectPct: tech.reflectPct } : {}),
    ...(tech.burnOnBreakAttempt ? { burnOnTouch: tech.burnOnBreakAttempt } : {}),
    ...(tech.multiHitBonus ? { multiHitResist: tech.multiHitBonus } : {}),
  };
  s.log.push({ type: 'shield', side, techniqueId: tech.id, points, chakra });
}

/**
 * Escudo de `owner` recebe o golpe: o dano no escudo é × o encontro de elementos (raio contra terra ×2;
 * Escudo de Vento aguenta mais contra vários golpes). Devolve o dano que passa para o HP.
 * Rotação devolve parte do bloqueado; Muralha de Chamas pode queimar quem bate com taijutsu;
 * Parede d'Água que absorve fogo apaga a queimadura de quem a ergueu.
 */
function shieldAbsorb(s: BattleState, owner: Side, damage: number, atk: CombatTech, rng: Rng, data: GameData): number {
  const fx = fxOf(s, owner);
  const sh = fx.shield;
  if (!sh || damage <= 0) return damage;
  // Explosão: passa direto pelo escudo.
  if (atk.ignoreShield) return damage;
  let mult = techElementMult(atk, sh.element, data, true) * (atk.shieldMult ?? 1);
  if (sh.multiHitResist && atk.hits > 1) mult *= 1 - sh.multiHitResist;
  const load = damage * mult;
  const absorbed = Math.min(sh.points, Math.ceil(load));
  sh.points -= absorbed;
  const passes = Math.max(0, Math.floor((load - absorbed) / mult));
  s.log.push({ type: 'shieldHit', side: owner, absorbed, left: sh.points, elementMult: mult });
  const attacker = other(owner);
  if (sh.element === 'water' && atk.element === 'fire') extinguish(s, owner);
  if (sh.burnOnTouch && atk.type === 'taijutsu' && fxOf(s, attacker).burn === 0 && chance(sh.burnOnTouch, rng)) {
    igniteBurn(s, attacker, data.balance.status.burn.turns);
  }
  if (sh.points <= 0) {
    fx.shield = null;
    s.log.push({ type: 'shieldBreak', side: owner });
  }
  if (sh.reflectPct) {
    const reflected = Math.floor((damage - passes) * sh.reflectPct);
    if (reflected > 0) {
      s.log.push({ type: 'shieldReflect', side: owner, damage: reflected });
      hurt(s, attacker, reflected, data);
    }
  }
  return passes;
}

/** Disputa de ninjutsu (fundamentos.md#disputa-de-ninjutsu). */
function resolveClash(
  s: BattleState,
  attacker: Side,
  atk: CombatTech,
  charged: boolean,
  def: CombatTech,
  rng: Rng,
  data: GameData,
): void {
  const defender = other(attacker);
  const cfg = data.balance.clash;
  const { attackPower, defensePower } = clashPowers(s, attacker, atk, charged, def, data);
  const odds = clashOdds(attackPower, defensePower, data);
  const slices = [
    { label: 'attacker', weight: odds[0], value: 'attacker' as const },
    { label: 'cancel', weight: odds[1], value: 'cancel' as const },
    { label: 'defender', weight: odds[2], value: 'defender' as const },
  ];
  // Gênio: o jogador fica com o resultado melhor para ele (vencer > anular > perder).
  const playerRank = { attacker: attacker === 'player' ? 2 : 0, cancel: 1, defender: attacker === 'player' ? 0 : 2 };
  const result = playerRoll(s, () => spin(slices, rng).slice.value, (r) => playerRank[r]);
  const [winnerPower, loserPower] = result === 'defender' ? [defensePower, attackPower] : [attackPower, defensePower];
  const crushed = result !== 'cancel' && winnerPower >= cfg.crushRatio * loserPower;
  s.log.push({
    type: 'clash',
    attacker,
    attackTechnique: atk.id,
    defenseTechnique: def.id,
    attackPower,
    defensePower,
    odds,
    result,
    crushed,
  });

  // Água que não perde para fogo apaga a queimadura de quem a usou.
  if (def.element === 'water' && atk.element === 'fire' && result !== 'attacker') extinguish(s, defender);
  if (atk.element === 'water' && def.element === 'fire' && result !== 'defender') extinguish(s, attacker);
  if (result === 'cancel') return;

  const passPct = crushed ? 1 : Math.max(cfg.minPassThrough, 1 - loserPower / winnerPower);
  const [winner, tech, loserTech] = result === 'attacker' ? [attacker, atk, def] : [defender, def, atk];
  const loser = other(winner);
  const fireBonus = tech.element === 'fire' && loserTech.element === 'wind' ? data.balance.elements.fireAbsorbsWind : 1;
  const chargedMult = result === 'attacker' && charged ? data.balance.charged.damageMult : 1;
  // Vencedor com vários golpes bate cada golpe (sem rolar acerto: a disputa já decidiu).
  for (let i = 0; i < tech.hits; i++) {
    const amount = strikeDamage(s, winner, tech, 'passive', 1, passPct * fireBonus * chargedMult, data).damage;
    s.log.push({ type: 'clashHit', target: loser, techniqueId: tech.id, damage: amount, passPct });
    hurt(s, loser, shieldAbsorb(s, loser, amount, tech, rng, data), data);
    if (s.status !== 'ongoing') return;
    // Enxame que vence a disputa (atacando ou defendendo): cada golpe que passa prende insetos (sem crítico).
    if (winner === 'player' && s.player.passive === 'hive' && data.techniquesById[tech.id]?.line === 'swarm') {
      addInsects(s, insectsPerHit(s, false, data), data);
    }
    applyElementalHit(s, loser, tech.element, 'hit', data, rng);
    if (tech.onHit) applyOnHit(s, loser, tech, rng, data);
  }
}

/**
 * Aplica a reação de quem recebe o ataque. Devolve se o golpe ainda vai acontecer (e com qual guarda)
 * ou se a reação já resolveu tudo (esquiva, disputa).
 */
function performReaction(
  s: BattleState,
  attacker: Side,
  atk: CombatTech,
  charged: boolean,
  choice: ReactionChoice | 'passive',
  rng: Rng,
  data: GameData,
): ReactionOutcome {
  const defender = other(attacker);
  const fx = fxOf(s, defender);
  if (choice === 'passive' || choice === 'resist') {
    s.log.push({ type: 'reaction', side: defender, kind: choice, techniqueId: null, chakra: 0 });
    return { kind: 'strike', guard: choice };
  }
  // Substituição não gasta ação; a disputa gasta a próxima.
  if (choice === 'substitution') {
    const cost = substitutionCost(s, defender, data);
    spendChakra(s, defender, cost);
    if (!dogDecoy(s, defender)) fx.substitutionsUsed++;
    s.log.push({ type: 'reaction', side: defender, kind: 'substitution', techniqueId: null, chakra: cost });
    const p = substitutionChance(s, defender, data);
    const success = defender === 'player' ? playerRoll(s, () => chance(p, rng), (ok) => (ok ? 1 : 0)) : chance(p, rng);
    s.log.push({ type: 'substitutionRoll', side: defender, chance: p, success });
    return success ? { kind: 'resolved' } : { kind: 'strike', guard: 'passive' };
  }
  fx.owesAction = true;
  const def = defenderTech(s, defender, reactionTechniqueId(choice)!, data);
  spendChakra(s, defender, def.chakraCost);
  s.log.push({ type: 'reaction', side: defender, kind: 'clash', techniqueId: def.id, chakra: def.chakraCost });
  resolveClash(s, attacker, atk, charged, def, rng, data);
  return { kind: 'resolved' };
}

// ---------------------------------------------------------------------------
// Rodada

/**
 * Joga uma rodada: ordem (iniciativa rolada só na 1ª; prioridade passa na frente), ação de cada lado,
 * efeitos de fim de rodada e a próxima intenção do vilão.
 * `extras`: escolhas grátis (foco, Gênio e as ativas de linhagem). `true` = só o foco (atalho antigo).
 * `react`: política para a reação do jogador. Com `options.interactive` e sem política, a rodada para
 * em `pending` quando há escolha; continue com `resumeRound`.
 * Pura: devolve um novo estado e não altera `prev`.
 */
export function playRound(
  prev: BattleState,
  action: PlayerAction,
  rng: Rng,
  data: GameData,
  extras: RoundExtras | boolean = {},
  react?: ReactionPolicy,
): BattleState {
  const ex: RoundExtras = typeof extras === 'boolean' ? { focus: extras } : extras;
  if (prev.status !== 'ongoing') throw new Error('A luta já terminou');
  if (prev.pending) throw new Error('Há uma reação pendente (resumeRound)');
  // O dōjutsu acende antes da ação: técnicas que o exigem e a Cópia valem já nesta rodada.
  const lit = withDojutsu(prev, ex, data);
  if (!availableActions(lit, data).includes(action)) throw new Error(`Ação indisponível: ${action}`);
  if (ex.focus && !canFocus(prev)) throw new Error('Foco indisponível');
  for (const k of FREE_ACTIVES) {
    const base = k === 'copy' ? lit : prev;
    if (ex[k] && !canFreeActive(base, k, action, data, ex)) throw new Error(`Ativa indisponível: ${k}`);
  }
  if (ex.genius && !canGenius(prev, data)) throw new Error('Gênio indisponível');

  const s = structuredClone(prev);
  s.round++;
  s.log.push({ type: 'round', round: s.round });

  startOfRound(s, rng, data);
  if (s.status !== 'ongoing') return s;

  // Vantagem/desvantagem de ação substitui a roleta de iniciativa: define quem ataca primeiro na luta.
  if (s.initiative === null && s.options.playerStartsFirst) {
    s.initiative = 'player';
    s.log.push({ type: 'ambush' });
  } else if (s.initiative === null && s.options.villainStartsFirst) {
    s.initiative = 'villain';
    s.log.push({ type: 'late' });
  } else if (s.initiative === null) {
    const speed = effectiveSpeed(s, data);
    const c = initiativeChance(speed, villainSpeedOf(s, data));
    s.initiative = rollInitiative(speed, villainSpeedOf(s, data), rng) === 'a' ? 'player' : 'villain';
    s.log.push({ type: 'initiative', first: s.initiative, playerChance: c });
  }

  if (ex.focus) {
    s.playerFx.focusUsed++;
    s.playerFx.focusArmed = true;
    s.log.push({ type: 'focus' });
  }
  if (ex.dojutsu) activateDojutsu(s, data);
  if (ex.gates) openGates(s, Boolean(ex.forceGates), rng, data);
  if (ex.pills) takePill(s, rng, data);
  if (ex.expansion) activateExpansion(s, data);
  if (ex.effort) activateEffort(s, data);
  if (ex.beast) activateBeast(s, data);
  if (ex.plague) activatePlague(s, data);
  if (ex.drunkenFist) activateDrunkenFist(s, data);
  if (ex.transmission) mindTransmission(s, rng, data);
  if (ex.copy) attemptCopy(s, copyTarget(s)!, rng, data);
  if (ex.seal) sealTechnique(s, data);
  s.playerFx.possessionPick = ex.possession ?? null;
  if (ex.genius) {
    s.playerFx.geniusUsed++;
    s.playerFx.geniusArmed = true;
    s.log.push({ type: 'geniusArmed' });
  }
  if (ex.clones) {
    const cost = data.balance.shadowClones.chakraCost;
    s.player.chakra -= cost;
    s.playerFx.clonesArmed = true;
    s.log.push({ type: 'clones', chakra: cost });
  }

  // Técnica com prioridade passa na frente da iniciativa nesta rodada.
  const techId = actionTechniqueId(action);
  const priority = Boolean(techId && data.techniquesById[techId]?.priority);
  let playerFirst = s.initiative === 'player';
  if (priority && !playerFirst) {
    playerFirst = true;
    s.log.push({ type: 'priority', side: 'player' });
  }
  // Corpo Cintilante: age primeiro na 1ª rodada (a iniciativa sorteada vale da 2ª em diante). Perde para o castigo
  // de evento que faz o vilão começar.
  if (!playerFirst && s.round === 1 && s.player.glimmerLevel > 0 && !s.options.villainStartsFirst) {
    playerFirst = true;
    s.log.push({ type: 'glimmer' });
  }

  s.plan = {
    action,
    extras: ex,
    order: playerFirst ? ['player', 'villain'] : ['villain', 'player'],
    index: 0,
    villainStarted: false,
    villainActions: 0,
  };
  runPlan(s, rng, data, react);
  return s;
}

/** Continua a rodada parada com a reação escolhida pelo jogador. Pura. */
export function resumeRound(
  prev: BattleState,
  choice: ReactionChoice,
  rng: Rng,
  data: GameData,
  react?: ReactionPolicy,
  extras: ReactionExtras = {},
): BattleState {
  const pending = prev.pending;
  if (!pending || !prev.plan) throw new Error('Nenhuma reação pendente');
  if (!pending.options.includes(choice)) throw new Error(`Reação indisponível: ${choice}`);
  if (extras.copy && !canCopyIncoming(prev, data)) throw new Error('Cópia indisponível');
  const s = structuredClone(prev);
  s.pending = null;
  // Cópia na reação (Uchiha): não gasta a reação.
  if (extras.copy) attemptCopy(s, copyTechniqueId(s.villain.def.id, pending.incoming.techniqueId), rng, data);
  resolveVillainAttack(s, villainTech(s, pending.incoming.techniqueId), pending.incoming.charged, pending.chakra, choice, rng, data);
  s.plan!.villainActions++;
  runPlan(s, rng, data, react);
  return s;
}

/** Executa os turnos que faltam na rodada (para se o jogador precisar escolher uma reação). */
function runPlan(s: BattleState, rng: Rng, data: GameData, react?: ReactionPolicy): void {
  const plan = s.plan!;
  while (plan.index < plan.order.length && s.status === 'ongoing') {
    const side = plan.order[plan.index]!;
    if (side === 'player') {
      playerTurn(s, plan.action, rng, data);
      plan.index++;
      continue;
    }
    const v = s.villain;
    if (!plan.villainStarted) {
      plan.villainStarted = true;
      if (consumeSkip(s, 'villain', rng, data)) {
        v.intent = null;
        endTurn(s, 'villain', false, rng, data);
        plan.index++;
        continue;
      }
    }
    if (plan.villainActions === 0) {
      if (villainAction(s, rng, data, react)) return;
      plan.villainActions++;
    }
    endTurn(s, 'villain', true, rng, data);
    plan.index++;
  }
  if (s.status === 'ongoing') endOfRound(s, rng, data);
  s.plan = null;
}

// ---------------------------------------------------------------------------
// Internos: operam sobre o clone criado em playRound/resumeRound.

function finish(s: BattleState, status: 'won' | 'lost'): void {
  s.status = status;
  s.log.push({ type: 'end', status });
}

function fxOf(s: BattleState, side: Side): StatusFx {
  return side === 'player' ? s.playerFx : s.villain.fx;
}

function maxHpOf(s: BattleState, side: Side): number {
  return side === 'player' ? s.player.maxHp : s.villain.def.hp;
}

function chance(p: number, rng: Rng): boolean {
  return spin(chanceSlices(clamp(p, 0, 1), { label: 'yes', value: true }, { label: 'no', value: false }), rng).slice.value;
}

/** Quem dorme acorda ao tomar dano. */
function wakeUp(s: BattleState, side: Side): void {
  const fx = fxOf(s, side);
  if (fx.asleep) {
    fx.asleep = null;
    s.log.push({ type: 'wake', side });
  }
}

/**
 * Dano no vilão vindo de qualquer fonte. Golpe fatal passa pelas passivas que o evitam
 * (enganador, último suspiro); se nada evitar, o jogador vence. Devolve o dano causado.
 */
function hurtVillain(s: BattleState, amount: number): number {
  const v = s.villain;
  const dealt = Math.min(v.hp, amount);
  v.hp -= dealt;
  if (dealt > 0) wakeUp(s, 'villain');
  if (v.hp === 0) {
    villainDown(s);
    return dealt;
  }
  checkVillainThresholds(s);
  return dealt;
}

/** Segunda fase do vilão: o chakra volta na mesma fração do HP (sem baixar o que ele já tem). */
function restoreVillainChakra(v: BattleState['villain'], pct: number): number {
  v.chakra = Math.max(v.chakra, Math.floor(v.def.chakra * pct));
  return v.chakra;
}

function villainDown(s: BattleState): void {
  const v = s.villain;
  const passive = v.def.passive;
  if (passive?.kind === 'trickster' && !v.tricksterUsed) {
    v.tricksterUsed = true;
    v.hp = 1;
    // Sobrevive com 1 de HP e segue lutando (na passiva cruel, o próximo ataque é crítico garantido).
    if (passive.counterCrit) v.fx.guaranteedCrit = true;
    s.log.push({ type: 'trickster', counterCrit: Boolean(passive.counterCrit) });
    return;
  }
  if (passive?.kind === 'cloak' && passive.monster && !v.monster) {
    const m = passive.monster;
    v.monster = true;
    v.hp = Math.max(1, Math.floor(v.def.hp * m.healPct));
    v.def = { ...v.def, techniques: m.techniques, ...(m.reactions ? { reactions: m.reactions } : {}) };
    v.charging = null;
    v.intent = null;
    v.fx.cloakUsed = true;
    v.fx.cloakTurns = 0;
    clearNegatives(v.fx);
    const chakra = restoreVillainChakra(v, m.healPct);
    s.log.push({ type: 'monster', hp: v.hp, chakra });
    return;
  }
  if (passive?.kind === 'mist' && passive.lastStand && !v.lastStand) {
    v.lastStand = true;
    v.hp = Math.max(1, Math.floor(v.def.hp * passive.lastStand.healPct));
    const chakra = restoreVillainChakra(v, passive.lastStand.healPct);
    s.log.push({ type: 'lastStand', healed: v.hp, chakra });
    return;
  }
  finish(s, 'won');
}

/** Manto do vilão abaixo do limiar e contagem do Orochimaru. */
function checkVillainThresholds(s: BattleState): void {
  const v = s.villain;
  const passive = v.def.passive;
  if (passive?.kind === 'cloak' && !v.fx.cloakUsed && !v.monster && v.hp < v.def.hp * passive.cloak.hpThresholdPct) {
    activateCloak(s, 'villain', passive.cloak);
  }
  if (passive?.kind === 'insane' && v.insaneTimer === 0 && insaneRevivesLeft(s) && v.hp < v.def.hp * passive.hpThresholdPct) {
    v.insaneTimer = passive.killWindow;
    s.log.push({ type: 'insaneTimer', rounds: passive.killWindow });
  }
}

/** O Orochimaru ainda pode reviver nesta luta (limite do caminho; sem escala, o do Aventureiro). */
export function insaneRevivesLeft(s: BattleState): boolean {
  const passive = s.villain.def.passive;
  if (passive?.kind !== 'insane') return false;
  const max = passive.maxRevives ?? passive.revivesByDifficulty?.adventurer ?? Infinity;
  return s.villain.insaneRevives < max;
}

function activateCloak(s: BattleState, side: Side, cloak: CloakDef): void {
  const fx = fxOf(s, side);
  fx.cloakUsed = true;
  fx.cloakTurns = cloak.turns;
  s.log.push({ type: 'cloak', side });
}

/** Dano no jogador vindo de qualquer fonte: HP 0 usa a Vontade do Fogo ou encerra a luta. */
function hurtPlayer(s: BattleState, amount: number, data: GameData): number {
  const p = s.player;
  const dealt = Math.min(p.hp, amount);
  p.hp -= dealt;
  if (dealt > 0) wakeUp(s, 'player');
  if (p.hp === 0) handleKnockout(s);
  else {
    checkPlayerCloak(s, data);
    checkComeback(s, data);
    checkVitalForce(s, data);
  }
  return dealt;
}

/** Nunca desistir (comum, nível 4): na 1ª vez na luta abaixo de 25% do HP, recupera 15% do HP. */
function checkComeback(s: BattleState, data: GameData): void {
  const p = s.player;
  const cfg = data.balance.awakening.common.comeback;
  if (p.passive !== 'determination' || !awakened(p, cfg.level) || s.playerFx.comebackUsed) return;
  if (p.hp <= 0 || p.hp >= p.maxHp * cfg.hpBelowPct) return;
  s.playerFx.comebackUsed = true;
  s.log.push({ type: 'comeback', healed: heal(s, 'player', cfg.healPct, data) });
}

/** Força vital (Senju): na 1ª vez (2ª no nível 7) abaixo do limiar de HP, começa a regenerar por algumas rodadas. */
function checkVitalForce(s: BattleState, data: GameData): void {
  const p = s.player;
  if (p.passive !== 'vitalForce' || s.playerFx.vitalForceTurns > 0) return;
  const cfg = data.balance.vitalForce;
  const extra = data.balance.awakening.senju.extraUse;
  const uses = awakened(p, extra.level) ? extra.uses : 1;
  if (s.playerFx.vitalForceUsed >= uses || p.hp <= 0 || p.hp >= p.maxHp * cfg.hpBelowPct) return;
  s.playerFx.vitalForceUsed++;
  s.playerFx.vitalForceTurns = cfg.turns;
  s.log.push({ type: 'vitalForce', hp: 0, chakra: 0, start: true });
}

/** Manto de chakra: uma vez por luta, ao cair abaixo do limiar de HP. */
function checkPlayerCloak(s: BattleState, data: GameData): void {
  const p = s.player;
  const cfg = data.balance.jinchuuriki.cloak;
  if (!p.jinchuuriki || s.playerFx.cloakUsed || p.hp <= 0 || p.hp >= p.maxHp * cfg.hpThresholdPct) return;
  activateCloak(s, 'player', cfg);
}

/**
 * Perde a vez (acovardado, reação já gasta, paralisado, dormindo ou aprisionado).
 * Devolve true se perdeu a vez.
 */
function consumeSkip(s: BattleState, side: Side, rng: Rng, data: GameData): boolean {
  if (side === 'villain' && s.villain.cowering) {
    s.villain.cowering = false;
    s.log.push({ type: 'skip', side, reason: 'cower' });
    return true;
  }
  if (side === 'villain' && s.villain.disrupted) {
    s.villain.disrupted = false;
    s.log.push({ type: 'skip', side, reason: 'disrupted' });
    return true;
  }
  const fx = fxOf(s, side);
  if (fx.owesAction) {
    fx.owesAction = false;
    s.log.push({ type: 'skip', side, reason: 'reacted' });
    return true;
  }
  let reason: SkipReason;
  if (fx.paralyzed > 0) {
    fx.paralyzed--;
    reason = 'paralysis';
  } else if (fx.asleep) {
    reason = 'sleep';
  } else if (fx.debilitated) {
    reason = 'prison';
  } else if (fx.possessed) {
    reason = 'possession';
  } else {
    return false;
  }
  s.log.push({ type: 'skip', side, reason });
  if (reason === 'possession') possessedSelfHit(s, side, data);
  if (reason === 'prison' && side === 'villain') heldVillainEffects(s, data);
  if (s.status !== 'ongoing') return true;
  if (reason !== 'paralysis') serveMental(s, side, MENTAL_SLOT[reason], rng, data);
  if (!isControlled(fx)) {
    fx.debilitateImmunity = data.balance.debilitated.immunityActions;
  }
  return true;
}

/** Técnicas de dano que o vilão possuído pode usar em si mesmo (paga o chakra delas). */
export function possessionOptions(s: BattleState): VillainTechnique[] {
  return s.villain.def.techniques.filter(
    (t) => t.baseDamage > 0 && t.barrier === undefined && !t.healPct && t.type !== 'genjutsu' && t.chakraCost <= s.villain.chakra,
  );
}

/**
 * Possuído: golpeia a si mesmo contra a própria resistência física passiva. O vilão usa a técnica que
 * o Yamanaka escolheu (Mente no controle) ou, sem escolha, a de mais dano; paga o chakra dela.
 */
function possessedSelfHit(s: BattleState, side: Side, data: GameData): void {
  let best: CombatTech | null = null;
  if (side === 'villain') {
    const options = possessionOptions(s);
    const picked = options.find((t) => t.id === s.playerFx.possessionPick);
    for (const t of picked ? [picked] : options) {
      const c = villainCombatTech(s, t, data);
      if (!best || c.baseDamage * c.hits > best.baseDamage * best.hits) best = c;
    }
    if (best) s.villain.chakra -= best.chakraCost;
  } else {
    best = playerCombatTech(s, BASIC_TAIJUTSU, data);
  }
  if (!best) return;
  const aw = data.balance.awakening.yamanaka.possession;
  const yamanaka = side === 'villain' && s.player.passive === 'mindReading' && awakened(s.player, aw.level) ? aw.selfDamageMult : 1;
  const damage = Math.floor(
    selfHitDamage(s, side, { ...best, baseDamage: best.baseDamage * best.hits }, data) * data.balance.status.possession.selfDamageMult * yamanaka,
  );
  s.log.push({ type: 'possessed', side, techniqueId: best.id, damage });
  if (damage > 0) hurt(s, side, damage, data);
}

/** Fim da vez do lutador: conta a anti-trava e o atordoamento; o pavor e a confusão giram a fuga. */
function endTurn(s: BattleState, side: Side, acted: boolean, rng: Rng, data: GameData): void {
  const fx = fxOf(s, side);
  if (acted && fx.debilitateImmunity > 0) fx.debilitateImmunity--;
  if (fx.stunned > 0) fx.stunned--;
  if (fx.frozen > 0) fx.frozen--;
  serveMental(s, side, 'feared', rng, data);
  serveMental(s, side, 'confused', rng, data);
}

type MentalSlot = 'debilitated' | 'asleep' | 'possessed' | 'feared' | 'confused' | 'tormented';

const MENTAL_SLOT: Record<MentalEffect, MentalSlot> = {
  prison: 'debilitated',
  sleep: 'asleep',
  possession: 'possessed',
  fear: 'feared',
  confusion: 'confused',
  torment: 'tormented',
};

/** O efeito mental cumpriu mais um turno: o alvo gira a roleta para se livrar. */
function serveMental(s: BattleState, side: Side, slot: MentalSlot, rng: Rng, data: GameData): void {
  const fx = fxOf(s, side);
  const hold = fx[slot];
  if (!hold) return;
  hold.served++;
  if (!chance(mentalEscapeChance(hold.strength, hold.served, data), rng)) return;
  fx[slot] = null;
  const effect = (Object.keys(MENTAL_SLOT) as MentalEffect[]).find((e) => MENTAL_SLOT[e] === slot)!;
  s.log.push({ type: 'mentalBroken', side, effect });
}

/** Põe (ou renova) o efeito mental: fica a força maior e a contagem recomeça. */
function holdMental(fx: StatusFx, slot: MentalSlot, strength: number, source?: string): MentalHold {
  const hold: MentalHold = { strength: Math.max(strength, fx[slot]?.strength ?? 0), served: 0, ...(source ? { source } : {}) };
  fx[slot] = hold;
  return hold;
}

/**
 * Tira a vez do alvo. `amount` = turnos na paralisia, força nos efeitos mentais. Com `rng`, rola antes a
 * tenacidade (controles sem rolagem própria, como a paralisia do crítico de raio); os genjutsu já a
 * contam na chance de acerto. Pegou: soma tenacidade.
 */
function applyDebilitate(s: BattleState, target: Side, amount: number, kind: DebilitateKind, data: GameData, rng?: Rng, source?: string): void {
  const fx = fxOf(s, target);
  if (fx.debilitateImmunity > 0 || (rng && fx.tenacity > 0 && !chance(controlChanceMult(fx), rng))) {
    s.log.push({ type: 'debilitateResisted', target });
    return;
  }
  // Só um controle novo soma tenacidade (renovar um que ainda está valendo não soma de novo).
  const cfg = data.balance.control;
  if (!isControlled(fx)) fx.tenacity = Math.min(cfg.maxTenacity, fx.tenacity + cfg.tenacityPerControl);
  if (kind === 'paralysis') {
    fx.paralyzed = Math.max(fx.paralyzed, amount);
    s.log.push({ type: 'debilitate', target, kind, turns: amount });
    return;
  }
  const hold = holdMental(fx, MENTAL_SLOT[kind], amount, source);
  s.log.push({ type: 'debilitate', target, kind, escape: mentalEscapeChance(hold.strength, 1, data) });
}

/** Aplica um efeito mental com a força calculada (`mentalStrength`). */
function applyMental(s: BattleState, target: Side, effect: MentalEffect, strength: number, data: GameData, source?: string): void {
  if (effect === 'prison' || effect === 'sleep' || effect === 'possession') {
    applyDebilitate(s, target, strength, effect, data, undefined, source);
    return;
  }
  const hold = holdMental(fxOf(s, target), MENTAL_SLOT[effect], strength);
  s.log.push({ type: 'mental', target, effect, escape: mentalEscapeChance(hold.strength, 1, data) });
}

/**
 * Efeito de um acerto elemental no alvo. Crítico de raio paralisa; de vento, terra ou água atordoa;
 * de fogo queima. Queimando, todo acerto de fogo prolonga; depois de queimar uma vez, um acerto de
 * fogo comum reacende.
 */
function applyElementalHit(s: BattleState, target: Side, element: Element | null, outcome: HitOutcome, data: GameData, rng: Rng): void {
  if (!element || outcome === 'miss') return;
  const fx = fxOf(s, target);
  const cfg = data.balance.status;
  if (element === 'fire') {
    if (fx.burn > 0) {
      fx.burn += cfg.burn.extendPerHit;
      s.log.push({ type: 'burnExtend', target, turns: fx.burn });
    } else if (outcome === 'crit' || fx.burnUnlocked) {
      igniteBurn(s, target, outcome === 'crit' ? cfg.burn.turns : cfg.burn.reigniteTurns);
    }
    return;
  }
  if (outcome !== 'crit') return;
  if (element === 'lightning') applyDebilitate(s, target, cfg.paralysis.turns, 'paralysis', data, rng);
  else applyStun(s, target, data);
}

function igniteBurn(s: BattleState, target: Side, turns: number): void {
  const fx = fxOf(s, target);
  fx.burn = turns;
  fx.burnTicks = 0;
  fx.burnUnlocked = true;
  s.log.push({ type: 'status', target, kind: 'burn', turns });
}

/** Gelo: congela por algumas ações (acerta menos e fica mais lento). */
function applyFreeze(s: BattleState, target: Side, data: GameData): void {
  const fx = fxOf(s, target);
  fx.frozen = Math.max(fx.frozen, data.balance.kekkeiGenkai.freeze.turns);
  s.log.push({ type: 'status', target, kind: 'freeze', turns: fx.frozen });
}

function applyStun(s: BattleState, target: Side, data: GameData): void {
  const fx = fxOf(s, target);
  fx.stunned = Math.max(fx.stunned, data.balance.status.stun.turns);
  s.log.push({ type: 'status', target, kind: 'stun', turns: fx.stunned });
}

/** Efeito com chance no acerto (campo `onHit` da técnica). Queimadura acesa já pelo crítico só prolonga. */
function applyOnHit(s: BattleState, target: Side, tech: { onHit?: { effect: HitEffect; chance: number } }, rng: Rng, data: GameData): void {
  if (!tech.onHit || !chance(tech.onHit.chance, rng)) return;
  if (tech.onHit.effect === 'stun') applyStun(s, target, data);
  else if (tech.onHit.effect === 'freeze') applyFreeze(s, target, data);
  else if (tech.onHit.effect === 'poison') applyPoison(s, target, 0, data);
  else if (fxOf(s, target).burn === 0) igniteBurn(s, target, data.balance.status.burn.turns);
}

/** Envenena; se o alvo já está envenenado, o próximo tique cresce. */
function applyPoison(s: BattleState, target: Side, bonus: number, data: GameData): void {
  const fx = fxOf(s, target);
  if (fx.poison) {
    fx.poison.bonus += data.balance.status.poison.hitBonus;
    s.log.push({ type: 'poisonUp', target });
    return;
  }
  fx.poison = { bonus, ticks: 0 };
  s.log.push({ type: 'status', target, kind: 'poison', turns: 0 });
}

function applyBleed(s: BattleState, target: Side): void {
  const fx = fxOf(s, target);
  if (fx.bleeding) return;
  fx.bleeding = true;
  s.log.push({ type: 'status', target, kind: 'bleed', turns: 0 });
}

function heal(s: BattleState, side: Side, pct: number, data?: GameData): number {
  const max = maxHpOf(s, side);
  const hp = side === 'player' ? s.player.hp : s.villain.hp;
  // Força vital (Senju): toda cura recebida rende mais.
  const mult = side === 'player' && s.player.passive === 'vitalForce' && data ? data.balance.vitalForce.healMult : 1;
  const amount = Math.min(max - hp, Math.floor(max * pct * mult));
  if (amount <= 0) return 0;
  if (side === 'player') s.player.hp += amount;
  else s.villain.hp += amount;
  return amount;
}

/** Limpa os efeitos negativos do jogador (Kit médico, Vontade do Fogo). */
function clearNegatives(fx: StatusFx): void {
  fx.poison = null;
  fx.burn = 0;
  fx.burnTicks = 0;
  fx.bleeding = false;
  fx.stunned = 0;
  fx.feared = null;
  fx.confused = null;
  fx.tormented = null;
  fx.debilitated = null;
  fx.asleep = null;
  fx.paralyzed = 0;
  fx.possessed = null;
}

/** Manto ativo: paga a rodada com chakra (desde a seguinte à ativação); sem chakra, se desfaz. */
function payCloak(s: BattleState, side: Side, cloak: CloakDef): void {
  const fx = fxOf(s, side);
  if (fx.cloakTurns <= 0) return;
  const max = side === 'player' ? s.player.maxChakra : s.villain.def.chakra;
  const cost = Math.max(1, Math.floor(max * cloak.chakraPctPerRound));
  if (chakraOf(s, side) < cost) {
    fx.cloakTurns = 0;
    s.log.push({ type: 'cloakFade', side });
    return;
  }
  spendChakra(s, side, cost);
  s.log.push({ type: 'cloakCost', side, chakra: cost });
}

function startOfRound(s: BattleState, rng: Rng, data: GameData): void {
  const p = s.player;
  const v = s.villain;
  const vPassive = v.def.passive;
  const { balance } = data;

  if (s.round === 1 && p.kekkeiGenkai === 'sand') {
    const points = Math.floor(p.maxHp * balance.kekkeiGenkai.sandShieldPct);
    raiseShield(s, 'player', { id: 'sandShield', barrier: points }, null, 0, data);
    s.log.push({ type: 'sandShield', points });
  }
  if (s.round === 1) {
    const start = v.def.startingShield ? v.def.techniques.find((t) => t.id === v.def.startingShield) : undefined;
    if (start) raiseShield(s, 'villain', start, villainTechElement(v.def, start), 0, data);
    if (vPassive?.kind === 'mist') {
      v.mistTurns = vPassive.turns;
      s.log.push({ type: 'mist', turns: vPassive.turns });
    }
  }

  // Tormento: perde chakra no início da rodada.
  for (const side of ['player', 'villain'] as Side[]) {
    const fx = fxOf(s, side);
    if (!fx.tormented) continue;
    const lost = Math.min(chakraOf(s, side), balance.status.torment.chakraPerRound);
    spendChakra(s, side, lost);
    s.log.push({ type: 'torment', side, chakra: lost });
    serveMental(s, side, 'tormented', rng, data);
  }

  // Mantos já ativos pagam a rodada; quem desperta agora só paga a partir da próxima.
  if (p.jinchuuriki) payCloak(s, 'player', balance.jinchuuriki.cloak);
  if (vPassive?.kind === 'cloak') payCloak(s, 'villain', vPassive.cloak);
  if (s.round === 1 && vPassive?.kind === 'cloak' && vPassive.fromStart) activateCloak(s, 'villain', vPassive.cloak);

  // Regeneração passiva de chakra: todos, no início de cada rodada (a Vitalidade soma por cima).
  for (const side of ['player', 'villain'] as Side[]) {
    const max = side === 'player' ? p.maxChakra : v.def.chakra;
    const amount = Math.min(max - chakraOf(s, side), Math.max(balance.chakraRegen.min, Math.floor(max * balance.chakraRegen.pct)));
    if (amount <= 0) continue;
    if (side === 'player') p.chakra += amount;
    else v.chakra += amount;
    s.log.push({ type: 'chakraRegen', side, amount });
  }

  // Força vital (Senju): regenera enquanto durar (mais e com chakra no despertar do nível 4).
  if (s.playerFx.vitalForceTurns > 0) {
    const aw = balance.awakening.senju.vitalForce;
    const up = awakened(p, aw.level);
    const hp = heal(s, 'player', up ? aw.hpPctPerTurn : balance.vitalForce.hpPctPerTurn);
    const chakra = up ? Math.min(p.maxChakra - p.chakra, aw.chakraPerTurn) : 0;
    p.chakra += chakra;
    s.playerFx.vitalForceTurns--;
    s.log.push({ type: 'vitalForce', hp, chakra, start: false });
  }

  if (p.passive === 'vitality') {
    const aw = balance.awakening.uzumaki.vitality;
    const cfg = awakened(p, aw.level) ? aw : balance.passives.vitality;
    const hp = Math.min(p.maxHp - p.hp, Math.floor(p.maxHp * cfg.hpPctPerTurn));
    const chakra = Math.min(p.maxChakra - p.chakra, cfg.chakraPerTurn);
    if (hp > 0 || chakra > 0) {
      p.hp += hp;
      p.chakra += chakra;
      s.log.push({ type: 'regen', hp, chakra });
    }
  }
  // Quem já começa a rodada abaixo do limiar também desperta o manto.
  checkPlayerCloak(s, data);
  const slugPct = slugHealPct(p, data);
  if (slugPct > 0) {
    const hp = heal(s, 'player', slugPct, data);
    if (hp > 0) s.log.push({ type: 'summonRegen', hp });
  }
  const cloak = playerCloak(s, data);
  if (cloak) {
    const hp = heal(s, 'player', cloak.regenPct, data);
    if (hp > 0) s.log.push({ type: 'cloakRegen', side: 'player', hp });
  }
  if (vPassive?.kind === 'cloak' && v.fx.cloakTurns > 0) {
    const hp = heal(s, 'villain', vPassive.cloak.regenPct);
    if (hp > 0) s.log.push({ type: 'cloakRegen', side: 'villain', hp });
  }
}

/** Queimadura e veneno no fim da rodada. Devolve false se a luta acabou. */
function tickStatus(s: BattleState, side: Side, rng: Rng, data: GameData): boolean {
  const fx = fxOf(s, side);
  const cfg = data.balance.status;
  const max = maxHpOf(s, side);

  if (fx.burn > 0) {
    fx.burnTicks++;
    const pct = Math.min(2 ** fx.burnTicks / 100, cfg.burn.maxPct);
    const amount = hurt(s, side, Math.max(1, Math.floor(max * pct)), data);
    s.log.push({ type: 'burnTick', target: side, damage: amount });
    if (s.status !== 'ongoing') return false;
    fx.burn--;
    if (fx.burn === 0) {
      fx.burnTicks = 0;
      s.log.push({ type: 'burnOut', target: side });
    }
  }
  if (fx.poison) {
    const raw = Math.floor(max * cfg.poison.basePct) + fx.poison.bonus + fx.poison.ticks * cfg.poison.growthPerTick;
    const amount = hurt(s, side, Math.max(1, Math.min(raw, Math.floor(max * cfg.poison.maxPct))), data);
    s.log.push({ type: 'poisonTick', target: side, damage: amount });
    if (s.status !== 'ongoing') return false;
    // A Vontade do Fogo limpa o veneno: só testa a cura se ele ainda estiver lá (a partir do 2º tique).
    if (fx.poison) {
      fx.poison.ticks++;
      const cure = cfg.poison.cureChance + (side === 'player' ? slugCureBonus(s.player, data) : 0);
      if (fx.poison.ticks >= cfg.poison.cureFromTick && chance(cure, rng)) {
        fx.poison = null;
        s.log.push({ type: 'poisonCured', target: side });
      }
    }
  }
  return true;
}

function endOfRound(s: BattleState, rng: Rng, data: GameData): void {
  const v = s.villain;
  const p = s.player;
  const fx = s.playerFx;

  if (!tickStatus(s, 'villain', rng, data)) return;
  if (!tickStatus(s, 'player', rng, data)) return;

  // Escudos duram `barrier.turns` rodadas a partir da seguinte à que foram erguidos.
  for (const side of ['player', 'villain'] as Side[]) {
    const f = fxOf(s, side);
    if (!f.shield || f.shield.round === s.round) continue;
    f.shield.turns--;
    if (f.shield.turns <= 0) {
      f.shield = null;
      s.log.push({ type: 'shieldEnd', side });
    }
  }

  // Tenacidade cai a cada rodada em que o lutador não está controlado.
  for (const f of [v.fx, fx]) {
    if (f.tenacity > 0 && !isControlled(f)) f.tenacity = Math.max(0, f.tenacity - data.balance.control.decayPerRound);
  }

  if (v.mistTurns > 0) {
    v.mistTurns--;
    if (v.mistTurns === 0) s.log.push({ type: 'mistEnd' });
  }
  if (v.fx.cloakTurns > 0) v.fx.cloakTurns--;
  if (fx.cloakTurns > 0) fx.cloakTurns--;

  // Orochimaru: não derrotado a tempo, revive.
  const passive = v.def.passive;
  if (passive?.kind === 'insane' && v.insaneTimer > 0) {
    v.insaneTimer--;
    if (v.insaneTimer === 0) {
      v.hp = Math.max(v.hp, Math.floor(v.def.hp * passive.revivePct));
      v.insaneRevives++;
      const chakra = restoreVillainChakra(v, passive.revivePct);
      s.log.push({ type: 'insaneRevive', hp: v.hp, chakra });
    }
  }

  // Portões e expansão contam a rodada da ativação (são grátis); Armadura de Raio e dōjutsu, a partir da seguinte.
  if (fx.gatesTurns > 0) fx.gatesTurns--;
  if (fx.expansionTurns > 0) {
    fx.expansionTurns--;
    if (fx.expansionTurns === 0) s.log.push({ type: 'expansionEnd' });
  }
  if (fx.effortTurns > 0) {
    fx.effortTurns--;
    if (fx.effortTurns === 0) s.log.push({ type: 'effortEnd' });
  }
  if (fx.beastTurns > 0) {
    fx.beastTurns--;
    if (fx.beastTurns === 0) s.log.push({ type: 'beastEnd' });
  }
  // Colônia: no fim da rodada, os insetos sugam chakra do vilão para o Aburame e roem o HP dele (com teto por rodada).
  if (v.insects > 0 && s.player.passive === 'hive') {
    const hive = data.balance.passives.hive;
    const amount = Math.min(v.chakra, hive.maxChakraPerRound, Math.floor(v.insects / hive.insectsPerChakra));
    if (amount > 0) {
      v.chakra -= amount;
      const gained = Math.min(s.player.maxChakra - s.player.chakra, amount);
      s.player.chakra += gained;
      s.log.push({ type: 'chakraDrain', amount, source: 'hive', gained });
    }
    const bite = Math.min(hive.maxDamagePerRound, Math.floor(v.insects / hive.insectsPerDamage));
    if (bite > 0) {
      s.log.push({ type: 'hiveBurn', damage: bite });
      hurtVillain(s, bite);
      if (s.status !== 'ongoing') return;
    }
  }
  // Rodada sem acerto do Enxame: o vilão se livra de alguns insetos.
  if (v.insects > 0 && !fx.swarmHit) {
    const shed = Math.min(v.insects, data.balance.passives.hive.shedPerRound);
    v.insects -= shed;
    s.log.push({ type: 'insectsShed', insects: shed, left: v.insects });
  }
  fx.swarmHit = false;
  if (fx.drunkenTurns > 0) {
    fx.drunkenTurns--;
    if (fx.drunkenTurns === 0) s.log.push({ type: 'drunkenFistEnd' });
  }
  // Fim da Praga: o excesso fica (só não entra inseto novo acima do teto normal).
  if (fx.plagueTurns > 0) {
    fx.plagueTurns--;
    if (fx.plagueTurns === 0) s.log.push({ type: 'plagueEnd', insects: v.insects });
  }
  if (fx.exhaustedTurns > 0) {
    fx.exhaustedTurns--;
    if (fx.exhaustedTurns === 0) s.log.push({ type: 'exhaustedEnd' });
  }
  if (fx.pillTurns > 0) {
    fx.pillTurns--;
    if (fx.pillTurns === 0) {
      const pill = data.balance.pills.options.find((o) => o.id === fx.pill);
      fx.exhaustedTurns = pill?.exhaustTurns ?? 0;
      s.log.push({ type: 'pillEnd', pill: fx.pill ?? '', exhausted: fx.exhaustedTurns > 0 });
    }
  }
  if (v.sealed) {
    v.sealed.turns--;
    if (v.sealed.turns <= 0) {
      s.log.push({ type: 'sealEnd', techniqueId: v.sealed.techniqueId });
      v.sealed = null;
    }
  }
  if (fx.armorTurns > 0 && fx.armorRound !== s.round) {
    fx.armorTurns--;
    if (fx.armorTurns === 0) s.log.push({ type: 'armorEnd' });
  }
  if (fx.steamArmorTurns > 0) {
    fx.steamArmorTurns--;
    if (fx.steamArmorTurns === 0) s.log.push({ type: 'steamArmorEnd' });
  }
  if (fx.dojutsuActive && p.dojutsu) {
    if (fx.dojutsuRound !== s.round) fx.dojutsuTurns--;
    const upkeep = data.balance.dojutsu[p.dojutsu].upkeep;
    if (fx.dojutsuTurns <= 0) {
      fx.dojutsuActive = false;
      s.log.push({ type: 'dojutsuEnd', dojutsu: p.dojutsu, reason: 'time' });
    } else if (p.chakra >= upkeep) {
      p.chakra -= upkeep;
    } else {
      fx.dojutsuActive = false;
      s.log.push({ type: 'dojutsuEnd', dojutsu: p.dojutsu, reason: 'chakra' });
    }
  }
  if (fx.dodge && fx.dodge.untilRound <= s.round) fx.dodge = null;

  // Próxima ação do vilão (o golpe carregado já está decidido).
  v.intent = v.charging ? { kind: 'technique', id: v.charging } : rollIntent(s, rng);
}

// ---------------------------------------------------------------------------
// Jogador

function playerTurn(s: BattleState, action: PlayerAction, rng: Rng, data: GameData): void {
  const fx = s.playerFx;
  // A postura vale até o próximo turno do jogador.
  fx.stance = false;
  if (consumeSkip(s, 'player', rng, data)) {
    endTurn(s, 'player', false, rng, data);
    return;
  }
  const p = s.player;
  const { balance } = data;

  const techId = actionTechniqueId(action);
  const itemId = actionItemId(action);
  if (techId) {
    const tech = leveledTechnique(p, techId, data);
    if (tech.devour) {
      devour(s, data);
      if (s.status !== 'ongoing') return;
    } else if (tech.shadowStrangle) {
      shadowStrangle(s, tech, data);
      if (s.status !== 'ongoing') return;
    } else if (isBarrier(tech)) {
      payChakra(p, tech.chakraCost);
      raiseShield(s, 'player', tech, playerTechnique(p, techId, data).element, tech.chakraCost, data);
    } else if (tech.steamArmor) {
      payChakra(p, tech.chakraCost);
      fx.steamArmorTurns = balance.kekkeiGenkai.steamArmor.turns;
      s.log.push({ type: 'steamArmor', chakra: tech.chakraCost });
    } else if (tech.state) {
      payChakra(p, tech.chakraCost);
      fx.armorTurns = balance.states[tech.state].turns;
      fx.armorRound = s.round;
      s.log.push({ type: 'armor', techniqueId: tech.id, chakra: tech.chakraCost });
    } else if (tech.mental || isIllusion(tech)) {
      playerMentalTechnique(s, techId, rng, data);
    } else {
      playerAttack(s, techId, rng, data);
    }
  } else if (itemId) {
    useItem(s, itemId, data);
  } else if (action === 'rest') {
    const gained = Math.min(p.maxChakra - p.chakra, restChakra(p, data));
    p.chakra += gained;
    s.log.push({ type: 'rest', chakra: gained });
  } else if (action === 'stance') {
    fx.stance = true;
    s.log.push({ type: 'stance' });
  } else if (action === 'medical') {
    // Ninjutsu médico: cura sem rolar acerto.
    const tech = playerMedical(p, data);
    if (!tech) throw new Error('O jogador não sabe ninjutsu médico');
    payChakra(p, tech.chakraCost);
    s.log.push({ type: 'medical', healed: heal(s, 'player', medicalHealPct(p, data), data), chakra: tech.chakraCost });
  }
  endTurn(s, 'player', true, rng, data);
}

/** Ativa o dōjutsu: paga a ativação e conta a duração a partir da rodada seguinte. */
function activateDojutsu(s: BattleState, data: GameData): void {
  const p = s.player;
  const fx = s.playerFx;
  if (!p.dojutsu) throw new Error('O jogador não tem dōjutsu');
  const cost = data.balance.dojutsu[p.dojutsu].activationCost;
  p.chakra -= cost;
  fx.dojutsuActive = true;
  const aw = data.balance.awakening.hyuuga.byakugan;
  fx.dojutsuTurns = p.dojutsu === 'byakugan' && awakened(p, aw.level) ? aw.duration : data.balance.dojutsu.duration;
  fx.dojutsuRound = s.round;
  s.log.push({ type: 'dojutsu', dojutsu: p.dojutsu, stage: sharinganStage(p, data), chakra: cost });
}

/** Abre os portões (escolha grátis): o bônus já vale nesta rodada, que conta na duração. */
function openGates(s: BattleState, force: boolean, rng: Rng, data: GameData): void {
  const p = s.player;
  const fx = s.playerFx;
  let gates = gatesToOpen(p, data);
  if (!gates) throw new Error('Portões exigem a ativa correspondente');
  // Forçar: a roleta de risco abre um portão além do liberado; falhando, abre o liberado e fere.
  const forced = force ? forcedGate(p, data) : null;
  let extraHp = 0;
  if (forced) {
    const chance = forceGatesChance(p, data);
    const success = playerRoll(s, () => (rng() < chance ? 1 : 0), (v) => v) === 1;
    if (success) gates = forced;
    else extraHp = Math.floor(p.maxHp * data.balance.gates.force.failHpPct);
    const hpLost = Math.max(0, Math.min(extraHp, p.hp - 1));
    p.hp -= hpLost;
    s.log.push({ type: 'gatesForce', chance, success, hpLost });
  }
  const hpLost = gatesHpCost(p, gates.hpCostPct);
  p.chakra -= gates.chakraCost;
  p.hp -= hpLost;
  fx.gatesUsed++;
  fx.gatesStage = gates.stage;
  fx.gatesTurns = data.balance.gates.turns;
  s.log.push({ type: 'gates', stage: gates.stage, hpLost, chakra: gates.chakraCost });
  checkPlayerCloak(s, data);
}

/** Expansão (escolha grátis): vale já nesta rodada, que conta na duração. */
function activateExpansion(s: BattleState, data: GameData): void {
  const cfg = data.balance.expansion;
  s.player.chakra -= cfg.chakraCost;
  s.playerFx.expansionTurns = cfg.turns;
  s.log.push({ type: 'expansion', chakra: cfg.chakraCost });
}

/** Esforço (comum, escolha grátis): +taijutsu/ninjutsu/genjutsu já nesta rodada, que conta na duração. */
function activateEffort(s: BattleState, data: GameData): void {
  const cfg = effortConfig(s.player, data);
  s.player.chakra -= data.balance.effort.chakraCost;
  s.playerFx.effortUsed++;
  s.playerFx.effortTurns = cfg.turns;
  s.log.push({ type: 'effort', bonus: cfg.offenseBonus });
}

/** Fera de quatro patas (Inuzuka, escolha grátis): vale já nesta rodada, que conta na duração. */
function activateBeast(s: BattleState, data: GameData): void {
  const cfg = beastConfig(s.player, data);
  s.player.chakra -= cfg.chakraCost;
  s.playerFx.beastUsed++;
  s.playerFx.beastTurns = cfg.turns;
  s.log.push({ type: 'beast', chakra: cfg.chakraCost });
}

/** Punho Bêbado (prodígio, escolha grátis): vale já nesta rodada, que conta na duração. */
function activateDrunkenFist(s: BattleState, data: GameData): void {
  s.playerFx.drunkenUsed++;
  s.playerFx.drunkenTurns = data.balance.drunkenFist.turns;
  s.log.push({ type: 'drunkenFist' });
}

/** Praga (Aburame, escolha grátis): vale já nesta rodada, que conta na duração. */
function activatePlague(s: BattleState, data: GameData): void {
  const cfg = data.balance.plague;
  s.player.chakra -= cfg.chakraCost;
  s.playerFx.plagueUsed++;
  s.playerFx.plagueTurns = cfg.turns;
  s.log.push({ type: 'plague', chakra: cfg.chakraCost });
}

/**
 * Devorar: % do HP máximo do vilão por inseto, pelo maior degrau da razão ninjutsu base do Aburame ÷
 * resistência física do vilão (+`pctBonus` no despertar do nível 7).
 */
export function devourPct(s: BattleState, data: GameData): number {
  const resistance = s.villain.def.resistance.physical;
  const ratio = resistance > 0 ? s.player.offense.ninjutsu / resistance : Infinity;
  const pct = data.balance.devour.table.reduce((best, step) => (ratio >= step.ratio ? Math.max(best, step.pct) : best), 0);
  const aw = data.balance.awakening.aburame.devour;
  return pct + aw.levels.filter((level) => awakened(s.player, level)).length * aw.pctBonus;
}

/** Devorar: dano direto que os insetos presos causariam agora. */
export function devourPreview(
  s: BattleState,
  data: GameData,
): { insects: number; pct: number; damage: number; kept: number; chakra: number } {
  const cfg = data.balance.devour;
  const insects = s.villain.insects;
  const pct = devourPct(s, data);
  const chakraPct = cfg.chakraTable.reduce((best, step) => (insects >= step.insects ? Math.max(best, step.pct) : best), 0);
  return {
    insects,
    pct,
    damage: Math.floor(pct * insects * s.villain.def.hp),
    kept: Math.floor(insects * cfg.keepPct),
    // Só sai o chakra que o vilão tem.
    chakra: Math.min(s.villain.chakra, Math.floor(s.villain.def.chakra * chakraPct)),
  };
}

/**
 * Devorar (Aburame, técnica de ninjutsu): o dano direto (sem resistência) usa todos os insetos presos; depois,
 * `keepPct` deles continua no vilão. Absorve chakra do vilão para o Aburame pela quantidade de insetos usados.
 */
function devour(s: BattleState, data: GameData): void {
  const { insects, pct, damage, kept, chakra } = devourPreview(s, data);
  payChakra(s.player, techniqueCost(s, data.techniquesById[DEVOUR]!, data));
  s.villain.insects = kept;
  // O Devorar conta como ataque da colônia: os insetos que ficam não se soltam nesta rodada.
  s.playerFx.swarmHit = true;
  s.villain.chakra -= chakra;
  const gained = Math.min(s.player.maxChakra - s.player.chakra, chakra);
  s.player.chakra += gained;
  s.log.push({ type: 'devour', insects, pct, damage, kept, chakra, gained });
  if (damage > 0) hurtVillain(s, damage);
}

/**
 * Transmissão mental (Yamanaka, escolha grátis): rola o acerto de genjutsu contra o vilão que carrega
 * um golpe. Pegou: o golpe se perde (o chakra já foi gasto) e o vilão perde a vez.
 */
function mindTransmission(s: BattleState, rng: Rng, data: GameData): void {
  const v = s.villain;
  const techniqueId = v.charging!;
  s.player.chakra -= data.balance.transmission.chakraCost;
  s.playerFx.transmissionUsed++;
  const p = playerGenjutsuHitChance(s, data);
  const success = playerRoll(s, () => chance(p, rng), (ok) => (ok ? 1 : 0));
  s.log.push({ type: 'transmission', chance: p, success, techniqueId });
  if (!success) return;
  v.charging = null;
  v.intent = null;
  v.disrupted = true;
}

/** A Cópia pode ser feita junto com a reação: Sharingan ativo, chakra e técnica copiável vindo. */
export function canCopyIncoming(s: BattleState, data: GameData): boolean {
  const incoming = s.pending?.incoming;
  if (!incoming || incoming.attacker !== 'villain' || !sharinganActive(s)) return false;
  const id = copyTechniqueId(s.villain.def.id, incoming.techniqueId);
  return Boolean(data.techniquesById[id]) && id !== s.playerFx.copied && s.player.chakra >= data.balance.copy.chakraCost + reservedChakra(s, 'player', data);
}

/** Cópia (Uchiha): paga o chakra e gira a chance do Sharingan; pegou, a técnica fica até o fim da luta. */
function attemptCopy(s: BattleState, techniqueId: string, rng: Rng, data: GameData): void {
  payChakra(s.player, data.balance.copy.chakraCost);
  const p = copyChance(s, data);
  const success = playerRoll(s, () => chance(p, rng), (ok) => (ok ? 1 : 0));
  s.log.push({ type: 'copy', chance: p, success, techniqueId });
  if (success) s.playerFx.copied = techniqueId;
}

/** Selamento (Uzumaki): a técnica sai da roleta do vilão; um golpe carregado selado se perde. */
function sealTechnique(s: BattleState, data: GameData): void {
  const v = s.villain;
  const techniqueId = sealTarget(s)!;
  const aw = data.balance.awakening.uzumaki.seal;
  const turns = awakened(s.player, aw.level) ? aw.turns : data.balance.seal.turns;
  s.player.chakra -= data.balance.seal.chakraCost;
  s.playerFx.sealUsed++;
  const charged = v.charging === techniqueId;
  v.charging = null;
  v.sealed = { techniqueId, turns };
  // Sem a técnica selada, o vilão sorteia outra ação.
  v.intent = null;
  s.log.push({ type: 'seal', techniqueId, turns, charged });
}

/** O vilão está preso pela Imitação de Sombra (libera o Enforcamento). */
export function shadowHeld(s: BattleState): boolean {
  return heldBy(s, 'shadowImitation');
}

/** O vilão está preso pela técnica `source`. */
export function heldBy(s: BattleState, source: string): boolean {
  return s.villain.fx.debilitated?.source === source;
}

/**
 * Enforcamento por Sombra (Nara): força do controle × `damagePerStrength` + ninjutsu − resistência física
 * usada pelo vilão (+1 de força no despertar do nível 7). Sem acerto nem crítico; o vilão segue preso.
 */
export function shadowStrangleDamage(s: BattleState, data: GameData, tech?: TechniqueDef): number {
  const source = tech?.strangleHold ?? 'shadowImitation';
  const hold = s.villain.fx.debilitated;
  if (!hold || !heldBy(s, source)) return 0;
  const aw = data.balance.awakening.nara.strangle;
  const naraBonus = source === 'shadowImitation' && awakened(s.player, aw.level) ? aw.strengthBonus : 0;
  const strength = hold.strength + naraBonus;
  return computeDamage({
    baseDamage: Math.floor(strength * (tech?.strangleFactor ?? data.balance.shadowStrangle.damagePerStrength)),
    offense: effectiveOffense(s, 'ninjutsu', data),
    resistance: villainResistance(s, 'physical', data),
    fraction: guardFraction(s, 'villain', defaultGuard(s, 'villain'), 'physical', data, 'ninjutsu'),
    elementMult: 1,
    critMult: 1,
    extraMult: playerDamageMult(s, 'ninjutsu', data) * data.balance.control.vulnerableDamageMult,
  });
}

function shadowStrangle(s: BattleState, tech: TechniqueDef, data: GameData): void {
  const damage = shadowStrangleDamage(s, data, tech);
  payChakra(s.player, tech.chakraCost);
  s.log.push({ type: 'strangle', damage });
  hurtVillain(s, damage);
}

/** Vilão preso que perde a vez: Correntes de Chakra drenam o chakra dele. */
function heldVillainEffects(s: BattleState, data: GameData): void {
  const v = s.villain;
  const hold = v.fx.debilitated;
  if (!hold?.source) return;
  const drain = data.techniquesById[hold.source]?.holdChakraDrain ?? 0;
  if (drain > 0) {
    const amount = Math.min(v.chakra, drain);
    v.chakra -= amount;
    if (amount > 0) s.log.push({ type: 'chakraDrain', amount, source: 'chains' });
  }
}

/** Pílulas do clã (Akimichi): roleta pura das 3 pílulas; paga o HP (nunca abaixo de 1). */
function takePill(s: BattleState, rng: Rng, data: GameData): void {
  const cfg = data.balance.pills;
  const p = s.player;
  const pill = spin(
    cfg.options.map((o) => ({ label: o.id, weight: o.weight, value: o })),
    rng,
  ).slice.value;
  const hpLost = Math.max(0, Math.min(Math.floor(p.maxHp * pill.hpCostPct), p.hp - 1));
  p.hp -= hpLost;
  s.playerFx.pillsUsed++;
  s.playerFx.pill = pill.id;
  s.playerFx.pillTurns = cfg.turns;
  s.log.push({ type: 'pill', pill: pill.id, hpLost });
}

function useItem(s: BattleState, item: ConsumableId, data: GameData): void {
  const p = s.player;
  const cfg = data.balance.items;
  p.bag = { ...p.bag, [item]: p.bag[item] - 1 };
  switch (item) {
    case 'soldierPill': {
      const amount = Math.min(p.maxChakra - p.chakra, Math.floor(p.maxChakra * cfg.soldierPill.chakraPct));
      p.chakra += amount;
      s.log.push({ type: 'item', item, amount });
      return;
    }
    case 'medKit':
      clearNegatives(s.playerFx);
      s.log.push({ type: 'item', item, amount: 0 });
      return;
    case 'explosiveTag': {
      // Ignora resistência, não rola acerto e não permite reação.
      s.log.push({ type: 'item', item, amount: cfg.explosiveTag.damage });
      hurtVillain(s, cfg.explosiveTag.damage);
      return;
    }
    case 'smokeBomb':
      s.playerFx.dodge = { chance: 1, untilRound: s.round + 1, source: 'smokeBomb' };
      s.log.push({ type: 'item', item, amount: 0 });
      return;
  }
}

/** Confusão: a ação pode falhar; metade das falhas acerta o próprio lutador. Devolve true se falhou. */
function confusionFails(s: BattleState, side: Side, selfDamage: number, rng: Rng, data: GameData): boolean {
  const fx = fxOf(s, side);
  const cfg = data.balance.status.confusion;
  if (!fx.confused || !chance(cfg.failChance, rng)) return false;
  const selfHit = selfDamage > 0 && chance(cfg.selfHitShare, rng) ? selfDamage : 0;
  s.log.push({ type: 'confusionFail', side, selfHit });
  if (selfHit > 0) hurt(s, side, selfHit, data);
  return true;
}

/** Golpe confuso no próprio corpo: técnica + ataque contra a própria resistência física passiva. */
function selfHitDamage(s: BattleState, side: Side, tech: CombatTech, data: GameData): number {
  if (tech.type === 'genjutsu' || tech.baseDamage <= 0) return 0;
  const offense = side === 'player' ? effectiveOffense(s, tech.type, data) : villainOffense(s, tech.type);
  const resistance = side === 'player' ? playerResistance(s, 'physical', data) : villainResistance(s, 'physical', data);
  return computeDamage({
    baseDamage: tech.baseDamage,
    offense,
    resistance,
    fraction: data.balance.resistance.passive,
    elementMult: 1,
    critMult: 1,
  });
}

/**
 * Genjutsu (ou Imitação de Sombra): não tem crítico; se acertar, aplica o efeito mental. Ilusão de dano
 * (Uchiha) fere com a fórmula do genjutsu.
 * A única reação do vilão é Resistir (com a resistência mental; física contra a sombra).
 */
function playerMentalTechnique(s: BattleState, techId: string, rng: Rng, data: GameData): void {
  const p = s.player;
  const tech = playerTechnique(p, techId, data);
  payChakra(p, tech.chakraCost);
  if (confusionFails(s, 'player', 0, rng, data)) return;
  s.log.push({ type: 'declare', side: 'player', techniqueId: tech.id, attackType: tech.type, element: tech.element, chakra: tech.chakraCost });
  if (tech.type === 'genjutsu' && genjutsuImmune(s, 'villain', data)) {
    s.log.push({ type: 'genjutsuImmune', target: 'villain' });
    return;
  }
  const hitP = playerGenjutsuHitChance(s, data, techId);
  const outcome = playerRoll(s, () => rollHit(hitP, 0, rng), (o) => HIT_RANK[o]);
  s.log.push({
    type: 'attack',
    side: 'player',
    techniqueId: tech.id,
    attackType: tech.type,
    outcome,
    damage: outcome === 'miss' ? 0 : illusionDamage(s, techId, data),
    elementMult: 1,
    hitChance: hitP,
    critChance: 0,
    chakra: tech.chakraCost,
  });
  if (outcome === 'miss') return;
  if (isIllusion(tech)) {
    // O dano vem antes do efeito: quem acorda com a dor não volta a dormir por ele.
    hurtVillain(s, illusionDamage(s, techId, data));
    if (s.status !== 'ongoing') return;
  }
  const effect = tech.mental;
  if (effect) applyMental(s, 'villain', effect, playerMentalStrength(s, techId, data), data, techId);
}

/**
 * Dano da ilusão (Uchiha): base + poder de genjutsu (status efetivo e Sharingan) − resistência mental
 * usada pelo vilão, × pavor do jogador e vulnerabilidade de quem perdeu a vez. Sem crítico.
 */
export function illusionDamage(s: BattleState, techniqueId: string, data: GameData): number {
  const tech = playerTechnique(s.player, techniqueId, data);
  if (!isIllusion(tech)) return 0;
  const sharingan = activeSharingan(s, data)?.genjutsuPower ?? 0;
  const vulnerable = isControlled(s.villain.fx) ? data.balance.control.vulnerableDamageMult : 1;
  const fear = s.playerFx.feared ? data.balance.status.fear.damageMult : 1;
  return computeDamage({
    baseDamage: tech.baseDamage,
    offense: effectiveOffense(s, 'genjutsu', data) + sharingan,
    resistance: villainResistance(s, 'mental', data),
    fraction: guardFraction(s, 'villain', defaultGuard(s, 'villain'), 'mental', data),
    elementMult: 1,
    critMult: 1,
    extraMult: vulnerable * fear,
  });
}

/** Um golpe do jogador contra o vilão. Devolve o resultado e o dano causado. */
function playerStrike(
  s: BattleState,
  tech: CombatTech,
  techniqueId: string,
  damageFactor: number,
  chakra: number,
  guard: Guard,
  rng: Rng,
  data: GameData,
): { outcome: HitOutcome; dealt: number } {
  const { balance } = data;
  const hitP = playerHitChance(s, tech, data);
  const critP = techCritChance(s, tech, hitP, data);
  const outcome = playerRoll(s, () => rollHit(hitP, critP, rng), (o) => HIT_RANK[o]);
  s.playerFx.focusArmed = false;
  const critMult = outcome === 'crit' ? balance.crit.multiplier : 1;
  // Punho Bêbado: cada golpe de taijutsu que acerta gira a roleta de dano.
  let drunk = 1;
  if (outcome !== 'miss' && s.playerFx.drunkenTurns > 0 && tech.type === 'taijutsu') {
    const mults = balance.drunkenFist.mults;
    drunk = mults[Math.min(mults.length - 1, Math.floor(rng() * mults.length))]!;
    s.log.push({ type: 'drunkenRoll', mult: drunk });
  }
  const { damage, elementMult } = strikeDamage(s, 'player', tech, guard, critMult, damageFactor * drunk, data);
  s.log.push({
    type: 'attack',
    side: 'player',
    techniqueId,
    attackType: tech.type,
    outcome,
    damage: outcome === 'miss' ? 0 : damage,
    elementMult,
    hitChance: hitP,
    critChance: critP,
    chakra,
  });
  if (outcome === 'miss') return { outcome, dealt: 0 };
  return { outcome, dealt: hurtVillain(s, shieldAbsorb(s, 'villain', damage, tech, rng, data)) };
}

function playerAttack(s: BattleState, techId: string, rng: Rng, data: GameData): void {
  const { balance } = data;
  const p = s.player;
  const v = s.villain;
  const fx = s.playerFx;
  const base = playerCombatTech(s, techId, data);
  payChakra(p, base.chakraCost);

  if (confusionFails(s, 'player', selfHitDamage(s, 'player', base, data), rng, data)) return;

  // Clones das Sombras: o ataque principal sai inteiro e cada clone repete os golpes com 35% do dano.
  let tech = base;
  let clones = 0;
  if (fx.clonesArmed) {
    fx.clonesArmed = false;
    clones = shadowClonesCount(p, data);
    tech = { ...base, hits: base.hits * (1 + clones) };
  }
  const cloneFactor = balance.shadowClones.damagePct;
  const factorAt = (i: number) => (i < base.hits ? 1 : cloneFactor);

  s.log.push({ type: 'declare', side: 'player', techniqueId: tech.id, attackType: tech.type, element: tech.element, chakra: tech.chakraCost });
  // Reação do vilão: disputa e barreira usam a técnica inteira (com os clones já aplicados, dano médio por golpe).
  const incoming: IncomingAttack = { attacker: 'player', techniqueId: tech.id, type: tech.type, element: tech.element, hits: tech.hits, charged: false };
  const avgFactor = (1 + clones * cloneFactor) / (1 + clones);
  const reactionTech = clones === 0 ? tech : { ...tech, baseDamage: Math.max(1, Math.floor(tech.baseDamage * avgFactor)) };
  const reaction = performReaction(s, 'player', reactionTech, false, chooseVillainReaction(s, incoming, rng, data), rng, data);
  if (reaction.kind === 'resolved' || s.status !== 'ongoing') return;

  // Ataque múltiplo: cada golpe rola o próprio acerto e crítico; um erro não para os seguintes.
  let anyHit = false;
  for (let i = 0; i < tech.hits && s.status === 'ongoing'; i++) {
    const { outcome, dealt } = playerStrike(s, tech, tech.id, factorAt(i), i === 0 ? tech.chakraCost : 0, reaction.guard, rng, data);
    if (s.status !== 'ongoing') return;
    if (outcome === 'miss') continue;
    anyHit = true;
    kekkeiGenkaiHit(s, techId, dealt, data);
    // Colônia (Aburame): cada golpe do Enxame que acerta prende insetos no vilão (o dobro no crítico e na Praga).
    if (p.passive === 'hive' && data.techniquesById[techId]?.line === 'swarm') addInsects(s, insectsPerHit(s, outcome === 'crit', data), data);
    // Selo dos Pontos Vitais e 64 Palmas: drenam o chakra do vilão.
    const drain = data.techniquesById[techId]?.chakraDrain ?? 0;
    if (drain > 0) {
      const amount = Math.min(v.chakra, drain);
      v.chakra -= amount;
      if (amount > 0) s.log.push({ type: 'chakraDrain', amount, source: 'seal' });
    }
    // Cobra: um golpe que acerta envenena (ou faz o veneno crescer).
    const bonus = snakePoisonBonus(p, data);
    if (bonus !== null) applyPoison(s, 'villain', bonus, data);
    applyElementalHit(s, 'villain', tech.element, outcome, data, rng);
    applyOnHit(s, 'villain', tech, rng, data);
  }

  // Sapo: um ataque com ao menos um golpe que acerta (vários golpes ou clones contam uma vez) causa dano verdadeiro.
  if (anyHit && s.status === 'ongoing') {
    const damage = toadTrueDamage(p, v.def.hp, data);
    if (damage > 0) {
      s.log.push({ type: 'toad', damage });
      hurtVillain(s, damage);
      if (s.status !== 'ongoing') return;
    }
  }

  // Dupla (Inuzuka): depois de um ataque que acerta, o cão pode atacar também.
  if (anyHit && s.status === 'ongoing' && p.passive === 'duo') {
    const cfg = balance.passives.duo;
    if (chance(s.playerFx.beastTurns > 0 ? balance.beast.duoChance : cfg.chance, rng)) {
      const dog: CombatTech = {
        id: DOG_ATTACK,
        type: 'taijutsu',
        element: null,
        baseDamage: Math.floor(tech.baseDamage * (awakened(p, balance.awakening.inuzuka.duo.level) ? balance.awakening.inuzuka.duo.damagePct : cfg.damagePct)),
        hits: 1,
        chakraCost: 0,
      };
      playerStrike(s, dog, DOG_ATTACK, 1, 0, reaction.guard, rng, data);
    }
  }
}

// ---------------------------------------------------------------------------
// Vilão

/** Técnicas que o vilão pode usar no turno: chakra suficiente, condição de HP (cura); barreira sem escudo ativo. */
function villainOptions(s: BattleState): VillainTechnique[] {
  const v = s.villain;
  return v.def.techniques.filter(
    (t) =>
      t.id !== v.sealed?.techniqueId &&
      (!isBarrier(t) || !v.fx.shield) &&
      t.chakraCost <= v.chakra &&
      (t.useBelowHpPct === undefined || v.hp < v.def.hp * t.useBelowHpPct),
  );
}

/** Sorteia a próxima ação do vilão pelos pesos, entre as que ele pode usar. */
function rollIntent(s: BattleState, rng: Rng): VillainIntent {
  const options = villainOptions(s);
  if (options.length === 0) return { kind: 'rest' };
  const tech = spin(
    options.map((t) => ({ label: t.id, weight: t.weight, value: t })),
    rng,
  ).slice.value;
  return { kind: 'technique', id: tech.id };
}

/** Uma ação do vilão. Devolve true se a rodada parou esperando a reação do jogador. */
function villainAction(s: BattleState, rng: Rng, data: GameData, react?: ReactionPolicy): boolean {
  const v = s.villain;

  // Golpe carregado anunciado na vez anterior: sai agora.
  if (v.charging) {
    const tech = villainTech(s, v.charging);
    v.charging = null;
    v.intent = null;
    s.log.push({ type: 'chargeRelease', techniqueId: tech.id });
    return villainAttack(s, tech, true, 0, rng, data, react);
  }

  // A intenção sorteada antes vale se ainda puder ser usada (o tormento pode ter drenado o chakra).
  const options = villainOptions(s);
  const planned = v.intent;
  v.intent = null;
  const plannedId = planned?.kind === 'technique' ? planned.id : null;
  const stillValid = planned !== null && (plannedId ? options.some((t) => t.id === plannedId) : options.length === 0);
  const intent = stillValid ? planned : rollIntent(s, rng);
  if (intent.kind === 'rest') {
    const gained = Math.min(v.def.chakra - v.chakra, restChakraFor(v.def.chakra, data));
    v.chakra += gained;
    s.log.push({ type: 'villainRest', chakra: gained });
    return false;
  }
  const tech = villainTech(s, intent.id);
  v.chakra -= tech.chakraCost;

  if (isBarrier(tech)) {
    raiseShield(s, 'villain', tech, villainTechElement(v.def, tech), tech.chakraCost, data);
    return false;
  }
  if (tech.healPct) {
    if (confusionFails(s, 'villain', 0, rng, data)) return false;
    s.log.push({ type: 'villainHeal', techniqueId: tech.id, healed: heal(s, 'villain', tech.healPct) });
    return false;
  }
  if (v.def.behavior?.charged === tech.id) {
    v.charging = tech.id;
    s.log.push({ type: 'charge', techniqueId: tech.id, chakra: tech.chakraCost });
    return false;
  }
  return villainAttack(s, tech, false, tech.chakraCost, rng, data, react);
}

/**
 * Ataque do vilão até a reação do jogador. Genjutsu só admite Resistir. Com a interface escolhendo
 * (`interactive`) e mais de uma reação possível, guarda o ataque em `pending` e devolve true.
 */
function villainAttack(
  s: BattleState,
  tech: VillainTechnique,
  charged: boolean,
  chakra: number,
  rng: Rng,
  data: GameData,
  react?: ReactionPolicy,
): boolean {
  const fx = s.playerFx;
  const combat = villainCombatTech(s, tech, data);
  if ((tech.type === 'taijutsu' || tech.type === 'ninjutsu') && tech.baseDamage > 0) s.villain.lastTechnique = tech.id;

  if (confusionFails(s, 'villain', selfHitDamage(s, 'villain', combat, data), rng, data)) return false;
  s.log.push({ type: 'declare', side: 'villain', techniqueId: tech.id, attackType: tech.type, element: combat.element, chakra });

  // Esquiva preparada (Bomba de fumaça): vale para o próximo ataque recebido.
  if (fx.dodge) {
    const dodge = fx.dodge;
    fx.dodge = null;
    if (chance(dodge.chance, rng)) {
      s.log.push({ type: 'dodge', source: dodge.source });
      return false;
    }
  }

  if (tech.type === 'genjutsu') {
    villainGenjutsu(s, tech, chakra, rng, data);
    return false;
  }

  const incoming: IncomingAttack = { attacker: 'villain', techniqueId: tech.id, type: tech.type, element: combat.element, hits: combat.hits, charged };
  const options = playerReactionOptions(s, incoming, data);
  let choice: ReactionChoice | 'passive';
  if (options.length === 0) choice = 'passive';
  else if (react) choice = react(s, incoming, options, data);
  else if (s.options.interactive && options.length > 1) {
    s.pending = { incoming, options, chakra };
    return true;
  } else choice = 'resist';
  resolveVillainAttack(s, tech, charged, chakra, choice, rng, data);
  return false;
}

/** Genjutsu do vilão: sem dano; o ataque de genjutsu dele contra a resistência mental usada pelo jogador. */
function villainGenjutsu(s: BattleState, tech: VillainTechnique, chakra: number, rng: Rng, data: GameData): void {
  const { balance } = data;
  if (genjutsuImmune(s, 'player', data)) {
    s.log.push({ type: 'genjutsuImmune', target: 'player' });
    return;
  }
  s.log.push({ type: 'reaction', side: 'player', kind: canReact(s, 'player') ? 'resist' : 'passive', techniqueId: null, chakra: 0 });
  const mindReading = mindReadingPenalty(s.player, data);
  // O Byakugan vê através das ilusões.
  const byakugan = byakuganActive(s) ? balance.dojutsu.byakugan.genjutsuHitPenalty : 0;
  const penalty = stunPenalty(s.villain.fx, data) + mindReading + byakugan;
  const power = villainOffense(s, 'genjutsu');
  const defense = playerMentalDefense(s, data);
  const hitP = clamp(genjutsuHitChance(power, defense, balance.genjutsuHit) - penalty, 0, 1) * controlChanceMult(s.playerFx);
  const outcome = rollHit(hitP, 0, rng);
  s.log.push({
    type: 'attack',
    side: 'villain',
    techniqueId: tech.id,
    attackType: 'genjutsu',
    outcome,
    damage: 0,
    elementMult: 1,
    hitChance: hitP,
    critChance: 0,
    chakra,
  });
  if (outcome !== 'miss') applyMental(s, 'player', 'prison', mentalStrength(power, defense, tech.mentalStrength ?? 1, 'prison', data), data);
}

/** Resolve o ataque do vilão com a reação do jogador já escolhida. */
function resolveVillainAttack(
  s: BattleState,
  tech: VillainTechnique,
  charged: boolean,
  chakra: number,
  choice: ReactionChoice | 'passive',
  rng: Rng,
  data: GameData,
): void {
  const combat = villainCombatTech(s, tech, data);
  const reaction = performReaction(s, 'villain', combat, charged, choice, rng, data);
  if (reaction.kind === 'resolved' || s.status !== 'ongoing') return;
  // Ataque múltiplo: cada golpe rola o próprio acerto e crítico; um erro não para os seguintes.
  for (let i = 0; i < combat.hits && s.status === 'ongoing'; i++) {
    villainStrike(s, combat, charged, i === 0 ? chakra : 0, reaction.guard, rng, data);
  }
}

function villainStrike(
  s: BattleState,
  tech: CombatTech,
  charged: boolean,
  chakra: number,
  guard: Guard,
  rng: Rng,
  data: GameData,
): HitOutcome {
  const v = s.villain;
  const { balance } = data;
  const p = s.player;
  const fx = s.playerFx;
  const passive = v.def.passive;

  const mindReading = mindReadingPenalty(p, data);
  const penalty = stunPenalty(v.fx, data) + mindReading;
  const hitP = hitChance(tech.accuracy, -penalty, balance.hit);
  const scalpelCrit = passive?.kind === 'scalpel' ? passive.critBonus : 0;
  // Golpe carregado não pode ser crítico.
  const critP = charged ? 0 : critChance(v.def.critBonus + scalpelCrit, balance.crit, hitP);
  let outcome: HitOutcome;
  if (v.fx.guaranteedCrit && !charged) {
    v.fx.guaranteedCrit = false;
    s.log.push({ type: 'guaranteedCrit', side: 'villain' });
    outcome = 'crit';
  } else {
    outcome = rollHit(hitP, critP, rng);
  }
  const bleedMult = tech.blade && fx.bleeding ? balance.status.bleed.bladeDamageMult : 1;
  const chargedMult = charged ? balance.charged.damageMult : 1;
  const critMult = outcome === 'crit' ? balance.crit.multiplier : 1;
  let { damage, elementMult } = strikeDamage(s, 'villain', tech, guard, critMult, bleedMult * chargedMult, data);
  if (outcome !== 'miss') {
    // Sharingan ativo: chance de ler o movimento e reduzir o dano.
    const sharingan = activeSharingan(s, data);
    if (sharingan && chance(sharingan.readChance, rng)) {
      const reduced = Math.max(1, Math.floor(damage * balance.dojutsu.sharingan.readDamageFactor));
      s.log.push({ type: 'movementReading', damageBefore: damage, damage: reduced });
      damage = reduced;
    }
  }
  s.log.push({
    type: 'attack',
    side: 'villain',
    techniqueId: tech.id,
    attackType: tech.type,
    outcome,
    damage: outcome === 'miss' ? 0 : damage,
    elementMult,
    hitChance: hitP,
    critChance: critP,
    chakra,
  });
  if (outcome === 'miss') return outcome;

  const taken = hurtPlayer(s, shieldAbsorb(s, 'player', damage, tech, rng, data), data);
  if (s.status !== 'ongoing') return outcome;
  // Armadura de Vapor: quem bate com taijutsu se queima.
  if (fx.steamArmorTurns > 0 && tech.type === 'taijutsu') {
    // Mínimo 1 quando o golpe causou dano.
    const hitDamage = Math.max(taken, damage);
    const burned = hitDamage > 0 ? Math.max(1, Math.floor(hitDamage * data.balance.kekkeiGenkai.steamArmor.reflectPct)) : 0;
    if (burned > 0) {
      s.log.push({ type: 'steamBurn', damage: burned });
      hurtVillain(s, burned);
      if (s.status !== 'ongoing') return outcome;
    }
  }
  // Cobra do Orochimaru: acertos envenenam.
  if (passive?.kind === 'insane') applyPoison(s, 'player', passive.snakeBonus, data);
  // Sangramento: crítico de espada ou do bisturi, ou todo acerto (Kabuto na passiva cruel, último suspiro do Zabuza).
  const bleedOnHit = (passive?.kind === 'scalpel' && passive.bleedOnHit) || (passive?.kind === 'mist' && v.lastStand);
  const bleedOnCrit = tech.blade === 'sword' || passive?.kind === 'scalpel';
  if (bleedOnHit || (bleedOnCrit && outcome === 'crit')) applyBleed(s, 'player');
  applyElementalHit(s, 'player', tech.element, outcome, data, rng);
  return outcome;
}

/** Madeira: cura parte do dano causado e desfaz o manto de chakra do vilão. */
function kekkeiGenkaiHit(s: BattleState, techId: string, dealt: number, data: GameData): void {
  const tech = data.techniquesById[techId];
  if (!tech?.kekkeiGenkai) return;
  const steal = Math.floor(dealt * (tech.lifestealPct ?? 0));
  if (steal > 0) {
    const healed = Math.min(s.player.maxHp - s.player.hp, steal);
    s.player.hp += healed;
    if (healed > 0) s.log.push({ type: 'lifesteal', hp: healed });
  }
  if (tech.kekkeiGenkai === 'wood' && s.villain.fx.cloakTurns > 0) {
    s.villain.fx.cloakTurns = 0;
    s.log.push({ type: 'cloakSuppressed' });
  }
}

/** HP 0: usa a Vontade do Fogo (restauração total, limpa os efeitos negativos) ou encerra a luta. */
function handleKnockout(s: BattleState): void {
  const p = s.player;
  if (s.options.allowRevive && p.revives > 0) {
    p.revives--;
    p.revivesUsed++;
    p.hp = p.maxHp;
    p.chakra = p.maxChakra;
    clearNegatives(s.playerFx);
    s.log.push({ type: 'revive', revivesLeft: p.revives });
    return;
  }
  finish(s, 'lost');
}
