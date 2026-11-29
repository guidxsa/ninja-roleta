// Aventureiro e Ninja Experiente no lugar das quatro dificuldades (docs/decisoes.md, item 53).
import { describe, expect, it } from 'vitest';
import { scaleVillain } from '../src/core/difficulty';
import { canContinueCycle, drewRandomly, newGenericRun, newRandomGenericRun, newRun } from '../src/core/jornada/run';
import { createRoletaPlayer } from '../src/core/roleta/player';
import { canContinueRoleta, newRoletaRun } from '../src/core/roleta/run';
import { roletaData } from '../src/data/roleta/index';
import { gameData } from '../src/data/index';
import { jornadaData } from '../src/data/jornada';
import { newJornadaAchievements } from '../src/data/jornada/achievements';
import { ptBR as S } from '../src/data/strings/ptBR';
import { villainsById } from '../src/data/villains';
import type { JornadaRunRecord } from '../src/state/jornadaRuns';
import { emptyProfile, expertOpen, loadProfile, saveProfile, syncExpertUnlock } from '../src/state/profile';
import type { RunRecord } from '../src/state/runHistory';

const cards = gameData.balance.difficulty.cards;

describe('dois caminhos', () => {
  it('só existem o Aventureiro e o Ninja Experiente, com os nomes na tela', () => {
    expect(Object.keys(gameData.balance.difficulty.multipliers)).toEqual(['adventurer', 'expert']);
    expect([S.difficulty.adventurer.name, S.difficulty.expert.name]).toEqual(['Aventureiro', 'Ninja Experiente']);
    expect(gameData.balance.difficulty.default).toBe('adventurer');
  });

  it('cada card escolhe o caminho: Girar a origem e Seis lutas por ciclo; História; Escolher e Classe aleatória', () => {
    expect(cards.arcade).toEqual({ spin: 'adventurer', cycle: 'expert' });
    expect(cards.story).toBe('adventurer');
    expect(cards.campaign).toEqual({ pick: 'adventurer', random: 'expert' });
  });

  it('a História começa no Aventureiro', () => {
    expect(newRun(3, cards.story, jornadaData).difficulty).toBe('adventurer');
  });

  it('Escolher a classe é o Aventureiro, sem a relíquia do sorteio; a Classe aleatória é o Ninja Experiente, com ela', () => {
    const picked = newGenericRun(3, cards.campaign.pick, 'common', jornadaData, new Set(), null, 'fire');
    expect([picked.difficulty, drewRandomly(picked)]).toEqual(['adventurer', false]);
    for (let seed = 1; seed <= 5; seed++) {
      const random = newRandomGenericRun(seed, cards.campaign.random, jornadaData);
      expect([random.difficulty, random.classPick, drewRandomly(random)]).toEqual(['expert', 'random', true]);
    }
  });

  it('o Ninja Experiente tem vilões mais fortes que o Aventureiro', () => {
    const z = villainsById.zabuza!;
    expect(scaleVillain(z, 'expert', gameData).hp).toBeGreaterThan(scaleVillain(z, 'adventurer', gameData).hp);
    expect(jornadaData.j.enemyStrength.expert).toBeGreaterThan(jornadaData.j.enemyStrength.adventurer);
  });

  it('Uchiha e Hyuuga liberam vencendo como Aventureiro, não como Ninja Experiente', () => {
    const won = (d: 'adventurer' | 'expert') => ({ ...newGenericRun(1, d, 'common', jornadaData, new Set(), null, 'fire'), status: 'victory' as const });
    expect(newJornadaAchievements(won('adventurer'), new Set())).toContain('j_unlockUchiha');
    expect(newJornadaAchievements(won('expert'), new Set())).not.toContain('j_unlockUchiha');
  });
});

describe('infinito do Ninja Experiente (decisoes.md, item 53)', () => {
  it('a Campanha vencida como Ninja Experiente segue de ciclo; o Aventureiro e a História não', () => {
    const won = (run: ReturnType<typeof newRun>) => ({ ...run, status: 'victory' as const });
    expect(canContinueCycle(won(newRandomGenericRun(3, cards.campaign.random, jornadaData)), jornadaData)).toBe(true);
    expect(canContinueCycle(won(newGenericRun(3, cards.campaign.pick, 'common', jornadaData, new Set(), null, 'fire')), jornadaData)).toBe(false);
    expect(canContinueCycle(won(newRun(3, cards.story, jornadaData)), jornadaData)).toBe(false);
  });

  it('o Arcade vencido como Ninja Experiente segue de ciclo; como Aventureiro, não', () => {
    const p = createRoletaPlayer({ lineageId: 'common', elements: ['fire'], jinchuuriki: false } as never, roletaData);
    const won = (d: 'adventurer' | 'expert') => ({ ...newRoletaRun(p, d), status: 'victory' as const });
    expect(canContinueRoleta(won(cards.arcade.cycle), roletaData)).toBe(true);
    expect(canContinueRoleta(won(cards.arcade.spin), roletaData)).toBe(false);
  });

  it('a etiqueta de infinito diz o ciclo alcançado', () => {
    expect(S.ui.infiniteTag(2)).toBe('Infinito · ciclo 2');
  });
});

describe('cadeado do Ninja Experiente (decisoes.md, item 53)', () => {
  const run = (o: Partial<RunRecord>) => ({ id: 'a', startedAt: '2026-11-28T00:00:00Z', status: 'victory', difficulty: 'adventurer', ...o }) as RunRecord;
  const jrun = (o: Partial<JornadaRunRecord>) => ({ mode: 'generic', status: 'victory', difficulty: 'adventurer', ...o }) as JornadaRunRecord;

  it('cada modo libera com uma vitória no Aventureiro dele, e um não libera o outro', () => {
    const p0 = emptyProfile();
    expect([expertOpen(p0, 'roleta'), expertOpen(p0, 'path')]).toEqual([false, false]);
    const arcade = syncExpertUnlock(p0, [run({})], []);
    expect([expertOpen(arcade, 'roleta'), expertOpen(arcade, 'path')]).toEqual([true, false]);
    const campanha = syncExpertUnlock(p0, [], [jrun({})]);
    expect([expertOpen(campanha, 'roleta'), expertOpen(campanha, 'path')]).toEqual([false, true]);
  });

  it('não libera com derrota, com vitória no Ninja Experiente nem com a História', () => {
    const p0 = emptyProfile();
    expect(syncExpertUnlock(p0, [run({ status: 'defeat' }), run({ difficulty: 'expert' })], [jrun({ mode: 'canon' }), jrun({ difficulty: 'expert' })])).toBe(p0);
  });

  it('a liberação fica no perfil depois que a vitória sai do histórico', () => {
    const st = new Map<string, string>();
    const storage = { getItem: (k: string) => st.get(k) ?? null, setItem: (k: string, v: string) => void st.set(k, v) };
    saveProfile(storage, syncExpertUnlock(emptyProfile(), [run({})], []));
    const loaded = loadProfile(storage);
    expect(syncExpertUnlock(loaded, [], [])).toBe(loaded);
    expect(expertOpen(loaded, 'roleta')).toBe(true);
  });
});
