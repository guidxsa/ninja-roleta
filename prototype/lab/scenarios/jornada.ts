// Cenários da Jornada que não precisam de run em andamento: entrada e as duas telas de início.
import { campaignScreen, entryScreen, pathSetupScreen } from '../../jornada';
import { profiles } from '../fixtures/profiles';
import { pathRun, saveRun, storyRun } from '../fixtures/jornada';
import { loadJornada } from '../../../src/state/jornadaSave';
import { jornadaRunRecord, recordJornadaRun } from '../../../src/state/jornadaRuns';
import { balance } from '../../../src/data/balance';
import type { LabContext, Scenario } from '../types';
import { journeyCardExperiments } from './journeyCard';

/** As telas da Jornada esperam o corpo no modo Jornada (como `runJornada` deixa). */
const jornada =
  (screen: (ctx: LabContext) => Promise<unknown>) =>
  (ctx: LabContext): Promise<unknown> => {
    document.body.classList.add('mode-jornada');
    return screen(ctx);
  };

/** Abre a janela de um card (perspectiva da História, cardápio ou Classe aleatória) logo depois de montar a tela. */
function openPerspective(screen: Promise<unknown>, id: 'naruto' | 'sasuke' | 'pick' | 'random'): Promise<unknown> {
  document.querySelector<HTMLElement>(`.gate-modes button[data-choice="${id}"]`)?.click();
  return screen;
}

export const jornadaScenarios: Scenario[] = [
  ...journeyCardExperiments,
  {
    id: 'jornada.entry',
    title: 'Entrada da Jornada (sem save)',
    group: 'Jornada',
    mount: jornada((ctx) => entryScreen(ctx.jornadaHost, null)),
  },
  {
    // Modo Animado (cena viva): cada quadro é uma página própria, então ligar aqui não vaza. Desmarque o Instantâneo.
    id: 'jornada.entry:animado',
    title: 'Entrada da Jornada no modo Animado (cena viva)',
    group: 'Jornada',
    mount: jornada((ctx) => {
      document.documentElement.toggleAttribute('data-animated', true);
      return entryScreen(ctx.jornadaHost, null);
    }),
  },
  {
    id: 'jornada.entry:saved',
    title: 'Entrada com Caminho Ninja salvo e conquistas recentes',
    group: 'Jornada',
    profile: profiles.mid,
    setup: (s) => saveRun(s, pathRun()),
    mount: jornada((ctx) => entryScreen(ctx.jornadaHost, loadJornada(ctx.storage, 'generic'))),
  },
  {
    id: 'jornada.entry:full',
    title: 'Entrada com tudo liberado',
    group: 'Jornada',
    profile: profiles.full,
    setup: (s) => saveRun(s, storyRun()),
    mount: jornada((ctx) => entryScreen(ctx.jornadaHost, loadJornada(ctx.storage, 'canon'))),
  },
  {
    id: 'jornada.story.pick',
    title: 'Modo História: escolher a perspectiva',
    group: 'Jornada',
    mount: jornada((ctx) => campaignScreen(ctx.jornadaHost, null)),
  },
  {
    id: 'jornada.story.pick:saved',
    title: 'Perspectiva com a História salva (arco atual marcado)',
    group: 'Jornada',
    setup: (s) => saveRun(s, storyRun()),
    mount: jornada((ctx) => campaignScreen(ctx.jornadaHost, loadJornada(ctx.storage, 'canon'))),
  },
  {
    id: 'jornada.story.pick:other',
    title: 'Perspectiva com a História e a Campanha salvas (cada uma no próprio save)',
    group: 'Jornada',
    setup: (s) => {
      saveRun(s, pathRun());
      saveRun(s, storyRun());
    },
    mount: jornada((ctx) => campaignScreen(ctx.jornadaHost, loadJornada(ctx.storage, 'canon'))),
  },
  {
    id: 'jornada.story.pick:history',
    title: 'Perspectiva sem save, com runs da História até o Exame (Ondas concluído)',
    group: 'Jornada',
    setup: (s) => {
      const max = balance.history.maxRuns;
      recordJornadaRun(s, jornadaRunRecord({ ...storyRun(11), status: 'defeat', stageIndex: 0 }, new Date(Date.UTC(2026, 10, 1))), max);
      recordJornadaRun(s, jornadaRunRecord({ ...storyRun(12), status: 'defeat', stageIndex: 1 }, new Date(Date.UTC(2026, 10, 2))), max);
    },
    mount: jornada((ctx) => campaignScreen(ctx.jornadaHost, null)),
  },
  {
    id: 'jornada.story.pick:full',
    title: 'Perspectiva com tudo liberado',
    group: 'Jornada',
    profile: profiles.full,
    mount: jornada((ctx) => campaignScreen(ctx.jornadaHost, null)),
  },
  {
    id: 'jornada.story.dialog',
    title: 'Janela do Naruto (História salva no Exame, com histórico)',
    group: 'Jornada',
    setup: (s) => {
      recordJornadaRun(s, jornadaRunRecord({ ...storyRun(12), status: 'defeat', stageIndex: 2 }, new Date(Date.UTC(2026, 10, 2))), balance.history.maxRuns);
      saveRun(s, { ...storyRun(), stageIndex: 1 });
    },
    mount: jornada((ctx) => openPerspective(campaignScreen(ctx.jornadaHost, loadJornada(ctx.storage, 'canon')), 'naruto')),
  },
  {
    id: 'jornada.story.dialog:sasuke',
    title: 'Janela do Sasuke (em breve)',
    group: 'Jornada',
    mount: jornada((ctx) => openPerspective(campaignScreen(ctx.jornadaHost, null), 'sasuke')),
  },
  {
    id: 'jornada.path.menu',
    title: 'Campanha: cardápio de classes (tudo liberado)',
    group: 'Jornada',
    profile: profiles.full,
    mount: jornada((ctx) => openPerspective(pathSetupScreen(ctx.jornadaHost), 'pick')),
  },
  {
    id: 'jornada.path.menu:locked',
    title: 'Campanha: cardápio com Uchiha e Hyuuga travados',
    group: 'Jornada',
    mount: jornada((ctx) => openPerspective(pathSetupScreen(ctx.jornadaHost), 'pick')),
  },
  {
    id: 'jornada.path.random',
    title: 'Campanha: Classe aleatória (o que pode sair e a recompensa)',
    group: 'Jornada',
    profile: profiles.full,
    mount: jornada((ctx) => openPerspective(pathSetupScreen(ctx.jornadaHost), 'random')),
  },
  {
    id: 'jornada.path.setup',
    title: 'Caminho Ninja: preparação (classes travadas)',
    group: 'Jornada',
    mount: jornada((ctx) => pathSetupScreen(ctx.jornadaHost)),
  },
  {
    id: 'jornada.path.setup:saved',
    title: 'Caminho Ninja com a run salva (Continuar e nova run)',
    group: 'Jornada',
    setup: (s) => saveRun(s, pathRun()),
    mount: jornada((ctx) => pathSetupScreen(ctx.jornadaHost)),
  },
  {
    id: 'jornada.path.setup:saved-uchiha',
    title: 'Caminho Ninja com uma run Uchiha salva (classe no card de continuar)',
    group: 'Jornada',
    setup: (s) => saveRun(s, pathRun(7, 'adventurer', 'uchiha')),
    mount: jornada((ctx) => pathSetupScreen(ctx.jornadaHost)),
  },
  {
    id: 'jornada.path.setup:saved-hyuuga',
    title: 'Caminho Ninja com uma run Hyuuga salva (classe sem elemento no card de continuar)',
    group: 'Jornada',
    setup: (s) => saveRun(s, pathRun(7, 'adventurer', 'hyuuga')),
    mount: jornada((ctx) => pathSetupScreen(ctx.jornadaHost)),
  },
  {
    id: 'jornada.path.setup:other',
    title: 'Caminho Ninja com a História e a Campanha salvas (cada uma no próprio save)',
    group: 'Jornada',
    setup: (s) => {
      saveRun(s, storyRun());
      saveRun(s, pathRun());
    },
    mount: jornada((ctx) => pathSetupScreen(ctx.jornadaHost)),
  },
  {
    id: 'jornada.path.setup:full',
    title: 'Caminho Ninja com todas as classes e o visual do Sasuke',
    group: 'Jornada',
    profile: profiles.full,
    mount: jornada((ctx) => pathSetupScreen(ctx.jornadaHost)),
  },
];
