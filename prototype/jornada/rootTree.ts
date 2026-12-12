// Árvore em raízes (docs/visual/componentes/arvore-talentos.md#árvore-em-raízes): contas de desenho, sem DOM.
// O mapa inteiro é um círculo fixo (raízes na borda, centro no meio) que cabe no quadro; o recorte do ramo mostra o
// ramo em fileiras, da raiz às confluências, com alvos grandes. A tela fica em rootTreeScreen.ts.
import { branchesOf, comboBranches, talentRequirements, type TalentNode, type TalentState } from '../../src/core/jornada/talents';

export interface Point {
  x: number;
  y: number;
}

/** Todo selo do ramo leva o mesmo ícone. Elemento acompanha a natureza da run. */
const BRANCH_ICON: Record<string, string> = {
  element: 'ninjutsu', tools: 'kunai', leafStyle: 'taijutsu', clones: 'clones', team: 'medical', will: 'willOfFire',
  pranks: 'smoke', bonds: 'heart', toads: 'scroll', kyuubi: 'fire', rasengan: 'wind',
  gates: 'gates', youth: 'willOfFire', drunken: 'dodge', training: 'taijutsu', rivalry: 'swords', mentor: 'trophy',
  sharingan: 'sharingan', fire: 'fire', illusions: 'genjutsu', weapons: 'kunai', pride: 'medal', police: 'stance',
  byakugan: 'byakugan', gentleFist: 'taijutsu', rotation: 'barrier', trigrams: 'crit', mainHouse: 'trophy', branchHouse: 'stance',
};
export const branchIcon = (branch: string, element?: string | null) => (branch === 'element' && element ? element : (BRANCH_ICON[branch] ?? 'swords'));

/** Ordem de leitura que espelha as duas casas em torno do Byakugan. As ligações continuam sendo as dos talentos. */
const HYUUGA_ORDER = ['byakugan', 'mainHouse', 'gentleFist', 'trigrams', 'rotation', 'branchHouse'];

/** Ramos da classe que têm raiz (as combinações moram num ramo dono, mas não são ramo). */
export function rootBranches(owner: string, nodes: readonly TalentNode[]): string[] {
  const branches = branchesOf(owner, nodes).filter((b) => nodes.some((n) => n.owner === owner && n.branch === b && !n.requiresAll));
  return owner === 'hyuugaNinja' ? HYUUGA_ORDER.filter((b) => branches.includes(b)) : branches;
}

/** Os ramos de um talento: o dele ou, nas combinações, os que ela junta. */
export const familyOf = (n: TalentNode, nodes: readonly TalentNode[]) => (n.requiresAll ? comboBranches(n, nodes) : [n.branch]);

/**
 * Névoa: o jogador vê o que já tem, o que pode comprar e o passo seguinte (bloqueado com um requisito já aprendido ou
 * à venda). O resto fica na névoa, sem nome e sem toque.
 */
export type RootLook = 'owned' | 'available' | 'noPoints' | 'next' | 'fog' | 'excluded' | 'storyLocked';
export function rootLook(n: TalentNode, st: TalentState, nodes: readonly TalentNode[], stateOf: (id: string) => TalentState): RootLook {
  if (st === 'owned' || st === 'upgradable' || st === 'maxed') return 'owned';
  if (st === 'available' || st === 'noPoints' || st === 'excluded' || st === 'storyLocked') return st;
  if (st !== 'locked') return 'fog';
  const near = talentRequirements(n, nodes).some((id) => ['owned', 'upgradable', 'maxed', 'available', 'noPoints'].includes(stateOf(id)));
  return near ? 'next' : 'fog';
}

/** Arestas da árvore: de cada requisito ao talento. */
export function rootEdges(owner: string, nodes: readonly TalentNode[]): { from: string; to: string; combo: boolean }[] {
  return nodes
    .filter((n) => n.owner === owner)
    .flatMap((n) => talentRequirements(n, nodes).map((from) => ({ from, to: n.id, combo: Boolean(n.requiresAll) })));
}

const polar = (c: Point, r: number, a: number): Point => ({ x: Math.round(c.x + r * Math.cos(a)), y: Math.round(c.y + r * Math.sin(a)) });

function familyAngle(angles: readonly number[], fallback: number): number {
  const x = angles.reduce((sum, a) => sum + Math.cos(a), 0);
  const y = angles.reduce((sum, a) => sum + Math.sin(a), 0);
  // Ramos opostos têm vetores que se anulam. Usa o arco horário a partir do ramo dono.
  return Math.hypot(x, y) < 1e-6 ? fallback + Math.PI / 2 : Math.atan2(y, x);
}

/** Separa selos de ramos próximos sem depender da resolução ou do estado atual da run. */
function signatureMapPoints(mine: readonly TalentNode[], angleOf: (branch: string) => number, ratios: readonly number[]): Map<string, Point> {
  const points = new Map<string, Point>();
  const place = (radius: number, angle: number): Point => ({ x: radius * Math.cos(angle), y: radius * Math.sin(angle) });
  for (const node of mine) {
    if (node.requiresAll) continue;
    const offset = node.tier === 4 ? -0.2 : node.tier === 5 ? 0.2 : (node.col ?? 0) * 0.2;
    points.set(node.id, place(ratios[node.tier]!, angleOf(node.branch) + offset));
  }
  for (const node of mine) {
    if (!node.requiresAll) continue;
    const radius = ratios[node.tier]!;
    const angle = familyAngle(familyOf(node, mine).map(angleOf), angleOf(node.branch));
    const offsets = [0, 0.12, -0.12, 0.24, -0.24, 0.36, -0.36, 0.48, -0.48];
    const candidates = offsets.map((offset) => {
      const point = place(radius, angle + offset);
      const clearance = Math.min(...[...points.values()].map((p) => Math.hypot(p.x - point.x, p.y - point.y)));
      return { point, clearance };
    });
    const choice = candidates.find((p) => p.clearance >= 0.14) ?? candidates.reduce((best, p) => p.clearance > best.clearance ? p : best);
    points.set(node.id, choice.point);
  }
  return points;
}

export interface RootMap {
  positions: Map<string, Point>;
  /** Raios dos anéis desenhados (borda primeiro) e o centro. */
  rings: number[];
  center: Point;
  /** Nome de cada ramo, fora da raiz; `side` diz para que lado o texto cresce (para não cobrir a raiz nem sair do quadro). */
  labels: { branch: string; at: Point; side: 'start' | 'middle' | 'end' }[];
}

/**
 * Mapa inteiro: o círculo cabe no quadro (w × h). Anéis por tier, em fração do raio: raiz na borda, bifurcação, meio,
 * avançado, encontro, confluência e o centro. No celular, os anéis de dentro abrem um pouco para os selos respirarem.
 */
export function fullMap(owner: string, nodes: readonly TalentNode[], w: number, h: number, phone: boolean): RootMap {
  const center = { x: Math.round(w / 2), y: Math.round(h / 2) };
  const mine = nodes.filter((n) => n.owner === owner);
  const hasCenter = mine.some((n) => n.center);
  // Em telas grandes, os rótulos ficam maiores e precisam de mais margem acima e abaixo do círculo.
  const verticalMargin = !hasCenter && h >= 900 ? 76 : 56;
  const r = Math.max(60, phone ? Math.min(w / 2 - 37, h / 2 - 45) : Math.min(w / 2 - 150, h / 2 - verticalMargin));
  const ratio = hasCenter
    ? (phone ? [0, 1, 0.82, 0.66, 0.5, Math.max(52 / r, 0.45), 0.18, 0] : [0, 1, 0.84, 0.66, 0.43, 0.355, 0.2, 0])
    : [0, 1, 0.85, 0.71, 0.58, 0.46, 0.34, 0.24];
  const list = rootBranches(owner, nodes);
  const angleOf = (b: string) => ((list.indexOf(b) * 360) / list.length - 90) * (Math.PI / 180);
  const positions = new Map<string, Point>();
  if (hasCenter) {
    for (const n of mine) {
      const angle = familyAngle(familyOf(n, mine).map(angleOf), angleOf(n.branch));
      positions.set(n.id, n.center ? center : polar(center, r * (ratio[n.tier] ?? 0), angle + (n.col ?? 0) * 0.2));
    }
  } else {
    for (const [id, p] of signatureMapPoints(mine, angleOf, ratio)) {
      positions.set(id, { x: Math.round(center.x + r * p.x), y: Math.round(center.y + r * p.y) });
    }
  }
  const labels = list.map((b) => {
    const a = angleOf(b);
    const p = polar(center, r, a);
    const cos = Math.cos(a);
    const side = Math.abs(cos) < 0.3 ? 'middle' : cos > 0 ? 'end' : 'start';
    // No PC, o nome fica do lado de fora da raiz; no celular (sem espaço dos lados), em cima ou embaixo dela, crescendo
    // para dentro do quadro.
    if (!phone) return { branch: b, at: polar(center, r + (side === 'middle' ? 34 : 26), a), side: side === 'middle' ? 'middle' : cos > 0 ? 'start' : 'end' } as const;
    return { branch: b, at: { x: side === 'middle' ? p.x : p.x + (cos > 0 ? 22 : -22), y: p.y + (p.y < center.y ? -30 : 30) }, side } as const;
  });
  return { positions, rings: [r + 11, r, ...ratio.slice(2, hasCenter ? 7 : 8).map((k) => Math.round(r * k))], center, labels };
}

export interface BranchMap {
  positions: Map<string, Point>;
  /** Altura da primeira fileira de cada etapa. */
  rows: { tier: number; y: number }[];
}

/** Nos ramos com assinaturas, cada etapa pode ter mais de uma fileira de dois selos. */
function signatureBranchMap(own: readonly TalentNode[], shared: readonly TalentNode[], w: number, h: number): BranchMap {
  const nodes = [...own, ...shared];
  const tiers = Array.from({ length: 7 }, (_, i) => nodes.filter((n) => n.tier === i + 1));
  const rowCount = tiers.reduce((sum, tier) => sum + Math.ceil(tier.length / 2), 0);
  const step = (h - 68) / Math.max(1, rowCount - 1);
  const positions = new Map<string, Point>();
  const rows: BranchMap['rows'] = [];
  const center = Math.round(w * 0.54);
  const split = Math.round(Math.min(w * 0.2, 144));
  const y = (row: number) => Math.round(28 + step * row);
  let row = 0;
  tiers.forEach((tier, i) => {
    tier.sort((a, b) => (a.col ?? 0) - (b.col ?? 0));
    if (tier.length) rows.push({ tier: i + 1, y: y(row) });
    tier.forEach((node, j) => {
      const alone = j % 2 === 0 && j + 1 === tier.length;
      const x = alone ? center : center + (j % 2 ? split : -split);
      positions.set(node.id, { x, y: y(row + Math.floor(j / 2)) });
    });
    row += Math.ceil(tier.length / 2);
  });
  return { positions, rows };
}

/**
 * Recorte do ramo: o ramo em fileiras, da raiz ao avançado, com os dois encontros (com os vizinhos) e as confluências
 * de que ele faz parte embaixo. Os dois lados da bifurcação e os pares de combinação ficam à esquerda e à direita.
 */
export function branchMap(owner: string, nodes: readonly TalentNode[], branch: string, w: number, h: number): BranchMap {
  const mine = nodes.filter((n) => n.owner === owner);
  const own = mine.filter((n) => n.branch === branch && !n.requiresAll);
  const shared = mine.filter((n) => n.requiresAll && !n.center && familyOf(n, mine).includes(branch));
  if (!mine.some((n) => n.center)) return signatureBranchMap(own, shared, w, h);
  const meetings = shared.filter((n) => familyOf(n, mine).length === 2).sort((a, b) => Number(a.branch === branch) - Number(b.branch === branch));
  const confluences = shared.filter((n) => familyOf(n, mine).length > 2);
  const spacing = (h - 70) / 5;
  const x = Math.round(w / 2);
  const split = Math.round(Math.min(w * 0.2, 126));
  const y = (tier: number) => Math.round(22 + (tier - 1) * spacing);
  const positions = new Map<string, Point>();
  for (const n of own) positions.set(n.id, { x: x + (n.col ?? 0) * split, y: y(Math.min(n.tier, 4)) });
  meetings.forEach((n, i) => positions.set(n.id, { x: meetings.length === 1 ? x : x + (i === 0 ? -split : split), y: y(5) }));
  confluences.forEach((n, i) => positions.set(n.id, { x: confluences.length === 1 ? x : x + (i === 0 ? -split : split), y: y(6) }));
  return { positions, rows: [1, 2, 3, 4, 5, 6].map((tier) => ({ tier, y: y(tier) })) };
}

/**
 * No celular, o mapa inteiro só aceita toque nos selos grandes e espaçados (raízes, encontros e centro); o resto do
 * ramo se escolhe no recorte. No PC, tudo o que não está na névoa é tocável.
 */
export const tappableInFullMap = (n: TalentNode, phone: boolean) => !phone || n.tier === 1 || (Boolean(n.requiresAll) && !n.center && n.tier === 5) || Boolean(n.center);
