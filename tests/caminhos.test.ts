// Aventureiro e Ninja Experiente no lugar das quatro dificuldades (docs/decisoes.md, item 53).
import { describe, expect, it } from 'vitest';
import { scaleVillain } from '../src/core/difficulty';
import { drewRandomly, newGenericRun, newRandomGenericRun, newRun } from '../src/core/jornada/run';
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
