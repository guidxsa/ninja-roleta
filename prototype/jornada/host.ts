// O que a Jornada precisa do resto do protótipo (main.ts): armazenamento, preferências, perfil e som.
import type { JRun } from '../../src/core/jornada/run';
import type { JBattle } from '../../src/core/jornada/types';
import type { JornadaReach } from '../../src/state/profile';
import type { KeyValueStorage } from '../../src/state/runHistory';
import type { Mood } from '../audio';

export interface JornadaHost {
  storage: KeyValueStorage;
  /** Modo instantâneo ligado (animações curtas). */
  instant: () => boolean;
  /** Minijogos de tempo na variante sem pressa (escolha guardada; o menos movimento do aparelho também liga). */
  calmGames: () => boolean;
  setCalmGames: (on: boolean) => void;
  /** Seed fixa do `?seed=` (uma vez); sem ela, sorteia. */
  nextSeed: () => number;
  /** Conquistas liberadas no perfil. */
  unlocked: () => ReadonlySet<string>;
  /** Libera conquistas no perfil e mostra o aviso. */
  unlock: (ids: string[]) => void;
  mood: (m: Mood) => void;
  /** Pergunta o nome do jogador se ainda não perguntou (uma vez, no perfil). */
  /** O Ninja Experiente da Campanha já foi liberado (vitória no Aventureiro da Campanha; sincroniza com o histórico). */
  campaignExpertOpen: () => boolean;
  ensurePlayerName: () => Promise<void>;
  /** Nome do jogador ('' = não informou). */
  playerName: () => string;
  /** Relíquias que apareceram: entram na coleção do perfil. */
  discoverRelics: (ids: readonly string[]) => void;
  /** A run começou ou foi retomada: o modo vira o último jogado (o Registro aberto no Portão começa nele). */
  played?: (entry: 'story' | 'path') => void;
  /** Liga a Ficha do cabeçalho para a run em andamento (null = sem run). */
  setSheet: (open: (() => void) | null) => void;
  /** Recorde do modo infinito do Caminho Ninja (null = nenhum). */
  jornadaRecord: () => JornadaReach | null;
  /**
   * Grava a run no histórico da Jornada (`abandoned`: trocada por outra antes de acabar) e, no Caminho Ninja, até onde
   * chegou; devolve se bateu o recorde.
   */
  recordJornada: (run: JRun, abandoned?: boolean) => boolean;
  /** Uma luta encerrada no Livro Bingo da Jornada (`won` como no fim da luta: a lição do sino conta como vitória). */
  noteFight: (battle: JBattle, won: boolean) => void;
  /** As conquistas mais recentes do perfil, da mais nova para a mais antiga (dias desde que saíram). */
  /** `onlyJornada`: só as conquistas da Jornada (a entrada da Jornada); sem ele, todas (o Início). */
  recentAchievements: (limit: number, onlyJornada?: boolean) => { id: string; name: string; desc: string; days: number }[];
  /** Aviso curto (toast). */
  notify: (text: string, icon?: string) => void;
}
