import { describe, expect, it } from 'vitest';
import { isPassage } from '../src/core/jornada/events';
import { currentEvent, newRun, resolveEvent } from '../src/core/jornada/run';
import { chapterAt } from '../src/core/jornada/trail';
import { jornadaData as data } from '../src/data/jornada';
import { ptBR as S } from '../src/data/strings/ptBR';

const J = S.jornada;

// Estrutura das cenas da História (docs/jornada/historia.md#capitulos): capítulos, quadros, passagens e extras.
describe('cenas da História', () => {
  it('capítulos: onze, cobrem todas as paradas de cada arco, com nome e abertura', () => {
    expect(data.stages.flatMap((s) => s.chapters ?? [])).toHaveLength(11);
    for (const st of data.stages) {
      expect(st.chapters!.reduce((n, c) => n + c.stops, 0), st.id).toBe(st.stops.length);
      for (const c of st.chapters!) {
        expect(J.chapters[c.id]?.name, c.id).toBeTruthy();
        expect(J.chapters[c.id]!.intro.length, c.id).toBeGreaterThan(0);
      }
    }
    const first = chapterAt(data.stages, 0, 0)!;
    expect([first.n, first.total, first.start]).toEqual([1, 11, 0]);
    const last = chapterAt(data.stages, 3, data.stages[3]!.stops.length - 1)!;
    expect(last.n).toBe(11);
    expect(chapterAt(data.stages, 3, 99)).toBeNull();
  });

  it('quadros: cada quadro de abertura tem o texto, e toda cena tem texto para a vaga dela', () => {
    for (const def of Object.values(data.events)) {
      const lines = J.events[def.id]?.panels ?? [];
      expect(lines.length, def.id).toBe(def.panels?.length ?? 0);
      for (const l of lines) expect(l, def.id).toBeTruthy();
      if (def.art) expect(def.art, def.id).toMatch(/^[a-z0-9-]+$/);
    }
  });

  it('despedida na ponte: a abertura e o quadro com as escolhas têm vagas próprias', () => {
    const farewell = data.events.hakuFarewell!;
    expect(farewell.panels).toEqual([{ art: 'ponte-vazia' }]);
    expect(farewell.art).toBe('ponte-neve');
    expect(farewell.options.map((option) => option.id)).toEqual(['ownWay', 'bury']);
  });

  it.each([
    ['itachiKisame', 'extra-itachi-sasuke', 'itachi-kisame'],
    ['tsunade', 'extra-jiraiya-tsunade', 'tsunade'],
  ])('evento %s: o quadro de abertura tem arte própria', (id, opening, main) => {
    expect(data.events[id]!.panels?.[0]).toEqual({ art: opening });
    expect(data.events[id]!.art).toBe(main);
  });

  it('passagens: a parada avança sem dar nada', () => {
    let run = newRun(3, 'adventurer', data);
    const stops = data.stages[1]!.stops;
    run = { ...run, stageIndex: 1, stopIndex: stops.findIndex((s) => s.id === 'funeral') };
    expect(isPassage(currentEvent(run, data)!)).toBe(true);
    expect(currentEvent(run, data)!.panels).toEqual([{ face: 'iruka' }, { face: 'hiruzen' }]);
    const out = resolveEvent(run, 'continue', true, data);
    expect(out.gains).toEqual([]);
    expect([out.run.ryo, out.run.xp, out.run.talentPoints]).toEqual([run.ryo, run.xp, run.talentPoints]);
    expect(out.done).toBe(true);
  });

  it('quadros extras: apontam para passagens com quem está em cena e não ficam na trilha', () => {
    const stops = data.stages.flatMap((s) => s.stops);
    const extras = stops.flatMap((s) => (s.extra ? [s.extra] : []));
    expect(extras.length).toBeGreaterThanOrEqual(3);
    const played = new Set(stops.flatMap((s) => (s.kind === 'event' ? [s.event, ...(s.then ?? [])] : [])));
    for (const id of extras) {
      const def = data.events[id]!;
      expect(isPassage(def), id).toBe(true);
      expect(J.names[def.face!], id).toBeTruthy();
      expect(played.has(id), id).toBe(false);
    }
  });

  it.each([
    ['treeClimbing', 'treeTrainingAfter', 'extra-sasuke-arvore'],
    ['toadSummon', 'sasukeChidori', 'extra-kakashi-sasuke'],
    ['neji', 'shikamaruTemari', 'extra-shikamaru-temari'],
  ])('quadro extra da parada %s: uma cena curta acessível pela prancha', (stopId, id, art) => {
    const stop = data.stages.flatMap((stage) => stage.stops).find((stop) => stop.id === stopId);
    expect(stop?.extra).toBe(id);
    expect(data.events[id]).toMatchObject({ category: 'passage', art, options: [{ id: 'continue', effects: [] }] });
  });
});
