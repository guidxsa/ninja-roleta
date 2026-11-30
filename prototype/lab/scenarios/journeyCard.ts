import { campaignScreen, pathSetupScreen, playStop } from '../../jornada';
import { arcMedia, icon } from '../../art';
import { esc, h, openDialog } from '../../dom';
import { stageId, type JRun } from '../../../src/core/jornada/run';
import { jornadaData } from '../../../src/data/jornada';
import { ptBR } from '../../../src/data/strings/ptBR';
import { loadJornada } from '../../../src/state/jornadaSave';
import { pathRun, playUntil, saveRun, storyRun } from '../fixtures/jornada';
import { profiles } from '../fixtures/profiles';
import type { LabContext, Scenario } from '../types';
import { createJourneyCarousel, type JourneyFace } from './journeyCarousel';
import { mountCarousel } from '../../carousel.cjs';

type Mode = 'canon' | 'generic';
type Variant = 'atual' | 'primeiro-acesso' | 'deslizar' | 'botoes' | 'detalhes' | 'detalhes-novo' | 'carrossel' | 'carrossel-novo' | 'cartoes' | 'cartoes-novo' | 'capas' | 'capas-novo' | 'capas-toque' | 'capas-toque-novo';
type Choice = 'resume' | 'new';

const modes = [
  { id: 'historia', name: 'História', mode: 'canon' },
  { id: 'campanha', name: 'Campanha', mode: 'generic' },
] as const;
const variants = [
  { id: 'cartoes', name: 'Capa fixa e cartões ilustrados com save' },
  { id: 'cartoes-novo', name: 'Capa fixa e cartão ilustrado no primeiro acesso' },
  { id: 'carrossel', name: 'Carrossel de cartões com save' },
  { id: 'carrossel-novo', name: 'Carrossel de cartões no primeiro acesso' },
  { id: 'detalhes', name: 'Informações, Nova jornada e Carregar' },
  { id: 'detalhes-novo', name: 'Informações e Nova jornada no primeiro acesso' },
  { id: 'atual', name: 'Coluna atual com partida salva' },
  { id: 'primeiro-acesso', name: 'Cartão sem partida salva' },
  { id: 'deslizar', name: 'Cartão deslizante com partida salva' },
  { id: 'botoes', name: 'Cartão com as duas ações visíveis' },
] as const;

const coverVariants = [
  { id: 'capas', name: 'Carrossel de capas com save' },
  { id: 'capas-novo', name: 'Carrossel de capas no primeiro acesso' },
  { id: 'capas-toque', name: 'Capas com ícone de detalhes e toque ampliado' },
  { id: 'capas-toque-novo', name: 'Capas com toque ampliado no primeiro acesso' },
] as const;

export const journeyCardExperiments: Scenario[] = modes.flatMap(({ id, name, mode }) =>
  (mode === 'canon' ? [...coverVariants, ...variants] : variants).map(({ id: variant, name: variantName }) => ({
    id: `jornada.experimento.${id}:${variant}`,
    title: `Experimento · ${name} · ${variantName}`,
    group: 'Jornada',
    ...(variant !== 'primeiro-acesso' && !variant.endsWith('-novo') ? {
      profile: profiles.full,
      setup: (storage: LabContext['storage']) => {
        saveRun(storage, mode === 'canon'
          ? playUntil(storyRun(1), 'writtenTest')
          : playUntil(pathRun(7), run => run.stageIndex === 1));
        if (mode === 'generic' && variant === 'atual') {
          saveRun(storage, playUntil(pathRun(7, 'expert'), run => run.stageIndex === 2));
        }
      },
    } : {}),
    mount: (ctx: LabContext) => mount(ctx, mode, variant),
  })),
);

async function mount(ctx: LabContext, mode: Mode, variant: Variant): Promise<unknown> {
  document.body.classList.add('mode-jornada');
  const saved = loadJornada(ctx.storage, mode);
  const result = mode === 'canon' ? campaignScreen(ctx.jornadaHost, saved) : pathSetupScreen(ctx.jornadaHost);
  if (variant !== 'atual') {
    const choice = mode === 'canon' ? 'naruto' : saved?.difficulty === 'expert' ? 'random' : 'pick';
    const touchPreview = variant === 'capas-toque' || variant === 'capas-toque-novo';
    if (variant === 'carrossel' || variant === 'carrossel-novo') {
      mountIllustratedChoices(choice, mode, saved, 'carousel');
    } else if (variant === 'cartoes' || variant === 'cartoes-novo') {
      mountIllustratedChoices(choice, mode, saved, 'tiles');
    } else if (variant === 'capas' || variant === 'capas-novo' || touchPreview) {
      mountIllustratedChoices(choice, mode, saved, 'covers', touchPreview);
    } else {
      mountCard(choice, variant);
    }
  }
  const selected = await result;
  if (selected) return playStop(ctx.jornadaHost, selected);
  return 'Voltou da entrada';
}

function mountIllustratedChoices(choice: string, mode: Mode, saved: JRun | null, layout: 'carousel' | 'tiles' | 'covers', touchPreview = false): void {
  const root = document.querySelector<HTMLElement>('.gate.jhub')!;
  const original = root.querySelector<HTMLButtonElement>(`.gate-modes button[data-choice="${choice}"]`)!;
  const progress = root.querySelector('.jprogress, .campaign-continue');
  const resume = progress?.querySelector<HTMLButtonElement>('[data-choice^=continue]') ?? undefined;
  const title = original.querySelector('.mode-txt > b')?.textContent ?? '';
  const firstStage = stageId(mode === 'canon' ? storyRun() : pathRun(), jornadaData);
  const firstArt = arcMedia(firstStage);
  const oldArt = original.querySelector('.mode-art')?.innerHTML ?? '';
  const savedArt = progress?.querySelector('.jthumb')?.innerHTML;
  const savedStatus = [
    progress?.querySelector(':is(.jprogress-row, .campaign-progress-chapter) b')?.textContent,
    progress?.querySelector(layout === 'carousel' ? ':is(.jprogress-bar, .campaign-progress-meter) b' : ':is(.jprogress-row, .campaign-progress-chapter) p')?.textContent,
  ].filter(Boolean).join(' · ');
  const continueFace: JourneyFace | undefined = resume && saved ? {
    id: 'continuar',
    label: 'Continuar',
    title: 'Carregar partida',
    description: savedStatus,
    art: savedArt || firstArt || oldArt,
    stage: stageId(saved, jornadaData),
    activate: () => resume.click(),
  } : undefined;
  const classicFace: JourneyFace = {
    id: 'classico',
    label: 'Sobre',
    title,
    description: 'Ver informações',
    art: oldArt,
    dialog: true,
    activate: () => {
      if (mode === 'canon') {
        original.click();
        if (layout === 'tiles') queueMicrotask(() => document.querySelector('.jpersp-modal')?.classList.add('lab-info-only'));
        if (layout === 'covers') queueMicrotask(() => enableArcPreview(touchPreview));
      } else {
        openCampaignInfo(root, original, layout === 'carousel' ? { resume } : undefined);
      }
    },
  };
  const newFace: JourneyFace = {
    id: 'nova',
    label: 'Nova jornada',
    title: 'Nova jornada',
    description: ptBR.jornada.stages[firstStage] ?? firstStage,
    art: firstArt ?? oldArt,
    stage: firstStage,
    dialog: Boolean(saved) || mode === 'generic',
    activate: () => startNewJourney(original, choice),
  };
  const saveFaces = continueFace ? [continueFace] : [];
  const card = layout === 'covers' ? createJourneyCoverCarousel(title, [classicFace, newFace, ...saveFaces], touchPreview)
    : layout === 'carousel' ? createJourneyCarousel(title, [...saveFaces, classicFace, newFace])
    : createJourneyTiles(classicFace, [newFace, ...saveFaces]);
  replaceCard(root, original, card);
  if (layout === 'covers') {
    root.classList.add('lab-story-art');
    const sasuke = root.querySelector<HTMLButtonElement>('.mode-card[data-choice=sasuke]');
    if (sasuke) {
      const lockedFace: JourneyFace = {
        id: 'classico', label: 'Sasuke', title: 'Sasuke', description: 'Em breve',
        art: sasuke.querySelector('.mode-art')?.innerHTML ?? '',
        dialog: true,
        activate: () => {
          sasuke.click();
          queueMicrotask(() => document.querySelector('.jpersp[data-campaign=sasuke]')?.classList.add('lab-story-art'));
        },
      };
      replaceCard(root, sasuke, createJourneyCoverCarousel('Sasuke', [lockedFace], touchPreview));
    }
  }
}

function enableArcPreview(showOverview: boolean): void {
  const modal = document.querySelector('.jpersp[data-campaign=naruto]');
  if (!modal) return;
  const picture = modal.querySelector<HTMLElement>('.jpersp-art');
  const description = modal.querySelector('.jpersp-desc');
  if (!picture || !description) return;
  modal.classList.add('lab-story-art');
  picture.id = 'lab-arc-preview-art';
  description.id = 'lab-arc-preview-desc';
  description.setAttribute('aria-live', 'polite');

  const buttons = [...modal.querySelectorAll<HTMLElement>('.jarcs [data-arc]')].map(arc => {
    const id = arc.dataset.arc!;
    const art = arc.querySelector('.jarc-art')!;
    const text = ptBR.jornada.start.arcInfo[id] ?? ptBR.jornada.stages[id] ?? id;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `${arc.className} lab-arc-button`;
    button.setAttribute('aria-controls', 'lab-arc-preview-art lab-arc-preview-desc');
    button.setAttribute('aria-pressed', 'false');
    button.append(...arc.childNodes);
    arc.className = 'lab-arc-option';
    arc.removeAttribute('tabindex');
    arc.removeAttribute('data-tip');
    arc.append(button);
    return { id, art, text, button };
  });

  const close = modal.querySelector('.modal-head [data-close]');
  const heading = modal.querySelector<HTMLElement>('.modal-head h2');
  let overviewButton: HTMLElement | undefined;
  if (showOverview && close && heading) {
    const initialArt = [...picture.childNodes];
    const initialText = description.textContent ?? '';
    overviewButton = h(`<button type="button" class="btn small lab-arc-overview" aria-controls="lab-arc-preview-art lab-arc-preview-desc" hidden>
      ${icon('chevron')} Visão geral
    </button>`);
    close.before(overviewButton);
    heading.tabIndex = -1;
    modal.classList.add('lab-story-overview');

    // As descrições invisíveis reservam o espaço que o texto mais alto ocupa em cada largura.
    const copy = h(`<div class="lab-arc-copy">
      ${[initialText, ...buttons.map(option => option.text)].map(text => `<span aria-hidden="true">${esc(text)}</span>`).join('')}
    </div>`);
    description.before(copy);
    copy.append(description);

    const backToOverview = overviewButton;
    backToOverview.addEventListener('click', () => {
      delete picture.dataset.arc;
      picture.replaceChildren(...initialArt);
      description.textContent = initialText;
      buttons.forEach(({ button }) => button.setAttribute('aria-pressed', 'false'));
      backToOverview.hidden = true;
      modal.scrollTop = 0;
      heading.focus({ preventScroll: true });
    });
  }

  for (const { id, art, text, button } of buttons) {
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-pressed') === 'true') return;
      picture.dataset.arc = id;
      picture.replaceChildren(...Array.from(art.childNodes, node => node.cloneNode(true)));
      description.textContent = text;
      buttons.forEach(option => option.button.setAttribute('aria-pressed', String(option.button === button)));
      if (overviewButton) overviewButton.hidden = false;
    });
  }
}

function createJourneyCoverCarousel(name: string, faces: JourneyFace[], touchPreview: boolean): HTMLElement {
  const labels: Record<string, string> = { classico: name, nova: 'Nova partida', continuar: 'Continuar' };
  const coverId = name.toLowerCase();
  const sliding = faces.length > 1;
  const card = h(`<article class="parchment mode-card lab-cover-card${touchPreview ? ' lab-cover-card--touch' : ''}" data-cover-id="${esc(coverId)}">
    <div class="mode-body lab-cover-body">
      <section class="game-carousel" aria-label="Opções de ${esc(name)}"${sliding ? ' aria-roledescription="carrossel" tabindex="0"' : ''}>
        <div class="game-carousel__viewport">
          ${faces.map((face, i) => {
            const classical = face.id === 'classico';
            const hasDetail = !classical || !sliding;
            const titleId = `lab-cover-${coverId}-${face.id}`;
            return `<div class="game-carousel__slide game-carousel__slide--cover"${sliding ? ` role="group" aria-roledescription="slide" aria-label="${i + 1} de ${faces.length}"` : ''}>
              <button type="button" class="mode-cover-face lab-cover-face" data-cover-face="${face.id}"${face.dialog ? ' aria-haspopup="dialog"' : ''}
                  aria-labelledby="${titleId}"${hasDetail ? ` aria-describedby="${titleId}-detail"` : ''}>
                <span class="art-frame" aria-hidden="true"${face.stage ? ` data-arc="${esc(face.stage)}"` : ''}>${face.art}</span>
                ${hasDetail ? `<span class="${classical ? 'lab-cover-status' : 'lab-cover-stage'}" id="${titleId}-detail">${esc(face.description)}</span>` : ''}
                <span class="mode-cover-caption lab-cover-caption" id="${titleId}">${esc(labels[face.id] ?? face.label)}</span>
                ${touchPreview && classical && face.dialog ? `<span class="lab-cover-details-icon" aria-hidden="true">${icon('info')}</span>` : ''}
              </button>
            </div>`;
          }).join('')}
        </div>
        ${sliding ? `<div class="game-carousel__indicators" role="group" aria-label="Escolher slide">
          ${faces.map(face => `<button type="button" aria-label="${esc(labels[face.id] ?? face.label)}"></button>`).join('')}
        </div>
        <span class="game-carousel__status" aria-live="polite" aria-atomic="true"></span>` : ''}
      </section>
    </div>
    <span class="scroll-roll l" aria-hidden="true"></span><span class="scroll-roll r" aria-hidden="true"></span>
  </article>`);
  for (const face of faces) {
    card.querySelector(`[data-cover-face="${face.id}"]`)!.addEventListener('click', face.activate);
  }
  if (sliding) mountCarousel(card.querySelector<HTMLElement>('.game-carousel')!);
  return card;
}

function createJourneyTiles(cover: JourneyFace, actions: JourneyFace[]): HTMLElement {
  const card = h(`<article class="parchment mode-card lab-journey-card lab-stage-card" aria-label="${esc(cover.title)}">
    <div class="mode-body lab-stage-body">
      <span class="mode-art art-frame art-ink" aria-hidden="true">${cover.art}</span>
      <div class="lab-stage-copy">
        <div class="lab-card-heading"><h2>${esc(cover.title)}</h2>
          <button type="button" class="lab-card-info" data-stage-option="classico" aria-haspopup="dialog">Informações</button>
        </div>
        <div class="lab-stage-options">
          ${actions.map(action => `<button type="button" class="lab-stage-action" data-stage-option="${action.id}"
              aria-labelledby="lab-option-${action.id}" aria-describedby="lab-stage-${action.id}"${action.dialog ? ' aria-haspopup="dialog"' : ''}>
            <span class="lab-stage-art art-frame" aria-hidden="true">${action.art}</span>
            <span class="lab-stage-caption">
              <span><strong id="lab-option-${action.id}">${esc(action.label)}</strong>
                <small id="lab-stage-${action.id}">${esc(action.description)}</small></span>
              ${icon('chevron')}
            </span>
          </button>`).join('')}
        </div>
      </div>
    </div>
    <span class="scroll-roll l" aria-hidden="true"></span><span class="scroll-roll r" aria-hidden="true"></span>
  </article>`);
  for (const action of [cover, ...actions]) {
    card.querySelector(`[data-stage-option="${action.id}"]`)!.addEventListener('click', action.activate);
  }
  return card;
}

function mountCard(choice: string, variant: Variant): void {
  const root = document.querySelector<HTMLElement>('.gate.jhub')!;
  const original = root.querySelector<HTMLButtonElement>(`.gate-modes button[data-choice="${choice}"]`)!;
  const oldProgress = root.querySelector('.jprogress, .campaign-continue');
  const resume = oldProgress?.querySelector<HTMLButtonElement>('[data-choice^=continue]');
  const title = choice === 'pick' ? 'Aventureiro' : original.querySelector('.mode-txt > b')?.textContent ?? '';
  const description = original.querySelector('.mode-txt > small')?.textContent ?? '';
  const chapter = oldProgress?.querySelector(':is(.jprogress-row, .campaign-progress-chapter) b')?.textContent ?? '';
  const detail = oldProgress?.querySelector(':is(.jprogress-row, .campaign-progress-chapter) p')?.textContent ?? '';
  const percent = oldProgress?.querySelector(':is(.jprogress-bar, .campaign-progress-meter) b')?.textContent ?? '';
  const progress = [chapter, detail].filter(Boolean).join(' · ');
  const savedSummary = `<div class="lab-card-progress"><span>${esc(progress)}</span><b>${esc(percent)}</b></div>`;
  const sliding = variant === 'deslizar' && Boolean(resume);
  const both = variant === 'botoes' && Boolean(resume);
  const detailed = variant === 'detalhes' || variant === 'detalhes-novo';
  const head = detailed ? `<div class="lab-card-heading"><h2>${esc(title)}</h2>
    <button type="button" class="lab-card-info" data-action="info" aria-haspopup="dialog">Informações</button>
  </div>` : `<h2>${esc(title)}</h2>`;
  const detailedActions = `<div class="lab-card-detailed-actions">
    ${resume ? `<button type="button" class="lab-card-load" data-action="resume" aria-labelledby="lab-load-label" aria-describedby="lab-load-stage">
      <span class="lab-card-thumbnail" aria-hidden="true"></span>
      <span class="lab-card-load-copy">
        <strong id="lab-load-label">Carregar partida</strong>
        <span id="lab-load-stage">${esc(chapter)} · ${esc(percent)}</span>
      </span>
      ${icon('chevron')}
    </button>` : ''}
    <button type="button" class="btn${resume ? '' : ' primary'}" data-action="new">Nova jornada</button>
  </div>`;
  const tabs = sliding ? `<div class="lab-card-tabs" role="tablist" aria-label="Opções da partida">
    <button type="button" role="tab" id="lab-tab-resume" aria-controls="lab-pane-resume" data-tab="resume">Partida salva</button>
    <button type="button" role="tab" id="lab-tab-new" aria-controls="lab-pane-new" data-tab="new">Nova jornada</button>
  </div>` : '';
  const actions = both ? `<div class="lab-card-actions">
    <button type="button" class="btn primary" data-action="resume">Continuar</button>
    <button type="button" class="btn" data-action="new">Nova jornada</button>
  </div>` : '';
  const panes = detailed ? detailedActions : sliding ? `<div class="lab-card-deck">
    <div id="lab-pane-resume" class="lab-card-pane" role="tabpanel" aria-labelledby="lab-tab-resume" data-pane="resume">${savedSummary}
      <button type="button" class="btn primary" data-action="resume">Continuar</button>
    </div>
    <div id="lab-pane-new" class="lab-card-pane" role="tabpanel" aria-labelledby="lab-tab-new" data-pane="new">
      <p>${esc(description)}</p><button type="button" class="btn primary" data-action="new">Iniciar nova jornada</button>
    </div>
  </div>` : both ? `${savedSummary}${actions}` : `<p>${esc(description)}</p>
    <button type="button" class="btn primary" data-action="new">Iniciar nova jornada</button>`;
  const card = h(`<article class="parchment mode-card lab-journey-card" aria-label="${esc(title)}" data-variant="${variant}">
    <div class="mode-body lab-card-body">
      <div class="lab-card-copy">${head}${tabs}${panes}</div>
    </div>
    <span class="scroll-roll l" aria-hidden="true"></span><span class="scroll-roll r" aria-hidden="true"></span>
  </article>`);
  const art = original.querySelector('.mode-art')!.cloneNode(true);
  card.querySelector('.lab-card-body')!.prepend(art);
  const thumb = oldProgress?.querySelector('.jthumb');
  if (thumb && detailed) card.querySelector('.lab-card-thumbnail')?.append(thumb.cloneNode(true));
  replaceCard(root, original, card);

  card.addEventListener('click', event => {
    const action = (event.target as HTMLElement).closest<HTMLElement>('[data-action]')?.dataset.action;
    if (action === 'resume') resume?.click();
    if (action === 'info') {
      if (choice === 'naruto') {
        original.click();
        queueMicrotask(() => document.querySelector('.jpersp-modal')?.classList.add('lab-info-only'));
      } else {
        openCampaignInfo(root, original);
      }
    }
    if (action === 'new') startNewJourney(original, choice);
  });

  if (sliding) enableSlide(card);
}

function replaceCard(root: HTMLElement, original: HTMLButtonElement, card: HTMLElement): void {
  const originalCard = original.closest<HTMLElement>('.mode-card') ?? original;
  card.style.cssText = originalCard.style.cssText;
  originalCard.before(card);
  originalCard.classList.add('lab-card-original');
  originalCard.hidden = true;

  // Os controles reais continuam na tela do Lab para delegar ações, sem reservar espaço na composição.
  root.classList.add('lab-journey-hub');
  root.querySelectorAll<HTMLElement>('.gate-aside > :not(.jstart-back), .jcamp-status').forEach(element => {
    element.classList.add('lab-card-original');
    element.hidden = true;
  });
}

function startNewJourney(original: HTMLButtonElement, choice: string): void {
  original.click();
  if (choice === 'naruto') {
    queueMicrotask(() => document.querySelector<HTMLButtonElement>('.jpersp [data-pick=start]')?.click());
  }
}

function openCampaignInfo(
  root: HTMLElement,
  original: HTMLButtonElement,
  actions?: { resume?: HTMLButtonElement },
): void {
  const stages = root.querySelector('.jpath-stages-card');
  const paths = [...root.querySelectorAll('.gate-modes button:is([data-choice=pick], [data-choice=random])')].map(path => ({
    name: path?.querySelector('.mode-txt > b')?.textContent ?? '',
    description: path?.querySelector('.mode-txt > small')?.textContent ?? '',
  }));
  const dialog = h(`<div class="modal jpersp-modal" aria-label="Sobre a Campanha">
    <div class="modal-body jmodal jpersp lab-campaign-info">
      <div class="modal-head"><h2>Campanha</h2>
        <button type="button" class="btn small close" data-close aria-label="Fechar">${icon('close')}</button>
      </div>
      <section></section>
      <dl>${paths.map(path => `<dt>${esc(path.name)}</dt><dd>${esc(path.description)}</dd>`).join('')}</dl>
      ${actions ? `<div class="jpersp-actions">
        ${actions.resume ? '<button type="button" class="btn primary big" data-info-action="resume">Continuar</button>' : ''}
        <button type="button" class="btn big${actions.resume ? '' : ' primary'}" data-info-action="new">Nova jornada</button>
      </div>` : ''}
    </div>
  </div>`);
  if (stages) dialog.querySelector('section')!.append(...Array.from(stages.children, child => child.cloneNode(true)));
  dialog.addEventListener('click', event => {
    const target = event.target as HTMLElement;
    const action = target.closest<HTMLElement>('[data-info-action]')?.dataset.infoAction;
    if (event.target === dialog || target.closest('[data-close]') || action) dialog.remove();
    if (action === 'resume') actions?.resume?.click();
    if (action === 'new') original.click();
  });
  openDialog(dialog);
}

function enableSlide(card: HTMLElement): void {
  const tabs = [...card.querySelectorAll<HTMLButtonElement>('[data-tab]')];
  const panes = [...card.querySelectorAll<HTMLElement>('[data-pane]')];
  let active: Choice = 'resume';
  const select = (choice: Choice, focus = false) => {
    if (!focus && panes.some(pane => pane.dataset.pane !== choice && pane.contains(document.activeElement))) {
      focus = true;
    }
    active = choice;
    card.dataset.active = choice;
    tabs.forEach(tab => {
      const selected = tab.dataset.tab === choice;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    panes.forEach(pane => { pane.inert = pane.dataset.pane !== choice; });
  };
  select('resume');
  tabs.forEach(tab => tab.addEventListener('click', () => select(tab.dataset.tab as Choice)));
  card.querySelector('[role=tablist]')!.addEventListener('keydown', event => {
    const key = (event as KeyboardEvent).key;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    const choice = key === 'Home' ? 'resume' : key === 'End' ? 'new' : active === 'resume' ? 'new' : 'resume';
    select(choice, true);
  });
  let start: { x: number; y: number; id: number } | undefined;
  card.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || (event.target as HTMLElement).closest('button, a')) return;
    start = { x: event.clientX, y: event.clientY, id: event.pointerId };
    card.setPointerCapture(event.pointerId);
  });
  card.addEventListener('pointercancel', () => { start = undefined; });
  card.addEventListener('pointerup', event => {
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = undefined;
    if (Math.abs(dx) < 45 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    select(dx < 0 ? 'new' : 'resume');
  });
}
