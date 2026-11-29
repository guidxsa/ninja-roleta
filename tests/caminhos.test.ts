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
