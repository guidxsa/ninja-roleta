// Árvore em raízes do Comum (docs/visual/componentes/arvore-talentos.md#árvore-em-raízes-comum): as contas puras do
// mapa fixo, do recorte do ramo e do ícone de cada ramo que a tela usa.
import { describe, expect, it } from 'vitest';
import { jornadaData as data } from '../src/data/jornada';
import { branchIcon, branchMap, familyOf, fullMap, rootBranches, rootLook, tappableInFullMap } from '../prototype/jornada/rootTree';

const owner = 'commonNinja';
const mine = data.talents.filter((n) => n.owner === owner);
const byId = new Map(mine.map((n) => [n.id, n]));
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

describe('mapa inteiro, fixo', () => {
  for (const [w, h, phone] of [
    [358, 376, true],
    [900, 620, false],
  ] as const) {
    it(`cabe no quadro ${w}×${h} (${phone ? 'celular' : 'PC'}) com o centro no meio`, () => {
      const map = fullMap(owner, data.talents, w, h, phone);
      expect(map.positions.size).toBe(mine.length);
      for (const p of map.positions.values()) {
        expect(p.x).toBeGreaterThanOrEqual(20);
        expect(p.x).toBeLessThanOrEqual(w - 20);
        expect(p.y).toBeGreaterThanOrEqual(20);
        expect(p.y).toBeLessThanOrEqual(h - 20);
      }
      expect(map.positions.get('tCNinjaWay')).toEqual(map.center);
      expect(map.labels.map((l) => l.branch)).toEqual(rootBranches(owner, data.talents));
    });
  }

  it('no celular, os selos tocáveis (raízes, encontros e centro) ficam a 44 px uns dos outros', () => {
    const map = fullMap(owner, data.talents, 358, 376, true);
    const tap = mine.filter((n) => tappableInFullMap(n, true)).map((n) => map.positions.get(n.id)!);
    expect(tap.length).toBe(13);
    for (const [i, a] of tap.entries()) for (const b of tap.slice(i + 1)) expect(dist(a, b)).toBeGreaterThanOrEqual(44);
  });

  it('no PC, todo selo é tocável', () => {
    expect(mine.every((n) => tappableInFullMap(n, false))).toBe(true);
  });
});

describe('recorte do ramo', () => {
  it('o ramo em fileiras: raiz em cima, os dois encontros na fileira 5 e a confluência na 6', () => {
    const part = branchMap(owner, data.talents, 'element', 358, 420);
    const y = (id: string) => part.positions.get(id)!.y;
    expect(y('tElement2')).toBeLessThan(y('tElementPower'));
    expect(y('tElementPower')).toBe(y('tCChakraFlow'));
    expect(y('tElementMaster')).toBeLessThan(y('tCElementalSeal'));
    const fifth = [...part.positions].filter(([, p]) => p.y === part.rows[4]!.y).map(([id]) => id);
    expect(fifth).toHaveLength(2);
    for (const id of fifth) expect(familyOf(byId.get(id)!, data.talents)).toContain('element');
    expect(part.positions.has('tCNinjaWay')).toBe(false);
  });

  it('os lados da bifurcação e os pares ficam a pelo menos 44 px', () => {
    for (const b of rootBranches(owner, data.talents)) {
      const pts = [...branchMap(owner, data.talents, b, 358, 420).positions.values()];
      for (const [i, a] of pts.entries()) for (const c of pts.slice(i + 1)) expect(dist(a, c)).toBeGreaterThanOrEqual(44);
    }
  });
});

describe('ícone e estado', () => {
  it('cada ramo tem um ícone; o Elemento usa o elemento da run', () => {
    const icons = rootBranches(owner, data.talents).map((b) => branchIcon(b));
    expect(new Set(icons).size).toBe(icons.length);
    expect(branchIcon('element', 'fire')).toBe('fire');
    expect(branchIcon('tools', 'fire')).toBe('kunai');
  });

  it('névoa: o passo seguinte a um talento à venda aparece, o resto não', () => {
    const states = new Map<string, string>([['tElement2', 'available']]);
    const stateOf = (id: string) => (states.get(id) ?? 'locked') as never;
    expect(rootLook(byId.get('tElementPower')!, 'locked', data.talents, stateOf)).toBe('next');
    expect(rootLook(byId.get('tElement3')!, 'locked', data.talents, stateOf)).toBe('fog');
    expect(rootLook(byId.get('tElement2')!, 'maxed', data.talents, stateOf)).toBe('owned');
  });
});

describe('padrão de fundo da árvore', () => {
  it('usa o símbolo da roleta do Arcade de cada classe, em branco', async () => {
    const { themeMotif, THEMES } = await import('../prototype/jornada/theme');
    const { crest } = await import('../prototype/lineageEmblems');
    for (const { crest: id } of Object.values(THEMES)) {
      const url = themeMotif(id);
      expect(url.startsWith("url('data:image/svg+xml,")).toBe(true);
      const svg = decodeURIComponent(url.slice(24, -2));
      const path = /d="([^"]+)"/.exec(crest(id))![1]!;
      expect(svg).toContain(path);
      expect(svg).not.toContain('currentColor');
    }
  });
});
