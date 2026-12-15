import { describe, expect, it } from 'vitest';
import { jornadaAchievementsSection } from '../prototype/registry';
import { sceneMedia } from '../prototype/art';
import { jornadaAchievements } from '../src/data/jornada/achievements';

describe('registro', () => {
  it('cada modo mostra as conquistas dele e as comuns', () => {
    const rows = (mode?: 'story' | 'path') => jornadaAchievementsSection(new Set(), mode).match(/<li class="ach /g)!.length;
    const of = (mode: 'story' | 'path') => jornadaAchievements.filter((a) => !a.mode || a.mode === mode).length;
    expect(rows()).toBe(jornadaAchievements.length);
    expect(rows('story')).toBe(of('story'));
    expect(rows('path')).toBe(of('path'));
    expect(of('story') + of('path')).toBeGreaterThan(jornadaAchievements.length);
  });
});

describe('arte dos menus', () => {
  it('cada painel pede uma arte só', () => {
    for (const key of ['arcade', 'jornada', 'caminho-ninja'])
      for (const panel of [true, false]) expect((sceneMedia(key, panel) ?? '').split('data-scene=').length - 1).toBeLessThanOrEqual(1);
  });
});
