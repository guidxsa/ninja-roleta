// Linha de classe do card de continuar da Campanha (tarefa continuar-classe).
import { describe, expect, it } from 'vitest';
import { newGenericRun } from '../src/core/jornada/run';
import { jornadaData as data } from '../src/data/jornada';
import { runClassLabel } from '../prototype/jornada/index';

describe('classe da run salva', () => {
  it('Comum com elemento: classe e elemento', () => {
    const run = newGenericRun(7, 'adventurer', 'common', data, new Set(), null, 'water');
    expect(runClassLabel(run)).toEqual({ label: 'Comum · Água', element: 'water' });
  });
  it('Comum sem elemento: Prodígio, sem ícone', () => {
    const run = newGenericRun(7, 'adventurer', 'common', data, new Set(), null, null);
    expect(runClassLabel(run)).toEqual({ label: 'Comum · Prodígio', element: null });
  });
  it('Uchiha: sempre do Fogo, com o segundo elemento quando ele já saiu', () => {
    const run = newGenericRun(7, 'adventurer', 'uchiha', data);
    expect(runClassLabel(run)).toEqual({ label: 'Uchiha · Fogo', element: 'fire' });
    expect(runClassLabel({ ...run, secondElement: 'wind' }).label).toBe('Uchiha · Fogo e Vento');
  });
  it('Hyuuga: só a classe', () => {
    const run = newGenericRun(7, 'adventurer', 'hyuuga', data);
    expect(runClassLabel(run)).toEqual({ label: 'Hyuuga', element: null });
  });
});
