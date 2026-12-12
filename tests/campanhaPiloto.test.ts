// Piloto da run da Campanha (docs/visual/run-campanha.md): as contas sem DOM da Mesa do estrategista (dica do nó), da
// Ficha da equipe em páginas e do baú da relíquia, mais o pager comum que a Ficha do Arcade também usa.
import { describe, expect, it } from 'vitest';
import { memberState, newGenericRun, newRun, nodeChoices, shopOffer, type JRun } from '../src/core/jornada/run';
import { jornadaData as data } from '../src/data/jornada';
import { ptBR as S } from '../src/data/strings/ptBR';
import { ACTIONS, nodePreview, routeNumbers, shopRecommendations } from '../prototype/jornada/mapTable';
import { memberPages, talentProgress } from '../prototype/jornada/teamSheet';
import { canTake, chestOpenUp, chestPick, chestStart, chestTake } from '../prototype/jornada/relicChest';
import { nextPage, prevPage, savedPage } from '../prototype/pager';
import { jornadaHost } from '../prototype/jornadaHost';
import { initSession } from '../prototype/roleta/session';
import { expertOpen, loadProfile } from '../src/state/profile';

const run = (): JRun => newGenericRun(7, 'adventurer', 'common', data, new Set(), null, 'fire');

describe('Mesa do estrategista: dica do nó', () => {
  it('na luta comum, mostra o grupo de inimigos possíveis do trecho, sem sortear', () => {
    const r = run();
    const stage = data.generic.stages[0]!;
    const first = nodeChoices(r).find((n) => n.kind === 'fight');
    expect(first).toBeDefined();
    const p = nodePreview(r, first!);
    const pool = new Set((first!.row < data.j.map.easyRows ? stage.easyFights : stage.fights).flat());
    expect(p.foes.length).toBe(pool.size);
    for (const id of p.foes) expect(pool.has(id)).toBe(true);
    expect(p.reward).toBe(S.jornada.stopKindDesc.fight);
  });

  it('no chefe, mostra quem espera; no desconhecido, nada', () => {
    const r = run();
    const boss = r.map!.nodes.find((n) => n.kind === 'boss')!;
    const p = nodePreview(r, boss);
    expect(p.boss).toBe(true);
    expect(p.foes).toEqual(data.generic.stages[0]!.bosses[r.bossPlan[0] ?? 0]);
    const unknown = { ...boss, kind: 'unknown' as const };
    expect(nodePreview(r, unknown).foes).toEqual([]);
    expect(nodePreview(r, unknown).reward).toBe(S.jornada.map.unknownDesc);
  });

  it('inclui Itachi e Kisame apenas quando a elite rara pode sair', () => {
    const r = { ...run(), stageIndex: 2 };
    const elite = { id: 'elite', row: 0, col: 0, kind: 'elite' as const, next: [] };
    expect(nodePreview(r, elite).foes).not.toContain('itachi');
    expect(nodePreview({ ...r, difficulty: 'expert' }, elite).foes).toEqual(expect.arrayContaining(['itachi', 'kisame']));
  });

  it('a rota leva número só quando há dois destinos do mesmo tipo', () => {
    const a = { id: 'a', row: 0, col: 0, kind: 'fight' as const, next: [] };
    const b = { id: 'b', row: 0, col: 1, kind: 'fight' as const, next: [] };
    const c = { id: 'c', row: 0, col: 2, kind: 'rest' as const, next: [] };
    const n = routeNumbers([a, b, c]);
    expect(n.get('a')).toBe(1);
    expect(n.get('b')).toBe(2);
    expect(n.has('c')).toBe(false);
  });
});

describe('Ficha da equipe em páginas', () => {
  it('o líder tem Técnicas, Talentos e Bolsa; o apoio, só Técnicas', () => {
    const r = run();
    expect(memberPages(r, r.hero)).toEqual(['techs', 'talents', 'bag']);
    expect(memberPages(r, 'someSupport')).toEqual(['techs']);
  });

  it('Talentos mostra cada ramo em etapas, começando do zero, e os pontos', () => {
    const r = run();
    const p = talentProgress(r, new Set());
    expect(p.branches.length).toBeGreaterThan(0);
    for (const b of p.branches) {
      expect(b.total).toBeGreaterThanOrEqual(1);
      expect(b.got).toBe(0);
    }
    expect(p.combos).toEqual([]);
    expect(p.points).toBe(r.talentPoints);
  });

  it('um talento aprendido conta uma etapa do ramo dele', () => {
    const r = run();
    const root = data.talents.find((n) => n.owner === r.hero && n.tier === 1 && !n.requiresAll)!;
    const p = talentProgress({ ...r, talents: [...r.talents, root.id] }, new Set());
    expect(p.branches.find((b) => b.branch === root.branch)!.got).toBe(1);
  });

  it('na História a Ficha também abre (o líder com as três páginas)', () => {
    const story = newRun(7, 'adventurer', data);
    expect(memberPages(story, story.hero)).toHaveLength(3);
    expect(() => talentProgress(story, new Set())).not.toThrow();
  });

  it('na História, o ramo só fica completo com o talento final', () => {
    const story = newRun(7, 'adventurer', data);
    const finals = data.talents.filter((n) => n.owner === story.hero && n.capstone && !n.requiresAll && !n.center);
    expect(finals.length).toBeGreaterThan(0);
    for (const final of finals) {
      const before = data.talents.filter((n) => n.owner === story.hero && n.branch === final.branch && n.tier < final.tier && !n.requiresAll).map((n) => n.id);
      const branch = (talents: string[]) => talentProgress({ ...story, talents }, new Set()).branches.find((b) => b.branch === final.branch)!;
      expect(branch(before).got, final.id).toBeLessThan(branch(before).total);
      expect(branch([...before, final.id]).got, final.id).toBe(branch(before).total);
    }
  });
});

describe('baú da relíquia', () => {
  it('chefe: fechado, abre com três medalhões, Pegar só depois de escolher', () => {
    let s = chestStart(['a', 'b', 'c'], false);
    expect(s.stage).toBe('closed');
    expect(canTake(s)).toBe(false);
    expect(chestPick(s, 'a')).toBe(s);
    s = chestOpenUp(s);
    expect(s.stage).toBe('open');
    expect(canTake(s)).toBe(false);
    expect(chestTake(s).stage).toBe('open');
    s = chestPick(s, 'b');
    expect(canTake(s)).toBe(true);
    s = chestPick(s, 'c');
    expect(s.pick).toBe('c');
    expect(chestPick(s, 'z').pick).toBe('c');
    expect(chestTake(s).stage).toBe('taken');
  });

  it('tesouro: um medalhão, já escolhido ao abrir; no Instantâneo o baú já vem aberto', () => {
    const s = chestOpenUp(chestStart(['x'], false));
    expect(s.pick).toBe('x');
    expect(canTake(s)).toBe(true);
    expect(chestStart(['a', 'b', 'c'], true).stage).toBe('open');
  });
});

describe('pager comum', () => {
  it('a seta e o teclado dão a volta; o deslize para nas pontas', () => {
    expect(nextPage(3, 3, true)).toBe(1);
    expect(nextPage(3, 3, false)).toBe(3);
    expect(prevPage(1, 3, true)).toBe(3);
    expect(prevPage(1, 3, false)).toBe(1);
    expect(nextPage(1, 2, true)).toBe(2);
    expect(nextPage(2, 2, true)).toBe(1);
  });

  it('a página guardada só vale se a Ficha tem essa página', () => {
    const store = { v: '3', getItem: () => store.v, setItem: () => {} };
    expect(savedPage('k', 3, store)).toBe(3);
    expect(savedPage('k', 1, store)).toBe(1);
    expect(savedPage('k', 2, null)).toBe(1);
  });
});

describe('coluna da mesa (campanha-coluna)', () => {
  it('as ações da build pertencem ao líder', () => {
    expect([...ACTIONS]).toEqual(['talents', 'moveset']);
  });

  it('recomenda primeiro a relíquia mais cara que cabe no saldo, depois tratamento e treino', () => {
    const base = run();
    const unit = memberState(base, base.hero, data);
    const r = { ...base, ryo: 5000, members: { ...base.members, [base.hero]: { ...unit, hp: unit.hp - 1 } } };
    const offer = shopOffer(r, data);
    const recs = shopRecommendations(r);
    expect(recs.map((p) => p.kind)).toEqual(['relic', 'treatment', 'training']);
    expect(recs[0]?.price).toBe(Math.max(...offer.relics.map((p) => p.price)));
    expect(shopRecommendations({ ...r, ryo: 0 })).toEqual([]);
  });

  it('omite o tratamento quando a equipe está inteira e recomenda só o que é comprável', () => {
    const base = run();
    const prices = shopOffer(base, data);
    const r = { ...base, ryo: Math.min(...prices.relics.map((p) => p.price)) };
    const recs = shopRecommendations(r);
    expect(recs[0]?.kind).toBe('relic');
    expect(recs.some((p) => p.kind === 'treatment')).toBe(false);
    expect(recs.every((p) => p.price <= r.ryo)).toBe(true);
  });

  it('omite o treino enquanto houver corte de pontos de talento', () => {
    const r = { ...run(), ryo: 5000, talentCut: 1 };
    expect(shopRecommendations(r).some((p) => p.kind === 'training')).toBe(false);
    expect(shopRecommendations({ ...r, talentCut: 0 }).some((p) => p.kind === 'training')).toBe(true);
  });
});

it('grava o Ninja Experiente da Campanha no perfil ao registrar a vitória', () => {
  const values = new Map<string, string>();
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => void values.set(key, value) };
  initSession(storage, 7);
  jornadaHost.recordJornada({ ...run(), status: 'defeat' });
  expect(expertOpen(loadProfile(jornadaHost.storage), 'path')).toBe(false);
  jornadaHost.recordJornada({ ...run(), status: 'victory' });
  expect(expertOpen(loadProfile(jornadaHost.storage), 'path')).toBe(true);
  expect(expertOpen(loadProfile(jornadaHost.storage), 'roleta')).toBe(false);
});
