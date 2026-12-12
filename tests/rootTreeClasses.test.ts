import { describe, expect, it } from 'vitest';
import { branchMap, familyOf, fullMap, rootBranches, rootLook } from '../prototype/jornada/rootTree';
import { jornadaData } from '../src/data/jornada';

const { talents } = jornadaData;

describe.each(['prodigy', 'hyuugaNinja', 'uchihaNinja', 'naruto'])('árvore em raízes de %s', (owner) => {
  const mine = talents.filter((n) => n.owner === owner);

  it('distribui todos os talentos reais no círculo, com o centro reservado para o brasão', () => {
    const { positions, center } = fullMap(owner, talents, 374, 343, true);
    expect([...positions.keys()].sort()).toEqual(mine.map((n) => n.id).sort());
    const points = [...positions.values()];
    for (const [index, point] of points.entries()) {
      expect(point).not.toEqual(center);
      for (const other of points.slice(index + 1)) {
        expect(Math.hypot(point.x - other.x, point.y - other.y)).toBeGreaterThan(16);
      }
    }
  });

  it('mantém cada assinatura e combinação no recorte de todos os seus ramos', () => {
    for (const branch of rootBranches(owner, talents)) {
      const { positions } = branchMap(owner, talents, branch, 360, 540);
      const expected = mine.filter((n) => familyOf(n, mine).includes(branch));
      expect([...positions.keys()].sort()).toEqual(expected.map((n) => n.id).sort());
      expect(new Set([...positions.values()].map(({ x, y }) => `${x},${y}`)).size).toBe(expected.length);
    }
  });
});

it('mantém as raízes narrativas do Naruto visíveis antes do marco e aprendidas depois', () => {
  for (const node of talents.filter((n) => n.owner === 'naruto' && n.grantedBy)) {
    expect(rootLook(node, 'storyLocked', talents, () => 'locked')).toBe('storyLocked');
    expect(rootLook(node, 'owned', talents, () => 'locked')).toBe('owned');
    expect(rootLook(node, 'upgradable', talents, () => 'locked')).toBe('owned');
  }
});

it('espelha as duas raízes das casas Hyuuga em torno do Byakugan', () => {
  const { center, positions } = fullMap('hyuugaNinja', talents, 374, 343, true);
  const main = positions.get('tHMainHeritage')!;
  const secondary = positions.get('tHBranchDuty')!;
  expect(main.x - center.x).toBe(center.x - secondary.x);
  expect(main.y).toBe(secondary.y);
  expect(positions.get('tByakuganRange')?.x).toBe(center.x);
});
