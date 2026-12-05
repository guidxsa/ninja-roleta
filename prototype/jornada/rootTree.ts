// Árvore em raízes (docs/visual/componentes/arvore-talentos.md): as raízes na borda e os ramos subindo até o centro.
// Só desenho: posição de cada selo em anéis, linhas e névoa. A câmera mora em treeCamera.ts e a tela em talentTree.ts.
import { branchesOf, comboBranches, talentRequirements, type TalentNode, type TalentState } from '../../src/core/jornada/talents';

/** Lado do palco, em px no zoom 1; a origem do desenho fica no meio. */
export const ROOT_STAGE = 1160;
/** Raio da borda: até onde o centro da câmera pode ir. */
export const ROOT_EDGE = 470;
/** Raio de cada anel do ramo, da raiz (borda) ao avançado. */
const RING = [470, 395, 325, 255];
const MEET_R = 185;
const CONF_R = 115;
/** Abertura dos dois lados da bifurcação, em graus. */
const FORK_SPREAD = 9;

export interface RootPos {
  x: number;
  y: number;
  /** Anel: raiz, bifurcação, meio, avançado, encontro, confluência ou centro. */
  ring: 'root' | 'fork' | 'mid' | 'adv' | 'meet' | 'conf' | 'center';
}

const rad = (deg: number) => (deg * Math.PI) / 180;
const at = (deg: number, r: number) => ({ x: Math.round(Math.cos(rad(deg)) * r), y: Math.round(Math.sin(rad(deg)) * r) });
/** Ângulo de cada ramo: o primeiro no alto e os outros a cada 360/n graus no sentido do relógio. */
export const branchAngle = (owner: string, nodes: readonly TalentNode[]) => {
  const list = branchesOf(owner, nodes).filter((b) => nodes.some((n) => n.owner === owner && n.branch === b && !n.requiresAll));
  return new Map(list.map((b, i) => [b, -90 + (360 / list.length) * i]));
};

/** Média circular dos ângulos dos ramos que a combinação liga. */
function meanAngle(angles: number[]): number {
  const x = angles.reduce((s, a) => s + Math.cos(rad(a)), 0);
  const y = angles.reduce((s, a) => s + Math.sin(rad(a)), 0);
  return (Math.atan2(y, x) * 180) / Math.PI;
}

/** Posição de cada talento da classe no palco, a partir dos dados (ramo, anel e coluna da bifurcação). */
export function rootLayout(owner: string, nodes: readonly TalentNode[]): Map<string, RootPos> {
  const angle = branchAngle(owner, nodes);
  const out = new Map<string, RootPos>();
  for (const n of nodes.filter((x) => x.owner === owner)) {
    if (n.center) {
      out.set(n.id, { x: 0, y: 0, ring: 'center' });
      continue;
    }
    if (n.requiresAll) {
      const angles = comboBranches(n, nodes).map((b) => angle.get(b) ?? 0);
      const conf = angles.length > 2;
      out.set(n.id, { ...at(meanAngle(angles), conf ? CONF_R : MEET_R), ring: conf ? 'conf' : 'meet' });
      continue;
    }
    const i = Math.min(Math.max(n.tier, 1), RING.length) - 1;
    const base = angle.get(n.branch) ?? 0;
    out.set(n.id, { ...at(base + (n.col ?? 0) * FORK_SPREAD, RING[i]!), ring: (['root', 'fork', 'mid', 'adv'] as const)[i]! });
  }
  return out;
}

/**
 * Névoa: o jogador vê o que já tem, o que pode comprar e o passo seguinte (bloqueado com um requisito já aprendido ou
 * à venda). O resto fica na névoa, sem nome e fora do foco do teclado.
 */
export type RootLook = 'owned' | 'available' | 'next' | 'fog' | 'excluded';
export function rootLook(n: TalentNode, st: TalentState, nodes: readonly TalentNode[], stateOf: (id: string) => TalentState): RootLook {
  if (st === 'owned' || st === 'upgradable' || st === 'maxed') return 'owned';
  if (st === 'available' || st === 'noPoints') return 'available';
  if (st === 'excluded') return 'excluded';
  if (st !== 'locked') return 'fog';
  const near = talentRequirements(n, nodes).some((id) => ['owned', 'upgradable', 'maxed', 'available', 'noPoints'].includes(stateOf(id)));
  return near ? 'next' : 'fog';
}

/** Arestas da árvore: de cada requisito ao talento, nas duas pontas do desenho. */
export function rootEdges(owner: string, nodes: readonly TalentNode[]): { from: string; to: string; combo: boolean }[] {
  return nodes
    .filter((n) => n.owner === owner)
    .flatMap((n) => talentRequirements(n, nodes).map((from) => ({ from, to: n.id, combo: Boolean(n.requiresAll) })));
}

/** Posição do rótulo do ramo, fora da raiz. */
export const branchLabelAt = (deg: number) => at(deg, ROOT_EDGE + 62);

/** Menor distância entre dois selos do desenho: com ela, a câmera acha o zoom em que os vizinhos ficam a 44 px. */
export function minSpacing(layout: ReadonlyMap<string, RootPos>): number {
  const list = [...layout.values()];
  let min = Infinity;
  for (let i = 0; i < list.length; i++)
    for (let j = i + 1; j < list.length; j++) min = Math.min(min, Math.hypot(list[i]!.x - list[j]!.x, list[i]!.y - list[j]!.y));
  return min;
}

/** O selo (entre os ids dados) mais perto do ponto, até o raio; sem nenhum, null. */
export function nearestNode(layout: ReadonlyMap<string, RootPos>, ids: readonly string[], x: number, y: number, radius: number): string | null {
  let best: { id: string; d: number } | null = null;
  for (const id of ids) {
    const p = layout.get(id);
    if (!p) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d <= radius && (!best || d < best.d)) best = { id, d };
  }
  return best?.id ?? null;
}

/**
 * Onde a câmera chega num ramo: o talento à venda mais adiantado ou, sem nenhum, o último aprendido; num ramo
 * intocado, a raiz.
 */
export function branchFrontier(branch: string, owner: string, nodes: readonly TalentNode[], look: (n: TalentNode) => RootLook): string | null {
  const own = nodes.filter((n) => n.owner === owner && n.branch === branch && !n.requiresAll).sort((a, b) => b.tier - a.tier);
  return (own.find((n) => look(n) === 'available') ?? own.find((n) => look(n) === 'owned') ?? own[own.length - 1])?.id ?? null;
}
