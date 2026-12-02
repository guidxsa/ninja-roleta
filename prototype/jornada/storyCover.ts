import { icon, modeStamp } from '../art';
import { mountCarousel } from '../carousel.cjs';
import { esc, h } from '../dom';
import { ptBR } from '../../src/data/strings/ptBR';

export interface StoryCoverFace {
  id: 'classico' | 'nova' | 'continuar';
  choice: 'naruto' | 'sasuke' | 'start' | 'continue';
  description: string;
  art: string;
  stage?: string;
  dialog?: boolean;
}

export function enableStoryArcPreview(modal: HTMLElement, showOverview: boolean): void {
  const picture = modal.querySelector<HTMLElement>('.jpersp-art');
  const description = modal.querySelector('.jpersp-desc');
  if (!picture || !description) return;
  picture.id = 'story-arc-preview-art';
  description.id = 'story-arc-preview-desc';
  description.setAttribute('aria-live', 'polite');

  const buttons = [...modal.querySelectorAll<HTMLElement>('.jarcs [data-arc]')].map(arc => {
    const id = arc.dataset.arc!;
    const art = arc.querySelector('.jarc-art')!;
    const text = ptBR.jornada.start.arcInfo[id] ?? ptBR.jornada.stages[id] ?? id;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `${arc.className} story-arc-button`;
    button.setAttribute('aria-controls', 'story-arc-preview-art story-arc-preview-desc');
    button.setAttribute('aria-pressed', 'false');
    button.append(...arc.childNodes);
    arc.className = 'story-arc-option';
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
    overviewButton = h(`<button type="button" class="btn small story-arc-overview" aria-controls="story-arc-preview-art story-arc-preview-desc" hidden>
      ${icon('chevron')} Visão geral
    </button>`);
    close.before(overviewButton);
    heading.tabIndex = -1;
    modal.classList.add('story-overview');

    // As descrições invisíveis reservam o espaço que o texto mais alto ocupa em cada largura.
    const copy = h(`<div class="story-arc-copy">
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

export function createStoryCover(name: string, faces: readonly StoryCoverFace[], showDetails: boolean): HTMLElement {
  const labels: Record<StoryCoverFace['id'], string> = { classico: name, nova: 'Nova partida', continuar: 'Continuar' };
  const coverId = name.toLowerCase();
  const sliding = faces.length > 1;
  const card = h(`<article class="parchment mode-card story-cover-card${showDetails ? ' story-cover-card--touch' : ''}" data-cover-id="${esc(coverId)}">
    <div class="mode-body story-cover-body">
      <section class="game-carousel" aria-label="Opções de ${esc(name)}"${sliding ? ' aria-roledescription="carrossel" tabindex="0"' : ''}>
        <div class="game-carousel__viewport">
          ${faces.map((face, i) => {
            const classical = face.id === 'classico';
            const hasDetail = !classical || !sliding;
            const titleId = `story-cover-${coverId}-${face.id}`;
            return `<div class="game-carousel__slide game-carousel__slide--cover"${sliding ? ` role="group" aria-roledescription="slide" aria-label="${i + 1} de ${faces.length}"` : ''}>
              <button type="button" class="mode-cover-face story-cover-face" data-cover-face="${face.id}" data-choice="${face.choice}"${face.dialog ? ' aria-haspopup="dialog"' : ''}
                  aria-labelledby="${titleId}"${hasDetail ? ` aria-describedby="${titleId}-detail"` : ''}>
                <span class="art-frame" aria-hidden="true"${face.stage ? ` data-arc="${esc(face.stage)}"` : ''}>${face.art}</span>
                ${hasDetail ? `<span class="${classical ? 'story-cover-status' : 'story-cover-stage'}" id="${titleId}-detail">${esc(face.description)}</span>` : ''}
                <span class="mode-cover-caption" id="${titleId}">${modeStamp('historia')}<span class="mode-cover-name">${esc(labels[face.id])}</span></span>
                ${showDetails && classical && face.dialog ? `<span class="story-cover-details-icon" aria-hidden="true">${icon('info')}</span>` : ''}
              </button>
            </div>`;
          }).join('')}
        </div>
        ${sliding ? `<div class="game-carousel__indicators" role="group" aria-label="Escolher slide">
          ${faces.map(face => `<button type="button" aria-label="${esc(labels[face.id])}"></button>`).join('')}
        </div>
        <span class="game-carousel__status" aria-live="polite" aria-atomic="true"></span>` : ''}
      </section>
    </div>
    <span class="scroll-roll l" aria-hidden="true"></span><span class="scroll-roll r" aria-hidden="true"></span>
  </article>`);
  if (sliding) mountCarousel(card.querySelector<HTMLElement>('.game-carousel')!);
  return card;
}
