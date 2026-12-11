import { describe, expect, it } from 'vitest';
import { fightSummary } from '../prototype/jornada/index';
import { memberState, newGenericRun } from '../src/core/jornada/run';
import type { JBattle } from '../src/core/jornada/types';
import { jornadaData as data } from '../src/data/jornada';

describe('recompensa da Campanha', () => {
  it('o cartão mostra o que cada um recuperou de verdade, inclusive quem caiu', () => {
    const run = newGenericRun(7, 'adventurer', 'common', data);
    const [a, b] = run.supports;
    const hero = memberState(run, run.hero, data);
    const ally = (defId: string, hp: number, chakra: number, down = false) => ({ side: 'ally', defId, hp, chakra, down });
    const second = memberState(run, a!, data);
    const battle = {
      round: 6,
      fighters: [ally(run.hero, hero.hp - 10, hero.chakra - 3), ally(a!, 0, second.chakra, true), ...(b ? [ally(b, memberState(run, b, data).hp, memberState(run, b, data).chakra)] : []), { side: 'enemy', defId: 'x', hp: 0, chakra: 0, down: true }],
    } as unknown as JBattle;
    const s = fightSummary(battle, { ...run, talentPoints: run.talentPoints + 2 }, run);
    expect(s.talent).toBe(2);
    expect(s.rounds).toBe(6);
    expect(s.healed[run.hero]).toEqual({ hp: 10, chakra: 3 });
    expect(s.healed[a!]).toEqual({ hp: second.hp, chakra: 0 });
    if (b) expect(s.healed[b]).toEqual({ hp: 0, chakra: 0 });
    expect(s.healed).not.toHaveProperty('x');
  });
});
