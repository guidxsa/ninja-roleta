import { describe, expect, it } from 'vitest';
import { createRoletaPlayer } from '../src/core/roleta/player';
import { newRoletaRun, villainFor } from '../src/core/roleta/run';
import { roletaVillainsById } from '../src/data/roleta/villains';
import { roletaData } from '../src/data/roleta/index';
import { ptBR as S } from '../src/data/strings/ptBR';

describe('correções da v0.98.0', () => {
  it('relatório de missão: a ficha do vilão depende da etapa do quadro (step), não da etapa onde a run parou', () => {
    const p = createRoletaPlayer({ lineageId: null, elements: ['fire'], jinchuuriki: false }, roletaData);
    const run = newRoletaRun(p, 'adventurer');
    const id = Object.keys(roletaVillainsById)[0]!;
    const atStep = (step: number) => villainFor({ ...run, step, villainId: id }, roletaVillainsById, roletaData);
    const boss = roletaData.cycle.length - 1;
    // O mesmo vilão como Genin (etapa 0) e na etapa do chefe tem vida diferente: o quadro precisa passar o próprio step.
    expect(atStep(0).hp).not.toBe(atStep(boss).hp);
  });

  it('Espólio: a linha do XP da luta', () => {
    expect(S.roleta.run.spoilsXp(40)).toBe('+40 XP da luta');
  });
});
