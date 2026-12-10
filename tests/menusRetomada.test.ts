import { describe, expect, it } from 'vitest';
import { modeCard } from '../prototype/modeCard';
import { campaignCarouselMarkup } from '../prototype/jornada/index';
import { ptBR as S } from '../src/data/strings/ptBR';
import { newGenericRun } from '../src/core/jornada/run';
import { jornadaData as data } from '../src/data/jornada';

describe('menus-retomada', () => {
  it('Campanha com partida salva: o carrossel abre na partida salva e a nova aventura é o segundo slide', () => {
    const run = newGenericRun(7, 'adventurer', 'common', data);
    const html = campaignCarouselMarkup(run);
    const saved = html.indexOf('data-slide="saved"');
    const fresh = html.indexOf('data-slide="new"');
    expect(saved).toBeGreaterThan(-1);
    expect(fresh).toBeGreaterThan(saved);
    // O primeiro slide é o visível; o segundo nasce escondido. Os pontos seguem a mesma ordem.
    expect(html).toMatch(/data-slide="new" aria-hidden="true"/);
    expect(html).not.toMatch(/data-slide="saved"[^>]*aria-hidden/);
    expect(html.indexOf('aria-label="Partida salva"></button>')).toBeLessThan(html.indexOf('aria-label="Nova aventura"></button>'));
    expect(html).toContain('campaign-continue-action');
  });

  it('Campanha com partida salva: o card mostra o estágio atual nos losangos', () => {
    const run = { ...newGenericRun(7, 'adventurer', 'common', data), stageIndex: 1 };
    const pips = campaignCarouselMarkup(run).match(/campaign-pips[^]*?<\/span>/)![0];
    expect(pips.match(/<i/g)).toHaveLength(data.generic.stages.length);
    expect(pips.match(/class="on"/g)).toHaveLength(2);
  });

  it('chip do desempenho do Arcade: diz Histórico antes dos números', () => {
    const html = modeCard({ id: 'spin', art: '', name: 'Aventureiro', desc: 'x', cta: 'Jogar', form: 'arcade',
      cover: { note: '8 runs', history: { id: 'adventurer', label: 'Ver', tag: S.roleta.lobby.historyTag } } });
    expect(html).toMatch(/data-history="adventurer"[^>]*>.*Histórico<\/span> · 8 runs<\/button>/s);
  });

  it('janela Classe aleatória: a recompensa só na faixa', () => {
    expect(S.jornada.genericStart.randomDesc).not.toMatch(/relíquia/);
    expect(S.jornada.genericStart.randomReward).toMatch(/relíquia/);
  });
});
