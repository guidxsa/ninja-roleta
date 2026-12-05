// Árvore em círculo do Comum no celular (docs/visual/componentes/arvore-talentos.md#árvore-em-raízes-comum): as contas
// puras que a câmera e a tela usam para o zoom de escolher, o toque de longe e os atalhos dos ramos.
import { describe, expect, it } from 'vitest';
import { jornadaData as data } from '../src/data/jornada';
import { branchFrontier, minSpacing, nearestNode, rootLayout, type RootLook } from '../prototype/jornada/rootTree';

const layout = rootLayout('commonNinja', data.talents);
const ids = [...layout.keys()];

describe('árvore em círculo no celular', () => {
  it('os selos ficam a pelo menos 60 px no zoom 1: o zoom de escolher (44 px entre vizinhos) fica abaixo de 0,75', () => {
    const min = minSpacing(layout);
    expect(min).toBeGreaterThan(60);
    expect(44 / min).toBeLessThan(0.75);
  });

  it('o toque de longe pega o selo mais perto, dentro do raio', () => {
    const root = layout.get('tElement2')!;
    expect(nearestNode(layout, ids, root.x + 20, root.y + 15, 80)).toBe('tElement2');
    expect(nearestNode(layout, ids, 0, 0, 10)).toBe('tCNinjaWay');
    expect(nearestNode(layout, ['tElement2'], 0, 0, 80)).toBeNull();
  });

  it('o atalho do ramo leva ao talento à venda mais adiantado, ao último aprendido ou à raiz', () => {
    const lookOf = (map: Record<string, RootLook>) => (n: { id: string }) => map[n.id] ?? 'fog';
    expect(branchFrontier('tools', 'commonNinja', data.talents, lookOf({}))).toBe('tKunaiPro');
    expect(branchFrontier('tools', 'commonNinja', data.talents, lookOf({ tKunaiPro: 'owned', tExplosiveTag: 'owned', tCNinjaPouch: 'available' }))).toBe('tCNinjaPouch');
    expect(branchFrontier('tools', 'commonNinja', data.talents, lookOf({ tKunaiPro: 'owned', tExplosiveTag: 'owned' }))).toBe('tExplosiveTag');
  });
});
