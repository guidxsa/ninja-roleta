// Árvore em raízes do Comum na Campanha (docs/jornada/talentos.md#comum-campanha): seis raízes abertas, cada ramo até
// o avançado, encontros entre avançados vizinhos, confluências de três ramos e o centro.
import { describe, expect, it } from 'vitest';
import { buyTalent, gainRelic, newGenericRun, type JRun } from '../src/core/jornada/run';
import { comboBranches, suggestedRoute, talentState, type TalentContext } from '../src/core/jornada/talents';
import { jornadaData as data } from '../src/data/jornada';
import { loadJornada, saveJornada, withRootTree } from '../src/state/jornadaSave';

const common = data.talents.filter((t) => t.owner === 'commonNinja');
const node = (id: string) => common.find((t) => t.id === id)!;
const ctx = (owned: string[], points = 99): TalentContext => ({ owned, points, stageIndex: 9, unlocked: new Set(), elements: ['fire', null] });
const state = (id: string, owned: string[], points?: number) => talentState(node(id), data.talents, ctx(owned, points));

it.each([
  ['tCoreTools', 'tWireTrap', 'jWireTrap'],
  ['tCoreLeaf', 'tCHurricane', 'jLeafHurricane'],
])('migra a técnica de %s conforme a compra de %s', (core, talent, tech) => {
  const run = newGenericRun(4, 'adventurer', 'common', data);
  const old = { ...run, talents: [core], learned: [tech], moveset: [tech] };
  const converted = withRootTree(old);
  expect(converted.learned).not.toContain(tech);
  expect(converted.moveset).not.toContain(tech);
  expect(converted.moveset.length).toBeGreaterThan(0);
  const purchased = withRootTree({ ...old, talents: [core, talent] });
  expect(purchased.learned).toContain(tech);
  expect(purchased.moveset).toContain(tech);
  expect(withRootTree(purchased)).toBe(purchased);
});

it.each(['jWireTrap', 'jLeafHurricane'])('limpa %s também de um save já convertido no preview', (tech) => {
  const run = newGenericRun(4, 'adventurer', 'common', data);
  const baseTechnique = run.moveset[0]!;
  const preview = { ...run, learned: [tech], moveset: [baseTechnique, tech] };
  const converted = withRootTree(preview);
  expect(converted.learned).toEqual([]);
  expect(converted.moveset).toEqual([baseTechnique]);
  expect(converted.talentPoints).toBe(preview.talentPoints);
  expect(withRootTree(converted)).toBe(converted);
});

it('preserva a Armadilha de fios aprendida na árvore do Uchiha', () => {
  const run = newGenericRun(4, 'adventurer', 'uchiha', data);
  const saved = { ...run, talents: ['tUSteelWire'], learned: ['jWireTrap'], moveset: ['jWireTrap'] };
  expect(withRootTree(saved)).toBe(saved);
});

/** Um ramo inteiro, da raiz ao avançado, pelo lado esquerdo da bifurcação. */
const branchPath = (branch: string) => {
  const nodes = common.filter((t) => t.branch === branch && !t.requiresAll);
  const tier = (n: number) => nodes.filter((t) => t.tier === n);
  return [tier(1)[0]!.id, tier(2).find((t) => t.col === -1)!.id, tier(3)[0]!.id, tier(4)[0]!.id];
};

describe('árvore em raízes do Comum', () => {
  it('as seis raízes estão abertas desde o começo, sem núcleo', () => {
    const roots = common.filter((t) => t.tier === 1);
    expect(roots).toHaveLength(6);
    for (const r of roots) expect(state(r.id, [])).toBe('available');
    expect(common.some((t) => t.id.startsWith('tCore'))).toBe(false);
  });

  it('cada ramo vai da raiz ao avançado: raiz 1, bifurcação 2, meio 2, avançado 3', () => {
    for (const b of ['element', 'tools', 'leafStyle', 'clones', 'team', 'will']) {
      const path = branchPath(b);
      expect(path.map((id) => node(id).cost)).toEqual([1, 2, 2, 3]);
      expect(node(path[3]!).capstone).toBe(true);
      expect(common.filter((t) => t.branch === b && !t.requiresAll)).toHaveLength(5);
      expect(state(path[3]!, path.slice(0, 2))).toBe('locked');
      expect(state(path[3]!, path.slice(0, 3))).toBe('available');
    }
  });

  it('o encontro pede os avançados dos dois ramos vizinhos e custa 3', () => {
    const seal = node('tCElementalSeal');
    expect(seal.cost).toBe(3);
    expect(comboBranches(seal, data.talents).sort()).toEqual(['element', 'tools']);
    const element = branchPath('element');
    const tools = branchPath('tools');
    expect(state('tCElementalSeal', [...element, ...tools.slice(0, 3)])).toBe('locked');
    expect(state('tCElementalSeal', [...element, ...tools])).toBe('available');
    expect(common.filter((t) => t.tier === 5 && t.requiresAll?.length === 2)).toHaveLength(6);
  });

  it('a confluência pede os dois encontros vizinhos (três ramos) e custa 4', () => {
    const chain = node('tCChainBlast');
    expect(chain.cost).toBe(4);
    expect(comboBranches(chain, data.talents).sort()).toEqual(['element', 'leafStyle', 'tools']);
    expect(state('tCChainBlast', ['tCElementalSeal'])).toBe('locked');
    expect(state('tCChainBlast', ['tCElementalSeal', 'tCKunaiFist'])).toBe('available');
  });

  it('o centro pede duas das três confluências e custa 5', () => {
    const center = node('tCNinjaWay');
    expect(center.center).toBe(true);
    expect(center.cost).toBe(5);
    expect(state('tCNinjaWay', ['tCChainBlast'])).toBe('locked');
    expect(state('tCNinjaWay', ['tCChainBlast', 'tCNeverAlone'])).toBe('available');
    expect(state('tCNinjaWay', ['tCChainBlast', 'tCNeverAlone'], 4)).toBe('noPoints');
  });

  it('dois ramos e o encontro deles custam 19 pontos', () => {
    let run: JRun = { ...newGenericRun(3, 'adventurer', 'common', data), hero: 'commonNinja', elements: { commonNinja: 'fire' }, talentPoints: 19 };
    for (const id of [...branchPath('element'), ...branchPath('tools'), 'tCElementalSeal']) run = buyTalent(run, id, new Set(), data);
    expect(run.talents).toContain('tCElementalSeal');
    expect(run.talentPoints).toBe(0);
  });

  it('no Ninja Experiente, o Comum não ganha o primeiro ponto de talento da run', () => {
    const expert = newGenericRun(3, 'expert', 'common', data, new Set(), null, 'fire');
    const adventurer = newGenericRun(3, 'adventurer', 'common', data, new Set(), null, 'fire');
    expect(expert.hero).toBe('commonNinja');
    expect(expert.talentCut).toBe(1);
    expect(adventurer.talentCut).toBeUndefined();
    // Pergaminhos do Céu e da Terra: +2 pontos (o primeiro fica no corte).
    const e = gainRelic(expert, 'heavenEarthScrolls', data);
    expect(e.talentPoints - expert.talentPoints).toBe(1);
    expect(e.talentCut).toBeUndefined();
    expect(gainRelic(adventurer, 'heavenEarthScrolls', data).talentPoints - adventurer.talentPoints).toBe(2);
    expect(newGenericRun(3, 'expert', 'uchiha', data).talentCut).toBeUndefined();
  });

  it('rota sugerida: o encontro dos dois ramos fechados, só ele no caminho', () => {
    const owned = [...branchPath('element'), ...branchPath('tools')];
    expect(suggestedRoute('commonNinja', data.talents, ctx(owned))).toEqual({ target: 'tCElementalSeal', path: ['tCElementalSeal'], cost: 3 });
  });

  it('rota sugerida: com dois ramos vizinhos começados, o caminho até o encontro deles em ordem', () => {
    const owned = [branchPath('will')[0]!, ...branchPath('element').slice(0, 3)];
    const route = suggestedRoute('commonNinja', data.talents, ctx(owned))!;
    expect(route.target).toBe('tCInnerFlame');
    // Falta o avançado do Elemento, o resto do ramo da Determinação (um lado da bifurcação, meio e avançado) e o encontro.
    expect(route.path).toContain('tElementMaster');
    expect(route.path).toContain('tWillOfFire');
    expect(route.path.at(-1)).toBe('tCInnerFlame');
    expect(route.path.indexOf('tHardWork')).toBeLessThan(route.path.indexOf('tWillOfFire'));
    expect(route.cost).toBe(3 + 2 + 2 + 3 + 3);
  });

  it('rota sugerida: não escolhe ramo novo nem segue por caminho fechado', () => {
    expect(suggestedRoute('commonNinja', data.talents, ctx([]))).toBeNull();
    expect(suggestedRoute('commonNinja', data.talents, ctx(branchPath('element')))).toBeNull();
    const route = suggestedRoute('commonNinja', data.talents, ctx([branchPath('will')[0]!, 'tCStubborn', ...branchPath('element')]))!;
    expect(route.path).not.toContain('tGrit');
  });

  it('save antigo com rascunho carrega na árvore nova e devolve os pontos do quarto nó', () => {
    const mem = new Map<string, string>();
    const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const run = newGenericRun(4, 'adventurer', 'common', data);
    saveJornada(storage, run);
    const key = [...mem.keys()][0]!;
    const old = JSON.parse(mem.get(key)!);
    const saved = old.run ?? old;
    saved.draft = { core: 'tools', rerolls: 1 };
    saved.talents = ['tCoreTools', 'tKunaiPro', 'tWireTrap', 'tCNinjaPouch', 'tCArsenal'];
    saved.talentPoints = 1;
    mem.set(key, JSON.stringify(old));
    const loaded = loadJornada(storage, 'generic')!;
    expect('draft' in loaded).toBe(false);
    expect(loaded.talents).toEqual(['tKunaiPro', 'tWireTrap', 'tCNinjaPouch']);
    expect(loaded.talentPoints).toBe(3);
    expect(state('tCTrapMaster', loaded.talents)).toBe('available');
  });
});
