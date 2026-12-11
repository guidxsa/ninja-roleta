// Árvore de talentos (docs/jornada/talentos.md): reinicia a cada run; alguns nós liberam pelo estágio da
// história e outros só depois de um objetivo da conta (uma conquista). Ramos podem bifurcar (escolha exclusiva)
// e alguns talentos sobem de nível; a maioria é única.
import type { Element } from '../types';
import type { FighterMods } from './types';

export interface TalentNode {
  id: string;
  /** Personagem dono da árvore. */
  owner: string;
  branch: string;
  /** Linha no ramo (1 = raiz). Sem `requires`, o nó pede o da linha anterior do mesmo ramo. */
  tier: number;
  /** Posição na linha (−1 esquerda, 0 centro, 1 direita). */
  col?: -1 | 0 | 1;
  cost: number;
  /** Nós que liberam este (basta um, no nível 1). Obrigatório depois de uma bifurcação. */
  requires?: string[];
  /**
   * Talento de combinação (v0.71.0): pede **todos** estes nós, de ramos diferentes (a junção de cada um). O nó pertence
   * ao primeiro ramo (`branch`) e aparece também no pé do outro.
   */
  requiresAll?: string[];
  /** Com `requiresAll`: basta este número dos nós pedidos (o centro da árvore em raízes pede 2 de 3 confluências). */
  requiresCount?: number;
  /** Escolha exclusiva: com um destes aprendido, este fica fechado. */
  excludes?: string[];
  /** Estágio (índice) a partir do qual o ramo abre na História. */
  fromStage?: number;
  /** Conquista da conta que libera o nó de vez. */
  account?: string;
  learn?: string;
  /** Técnica aprendida conforme o elemento sorteado do protagonista (ramo Elemento do Comum). */
  learnByElement?: Partial<Record<Element, string>>;
  mods?: Partial<FighterMods>;
  /** Bônus em toda a equipe (protagonista incluído). */
  teamMods?: Partial<FighterMods>;
  /** HP máximo a mais dos suportes (fração). */
  allyHpPct?: number;
  /** XP ganho × este valor (Determinação). */
  xpMult?: number;
  /** Só existe para quem tem este elemento (principal ou segundo): fica escondido sem ele. */
  requiresElement?: Element;
  /** Nível máximo. Sem o campo, o talento é único. */
  maxRank?: number;
  /** Custo de cada nível acima do 1 (padrão: `cost`). */
  rankCost?: number;
  /** Bônus de cada nível acima do 1. */
  rankMods?: Partial<FighterMods>;
  /**
   * Nó dado pela história (v0.67.0): entra carimbado, sem custo, quando o marco acontece (a técnica é conhecida ou a run
   * tem a marca). Antes disso, "vem pela história". Os níveis acima do 1 continuam pagos.
   */
  grantedBy?: { technique?: string; flag?: string };
  /** Talento final do ramo (o avançado, na árvore em raízes): caro e que muda o estilo de jogo. */
  capstone?: boolean;
  /** Centro da árvore em raízes: o talento que junta as confluências. */
  center?: boolean;
}

export interface TalentContext {
  owned: readonly string[];
  /** Nível dos talentos aprendidos (sem entrada: nível 1). */
  ranks?: Readonly<Record<string, number>>;
  points: number;
  stageIndex: number;
  /** Conquistas liberadas no perfil. */
  unlocked: ReadonlySet<string>;
  /** Elementos do protagonista (principal e segundo). */
  elements?: readonly (Element | null)[];
}

export type TalentState = 'owned' | 'upgradable' | 'maxed' | 'available' | 'noPoints' | 'locked' | 'excluded' | 'stageLocked' | 'storyLocked' | 'accountLocked' | 'hidden';

export const talentMaxRank = (node: TalentNode) => node.maxRank ?? 1;
export const talentRankCost = (node: TalentNode) => node.rankCost ?? node.cost;
export const talentRank = (node: TalentNode, ctx: Pick<TalentContext, 'owned' | 'ranks'>) => (ctx.owned.includes(node.id) ? (ctx.ranks?.[node.id] ?? 1) : 0);

/** Nós que liberam este: os de `requires`, ou o da linha anterior do mesmo ramo. */
export function talentRequirements(node: TalentNode, nodes: readonly TalentNode[]): string[] {
  if (node.requiresAll) return node.requiresAll;
  if (node.requires) return node.requires;
  return nodes.filter((n) => n.owner === node.owner && n.branch === node.branch && n.tier === node.tier - 1).map((n) => n.id);
}

export function talentState(node: TalentNode, nodes: readonly TalentNode[], ctx: TalentContext): TalentState {
  if (node.requiresElement && !ctx.elements?.includes(node.requiresElement)) return 'hidden';
  if (ctx.owned.includes(node.id)) {
    const rank = talentRank(node, ctx);
    if (talentMaxRank(node) === 1) return 'owned';
    if (rank >= talentMaxRank(node)) return 'maxed';
    return ctx.points >= talentRankCost(node) ? 'upgradable' : 'owned';
  }
  // Nó da história que ainda não chegou: não se compra (a sincronização da run o carimba no marco).
  if (node.grantedBy) return 'storyLocked';
  if (node.account && !ctx.unlocked.has(node.account)) return 'accountLocked';
  if (node.fromStage !== undefined && ctx.stageIndex < node.fromStage) return 'stageLocked';
  if (node.excludes?.some((id) => ctx.owned.includes(id))) return 'excluded';
  if (node.requiresAll) {
    if (requiresAllMet(node, ctx.owned) < requiresAllNeeds(node)) return 'locked';
  } else {
    const reqs = talentRequirements(node, nodes);
    if (reqs.length && !reqs.some((id) => ctx.owned.includes(id))) return 'locked';
  }
  return ctx.points >= node.cost ? 'available' : 'noPoints';
}

/** Quantos dos nós pedidos por `requiresAll` o talento precisa (todos, ou `requiresCount`). */
export const requiresAllNeeds = (node: TalentNode) => node.requiresCount ?? node.requiresAll?.length ?? 0;
/** Quantos dos nós pedidos por `requiresAll` já foram aprendidos. */
export const requiresAllMet = (node: TalentNode, owned: readonly string[]) => (node.requiresAll ?? []).filter((id) => owned.includes(id)).length;

/** O mesmo contexto com pontos de sobra: o que daria para comprar sem olhar o custo. */
export const talentContextOpen = (ctx: TalentContext): TalentContext => ({ ...ctx, points: Infinity });

/** Dá para aprender (ou subir o nível) agora. */
export function canBuyTalent(node: TalentNode, nodes: readonly TalentNode[], ctx: TalentContext): boolean {
  const st = talentState(node, nodes, ctx);
  return st === 'available' || st === 'upgradable';
}

/**
 * Árvore completa (docs/jornada/talentos.md#árvore-completa): nada mais a aprender ou subir, nem com pontos infinitos e
 * todos os estágios abertos. Nó fechado por bifurcação, escondido por elemento ou preso a conquista não liberada conta
 * como "nunca"; nó preso a estágio da História conta como "ainda vem". Basta olhar o que dá para comprar agora: todo nó
 * alcançável que falta tem um antecessor comprável.
 */
export function treeComplete(owner: string, nodes: readonly TalentNode[], ctx: TalentContext): boolean {
  const open: TalentContext = { ...ctx, points: Infinity, stageIndex: Infinity };
  // Nó da história que ainda não chegou conta como "ainda vem", como o preso a estágio.
  if (nodes.some((n) => n.owner === owner && n.grantedBy && !ctx.owned.includes(n.id))) return false;
  return !nodes.some((n) => n.owner === owner && canBuyTalent(n, nodes, open));
}

/**
 * Ramos que um talento de combinação liga: os dos nós que ele pede, na ordem dos dados. Um nó pedido que também é
 * combinação conta pelos ramos dele (a confluência da árvore em raízes junta três ramos; o centro, todos).
 */
export function comboBranches(node: TalentNode, nodes: readonly TalentNode[]): string[] {
  if (!node.requiresAll) return [];
  return [
    ...new Set(
      node.requiresAll.flatMap((id) => {
        const req = nodes.find((n) => n.id === id);
        if (!req) return [];
        return req.requiresAll ? comboBranches(req, nodes) : [req.branch];
      }),
    ),
  ];
}

/** Ramos de um personagem, na ordem dos dados. */
export function branchesOf(owner: string, nodes: readonly TalentNode[]): string[] {
  return [...new Set(nodes.filter((n) => n.owner === owner).map((n) => n.branch))];
}

/** Rota sugerida na árvore: o talento que liga ramos mais perto de fechar e o que falta comprar até ele, em ordem. */
export interface SuggestedRoute {
  target: string;
  path: string[];
  cost: number;
}

/**
 * Rota sugerida (docs/jornada/talentos.md#rota-sugerida): entre os encontros, confluências e o centro ainda não
 * aprendidos, o mais barato de completar com o que a run já tem, só entre os que juntam ramos já começados (a rota não
 * escolhe ramo novo). Empate: o que junta mais ramos e, depois, o que vem antes nos dados. Sem candidato, `null`.
 */
export function suggestedRoute(owner: string, nodes: readonly TalentNode[], ctx: TalentContext): SuggestedRoute | null {
  const mine = nodes.filter((n) => n.owner === owner);
  const byId = new Map(mine.map((n) => [n.id, n]));
  const memo = new Map<string, { cost: number; path: string[] }>();
  const blocked = new Set<TalentState>(['excluded', 'hidden', 'storyLocked', 'stageLocked', 'accountLocked']);
  // Custo de chegar a um talento: ele mais o caminho mais barato até os que ele pede.
  const reach = (id: string): { cost: number; path: string[] } => {
    if (ctx.owned.includes(id)) return { cost: 0, path: [] };
    const hit = memo.get(id);
    if (hit) return hit;
    const node = byId.get(id);
    memo.set(id, { cost: Infinity, path: [] });
    let res = { cost: Infinity, path: [] as string[] };
    if (node && !blocked.has(talentState(node, nodes, ctx))) {
      if (node.requiresAll) {
        const parts = node.requiresAll.map(reach).sort((a, b) => a.cost - b.cost).slice(0, requiresAllNeeds(node));
        const cost = parts.reduce((a, p) => a + p.cost, node.cost);
        res = { cost, path: [...new Set(parts.flatMap((p) => p.path)), id] };
      } else {
        const reqs = talentRequirements(node, nodes);
        const best = reqs.length ? reqs.map(reach).sort((a, b) => a.cost - b.cost)[0]! : { cost: 0, path: [] };
        res = { cost: node.cost + best.cost, path: [...best.path, id] };
      }
    }
    memo.set(id, res);
    return res;
  };
  const started = new Set(mine.filter((n) => !n.requiresAll && ctx.owned.includes(n.id)).map((n) => n.branch));
  let best: (SuggestedRoute & { width: number }) | null = null;
  for (const n of mine) {
    if (!n.requiresAll || ctx.owned.includes(n.id)) continue;
    const branches = comboBranches(n, nodes);
    // O centro pede só parte das confluências: basta que os ramos do caminho escolhido estejam começados.
    const r = reach(n.id);
    if (!Number.isFinite(r.cost)) continue;
    const used = new Set(r.path.map((id) => byId.get(id)!).filter((x) => !x.requiresAll).map((x) => x.branch));
    const fresh = n.requiresCount ? [...used].some((b) => !started.has(b)) : branches.some((b) => !started.has(b));
    if (fresh) continue;
    if (!best || r.cost < best.cost || (r.cost === best.cost && branches.length > best.width)) best = { target: n.id, path: r.path, cost: r.cost, width: branches.length };
  }
  return best && { target: best.target, path: best.path, cost: best.cost };
}
