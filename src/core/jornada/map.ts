// Mapa ramificado do Caminho Ninja (docs/jornada/run.md#mapa-ramificado): linhas de baixo para cima,
// 3 começos, cada nó liga a 1–2 da linha seguinte (a mesma coluna ou a vizinha, sem cruzar) e todos chegam ao chefe.
// Puro e com seed.
import type { Rng } from '../rng';
import type { JornadaData } from './data';

export type NodeKind = 'fight' | 'elite' | 'unknown' | 'rest' | 'treasure' | 'boss';

export interface MapNode {
  id: string;
  row: number;
  col: number;
  kind: NodeKind;
  next: string[];
}

export interface StageMap {
  rows: number;
  cols: number;
  nodes: MapNode[];
}

const nodeId = (row: number, col: number) => `n${row}-${col}`;

function pick<T>(list: readonly T[], rng: Rng): T {
  return list[Math.floor(rng() * list.length)]!;
}

function weighted<T extends string>(weights: Partial<Record<T, number>>, rng: Rng): T {
  const entries = Object.entries(weights) as [T, number][];
  const total = entries.reduce((a, [, w]) => a + w, 0);
  let x = rng() * total;
  for (const [k, w] of entries) if ((x -= w) < 0) return k;
  return entries[entries.length - 1]![0];
}

/** Os 3 começos da linha 0, em colunas sorteadas. */
function starts(cols: number, rng: Rng): number[] {
  const all = Array.from({ length: cols }, (_, i) => i);
  const chosen: number[] = [];
  while (chosen.length < Math.min(3, cols)) chosen.push(pick(all.filter((x) => !chosen.includes(x)), rng));
  return chosen.sort((a, b) => a - b);
}

/** Chance de um nó abrir duas saídas (a segunda numa coluna vizinha da primeira). */
const SPLIT = 0.45;
/** Máximo de nós numa linha do meio: com 7 colunas, a segunda saída só abre se a linha de cima não passar disso. */
const MAX_ROW = 4;

/**
 * Saídas de uma linha para a de cima (tarefa campanha-mapa-trilhas). Da esquerda para a direita, cada nó escolhe 1 ou 2
 * destinos entre a sua coluna e as vizinhas, nunca à esquerda do maior destino do nó anterior (dividir o mesmo é
 * permitido): assim nenhuma trilha cruza outra e toda trilha anda no máximo uma coluna. A linha de cima é a união dos
 * destinos; com um destino só, o nó com mais folga abre a segunda saída, para a linha ter pelo menos 2 nós. A segunda
 * saída não abre se a linha de cima passaria de MAX_ROW nós (tarefa campanha-mapa-espaco, com 7 colunas).
 */
function nextRow(cur: readonly number[], cols: number, rng: Rng): number[][] {
  const out: number[][] = [];
  let floor = 0;
  for (const c of cur) {
    const lo = Math.max(floor, c - 1, 0);
    const hi = Math.min(c + 1, cols - 1);
    const first = lo + Math.floor(rng() * (hi - lo + 1));
    const targets = [first];
    if (rng() < SPLIT) {
      const side = [first - 1, first + 1].filter((t) => t >= lo && t <= hi);
      if (side.length) {
        const t2 = pick(side, rng);
        // Teto da linha de cima: os destinos já tomados, este par e pelo menos um para cada nó que falta.
        const left = cur.length - out.length - 1;
        if (new Set([...out.flat(), first, t2]).size + left <= MAX_ROW) targets.push(t2);
      }
    }
    targets.sort((a, b) => a - b);
    floor = targets[targets.length - 1]!;
    out.push(targets);
  }
  if (new Set(out.flat()).size < 2) {
    // Todos no mesmo destino: o último nó pode abrir para a direita, ou o primeiro para a esquerda.
    const t = out[0]![0]!;
    const lastC = cur[cur.length - 1]!;
    if (t + 1 <= Math.min(lastC + 1, cols - 1)) out[out.length - 1] = [t, t + 1];
    else out[0] = [t - 1, t];
  }
  return out;
}

/** Colunas de cada linha e as ligações: 3 começos, linhas do meio pela regra de `nextRow`, chefe ligado a todos. */
function build(rows: number, cols: number, rng: Rng): { lay: number[][]; edges: Map<string, string[]> } {
  const lay = [starts(cols, rng)];
  const edges = new Map<string, string[]>();
  for (let r = 0; r < rows - 2; r++) {
    const cur = lay[r]!;
    const outs = nextRow(cur, cols, rng);
    cur.forEach((c, i) => edges.set(nodeId(r, c), outs[i]!.map((u) => nodeId(r + 1, u))));
    lay.push([...new Set(outs.flat())].sort((a, b) => a - b));
  }
  const boss = Math.floor(cols / 2);
  for (const c of lay[rows - 2]!) edges.set(nodeId(rows - 2, c), [nodeId(rows - 1, boss)]);
  lay.push([boss]);
  return { lay, edges };
}

/** Tipo de cada nó pelas regras de linha (docs/jornada/run.md#mapa-ramificado). */
function kindFor(row: number, rows: number, rng: Rng, data: JornadaData): NodeKind {
  const g = data.j.map;
  if (row === rows - 1) return 'boss';
  if (row === 0) return 'fight';
  if (row === g.treasureRow) return 'treasure';
  if (row === rows - 2) return 'rest';
  const w: Partial<Record<NodeKind, number>> = { ...g.weights };
  if (row < g.eliteFromRow) delete w.elite;
  if (row < g.restFromRow) delete w.rest;
  return weighted(w, rng);
}

export function generateMap(rng: Rng, data: JornadaData): StageMap {
  const rows = data.j.map.rows;
  const cols = data.j.map.cols;
  const { lay, edges } = build(rows, cols, rng);
  const nodes: MapNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (const c of lay[r]!) {
      const id = nodeId(r, c);
      const kind = kindFor(r, rows, rng, data);
      nodes.push({ id, row: r, col: c, kind, next: edges.get(id) ?? [] });
    }
  }
  return { rows, cols, nodes };
}

export const mapNode = (map: StageMap, id: string): MapNode => {
  const n = map.nodes.find((x) => x.id === id);
  if (!n) throw new Error(`nó desconhecido: ${id}`);
  return n;
};

/** Nós que dá para escolher agora: os começos (sem nó atual) ou os ligados ao último nó feito. */
export function nextNodes(map: StageMap, lastDone: string | null): MapNode[] {
  if (!lastDone) return map.nodes.filter((n) => n.row === 0);
  return mapNode(map, lastDone).next.map((id) => mapNode(map, id));
}

/** Nós alcançáveis a partir dos começos (teste: todo nó precisa estar aqui). */
export const reachable = (map: StageMap): Set<string> => reachableFrom(map, map.nodes.filter((n) => n.row === 0).map((n) => n.id));

/** Nós alcançáveis a partir destes (eles inclusos). A tela apaga o que já ficou para trás. */
export function reachableFrom(map: StageMap, starts: readonly string[]): Set<string> {
  const seen = new Set<string>();
  const stack = [...starts];
  while (stack.length) {
    const id = stack.pop()!;
    if (seen.has(id)) continue;
    seen.add(id);
    stack.push(...mapNode(map, id).next);
  }
  return seen;
}
