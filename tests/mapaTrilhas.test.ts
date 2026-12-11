// Trilhas do mapa da Campanha (tarefa campanha-mapa-trilhas; docs/jornada/run.md#mapa-ramificado): nenhuma trilha cruza
// outra, toda trilha sobe uma linha, anda no máximo uma coluna (fora a ligação com o chefe) e as regras de antes valem.
import { describe, expect, it } from 'vitest';
import { generateMap, reachable, type MapNode } from '../src/core/jornada/map';
import { createRng } from '../src/core/rng';
import { jornadaData as data } from '../src/data/jornada';

const SEEDS = 2000;
const rows = data.j.map.rows;

function check(seed: number) {
  const map = generateMap(createRng(seed), data);
  const byId = new Map(map.nodes.map((n) => [n.id, n]));
  const edges: [MapNode, MapNode][] = map.nodes.flatMap((n) => n.next.map((id) => [n, byId.get(id)!] as [MapNode, MapNode]));
  return { map, edges };
}

describe('mapa da Campanha: trilhas', () => {
  it(`em ${SEEDS} mapas, nenhuma trilha cruza outra entre duas linhas`, () => {
    for (let s = 0; s < SEEDS; s++) {
      const { edges } = check(s);
      for (const [a, b] of edges)
        for (const [c, d] of edges) {
          if (a.row !== c.row || a.col >= c.col) continue;
          expect(b.col <= d.col, `seed ${s}: ${a.id}>${b.id} cruza ${c.id}>${d.id}`).toBe(true);
        }
    }
  });

  it('toda trilha sobe exatamente uma linha e, fora o chefe, vai para a mesma coluna ou a vizinha', () => {
    for (let s = 0; s < SEEDS; s++) {
      for (const [a, b] of check(s).edges) {
        expect(b.row, `seed ${s}`).toBe(a.row + 1);
        if (b.kind !== 'boss') expect(Math.abs(b.col - a.col), `seed ${s}: ${a.id}>${b.id}`).toBeLessThanOrEqual(1);
      }
    }
  });

  it('as regras de antes continuam: 3 começos, 2 a 4 nós por linha do meio, 1 ou 2 saídas, tudo alcançável, chefe ligado a todos', () => {
    for (let s = 0; s < SEEDS; s++) {
      const { map } = check(s);
      expect(map.nodes.filter((n) => n.row === 0)).toHaveLength(3);
      for (let r = 1; r < rows - 1; r++) {
        const n = map.nodes.filter((x) => x.row === r).length;
        expect(n, `seed ${s}, linha ${r}`).toBeGreaterThanOrEqual(2);
        expect(n).toBeLessThanOrEqual(4);
      }
      expect(reachable(map).size).toBe(map.nodes.length);
      const boss = map.nodes.filter((n) => n.kind === 'boss');
      expect(boss.map((n) => n.row)).toEqual([rows - 1]);
      for (const n of map.nodes) {
        if (n.kind === 'boss') continue;
        expect(n.next.length, `seed ${s}: ${n.id}`).toBeGreaterThanOrEqual(1);
        expect(n.next.length).toBeLessThanOrEqual(2);
        if (n.row === rows - 2) expect(n.next).toEqual([boss[0]!.id]);
      }
    }
  });

  it('as escolhas variam: há nós com duas saídas e linhas com 2, 3 e 4 nós', () => {
    const sizes = new Set<number>();
    let splits = 0;
    for (let s = 0; s < 200; s++) {
      const { map } = check(s);
      for (let r = 1; r < rows - 1; r++) sizes.add(map.nodes.filter((x) => x.row === r).length);
      splits += map.nodes.filter((n) => n.next.length === 2).length;
    }
    expect([...sizes].sort()).toEqual([2, 3, 4]);
    expect(splits).toBeGreaterThan(200);
  });

  it('com 7 colunas, os ramos usam a largura: na maioria dos mapas, os nós ocupam pelo menos 5 colunas', () => {
    // Tarefa campanha-mapa-espaco: no PC, o mapa se espalha pela carta em vez de ficar numa faixa estreita.
    expect(data.j.map.cols).toBe(7);
    let wide = 0;
    for (let s = 0; s < 500; s++) {
      const cols = new Set(check(s).map.nodes.filter((n) => n.kind !== 'boss').map((n) => n.col));
      if (cols.size >= 5) wide++;
    }
    expect(wide).toBeGreaterThan(450);
  });
});
