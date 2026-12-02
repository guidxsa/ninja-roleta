import { describe, expect, it } from 'vitest';
import { loadSettings, SETTINGS_KEY } from '../prototype/roleta/session';

const storage = (value: unknown) => {
  const data: Record<string, string> = { [SETTINGS_KEY]: JSON.stringify(value) };
  return { getItem: (k: string) => data[k] ?? null, setItem: (k: string, v: string) => void (data[k] = v), removeItem: (k: string) => void delete data[k] };
};

describe('último modo jogado nas preferências (contexto do Registro no Portão)', () => {
  it('lê um modo válido e descarta o resto', () => {
    expect(loadSettings(storage({ lastMode: 'story' })).lastMode).toBe('story');
    expect(loadSettings(storage({ lastMode: 'path' })).lastMode).toBe('path');
    expect(loadSettings(storage({ lastMode: 'roleta' })).lastMode).toBe('roleta');
    expect(loadSettings(storage({ lastMode: 'outro' })).lastMode).toBeUndefined();
    expect(loadSettings(storage({})).lastMode).toBeUndefined();
  });
});
