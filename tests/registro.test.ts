import { describe, expect, it } from 'vitest';
import { lastPlayedMode } from '../src/core/registro';

const arcade = (updatedAt: string) => ({ updatedAt });
const jornada = (updatedAt: string, mode: 'canon' | 'generic') => ({ updatedAt, mode });

describe('último modo jogado (contexto do Registro no Portão)', () => {
  it('sem nenhuma run, abre no Arcade', () => {
    expect(lastPlayedMode([], [])).toBe('roleta');
  });

  it('fica com a run mais recente entre o Arcade e a Jornada', () => {
    const runs = [arcade('2026-11-20T10:00:00.000Z'), arcade('2026-11-22T10:00:00.000Z')];
    expect(lastPlayedMode(runs, [jornada('2026-11-21T10:00:00.000Z', 'canon')])).toBe('roleta');
    expect(lastPlayedMode(runs, [jornada('2026-11-23T10:00:00.000Z', 'canon')])).toBe('story');
    expect(lastPlayedMode(runs, [jornada('2026-11-23T10:00:00.000Z', 'generic')])).toBe('path');
  });

  it('separa a História da Campanha pela run mais recente da Jornada', () => {
    const list = [jornada('2026-11-23T10:00:00.000Z', 'generic'), jornada('2026-11-24T08:00:00.000Z', 'canon')];
    expect(lastPlayedMode([], list)).toBe('story');
  });

  it('ignora data ilegível e, no empate, fica com o Arcade', () => {
    expect(lastPlayedMode([arcade('???')], [jornada('2026-11-23T10:00:00.000Z', 'generic')])).toBe('path');
    expect(lastPlayedMode([arcade('???')], [])).toBe('roleta');
    const same = '2026-11-23T10:00:00.000Z';
    expect(lastPlayedMode([arcade(same)], [jornada(same, 'canon')])).toBe('roleta');
  });
});
