import { describe, expect, it } from 'vitest';
import { newRun } from '../src/core/jornada/run';
import { jornadaData } from '../src/data/jornada';
import { JORNADA_SAVE_KEYS, loadJornada } from '../src/state/jornadaSave';
import { JORNADA_RUNS_KEY, jornadaRunRecord, loadJornadaRuns } from '../src/state/jornadaRuns';
import { knownDifficulty, loadRuns, RUNS_STORAGE_KEY, type KeyValueStorage } from '../src/state/runHistory';

// Perfis de antes dos dois caminhos guardam `easy`, `normal`, `hard` ou `hardcore`. Um registro desses derrubava o
// Histórico inteiro do modo (o Registro lê o nome da dificuldade) e uma run salva carregava com multiplicador inexistente.

function memoryStorage(): KeyValueStorage {
  const data = new Map<string, string>();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v) };
}

const origin = { lineageId: 'commonNinja', elements: [], jinchuuriki: false };
const arcadeRecord = (id: string, difficulty?: string) => ({
  id, startedAt: '', updatedAt: '', origin, status: 'defeat', furthestStage: 0, revivesUsed: 0, ...(difficulty ? { difficulty } : {}),
});

describe('dificuldades antigas nos dados salvos', () => {
  it('knownDifficulty aceita só os dois caminhos', () => {
    expect(knownDifficulty('adventurer')).toBe('adventurer');
    expect(knownDifficulty('expert')).toBe('expert');
    for (const old of ['easy', 'normal', 'hard', 'hardcore', 42, null]) expect(knownDifficulty(old)).toBeUndefined();
  });

  it('Arcade: a dificuldade antiga sai do registro, e os outros registros ficam como estavam', () => {
    const st = memoryStorage();
    st.setItem(RUNS_STORAGE_KEY, JSON.stringify([arcadeRecord('a', 'expert'), arcadeRecord('b', 'hardcore'), arcadeRecord('c')]));
    const runs = loadRuns(st);
    expect(runs.map((r) => r.id)).toEqual(['a', 'b', 'c']);
    expect(runs.map((r) => r.difficulty)).toEqual(['expert', undefined, undefined]);
    expect('difficulty' in runs[1]!).toBe(false);
  });

  it('Jornada: o registro com dificuldade antiga vira Aventureiro', () => {
    const st = memoryStorage();
    const ok = jornadaRunRecord({ ...newRun(1, 'expert', jornadaData), status: 'defeat' }, new Date(0));
    const old = { ...jornadaRunRecord({ ...newRun(2, 'adventurer', jornadaData), status: 'defeat' }, new Date(0)), difficulty: 'hard' };
    st.setItem(JORNADA_RUNS_KEY, JSON.stringify([ok, old]));
    expect(loadJornadaRuns(st).map((r) => r.difficulty)).toEqual(['expert', 'adventurer']);
  });

  it('save da História com dificuldade antiga carrega como Aventureiro', () => {
    const st = memoryStorage();
    st.setItem(JORNADA_SAVE_KEYS.canon, JSON.stringify({ ...newRun(3, 'adventurer', jornadaData), difficulty: 'normal' }));
    expect(loadJornada(st, 'canon')?.difficulty).toBe('adventurer');
  });
});
