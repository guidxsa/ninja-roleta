import { icon } from '../../art';
import { esc, h } from '../../dom';

export interface JourneyFace {
  id: string;
  label: string;
  title: string;
  description: string;
  art: string;
  stage?: string;
  dialog?: boolean;
  activate: () => void;
}

export function createJourneyCarousel(name: string, faces: JourneyFace[]): HTMLElement {
  const card = h(`<article class="parchment mode-card lab-journey-carousel" aria-label="${esc(name)}" aria-roledescription="carrossel">
    <div class="lab-carousel-body">
      <div class="lab-carousel-window">
        <div class="lab-carousel-track">
          ${faces.map(face => `<div class="lab-carousel-pane" id="lab-face-${face.id}" role="tabpanel" aria-labelledby="lab-select-${face.id}">
            <button type="button" class="lab-carousel-face" data-face="${face.id}"${face.dialog ? ' aria-haspopup="dialog"' : ''}>
              <span class="mode-art art-frame art-ink" aria-hidden="true">${face.art}</span>
              <span class="lab-carousel-caption">
                <span><strong>${esc(face.title)}</strong><small>${esc(face.description)}</small></span>
                ${icon('chevron')}
              </span>
            </button>
          </div>`).join('')}
        </div>
      </div>
      <div class="lab-carousel-select" role="tablist" aria-label="Opções de ${esc(name)}">
        ${faces.map(face => `<button type="button" role="tab" id="lab-select-${face.id}" aria-controls="lab-face-${face.id}">${esc(face.label)}</button>`).join('')}
      </div>
    </div>
    <span class="scroll-roll l" aria-hidden="true"></span><span class="scroll-roll r" aria-hidden="true"></span>
  </article>`);
  const viewport = card.querySelector<HTMLElement>('.lab-carousel-window')!;
  const track = card.querySelector<HTMLElement>('.lab-carousel-track')!;
  const tabs = [...card.querySelectorAll<HTMLButtonElement>('[role=tab]')];
  const panels = [...card.querySelectorAll<HTMLElement>('[role=tabpanel]')];
  let active = 0;
  const select = (index: number, focus = false) => {
    const movingFocus = panels[active]?.contains(document.activeElement) && index !== active;
    active = index;
    card.dataset.activeFace = faces[index]!.id;
    track.style.setProperty('--lab-face', String(index));
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
      const panel = panels[i]!;
      panel.inert = i !== index;
      if (i === index) panel.removeAttribute('aria-hidden');
      else panel.setAttribute('aria-hidden', 'true');
    });
    if (focus || movingFocus) tabs[index]?.focus();
  };
  select(0);
  tabs.forEach((tab, i) => tab.addEventListener('click', () => select(i)));
  card.querySelector('[role=tablist]')!.addEventListener('keydown', event => {
    const key = (event as KeyboardEvent).key;
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(key)) return;
    event.preventDefault();
    const direction = key === 'ArrowRight' ? 1 : -1;
    select(key === 'Home' ? 0 : key === 'End' ? faces.length - 1 : (active + direction + faces.length) % faces.length, true);
  });

  let pointer: { id: number; x: number; y: number; dragging: boolean } | undefined;
  let suppressClick = false;
  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  });
  viewport.addEventListener('pointermove', event => {
    if (!pointer || pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    if (!pointer.dragging) {
      if (Math.abs(dx) < 12 || Math.abs(dx) <= Math.abs(event.clientY - pointer.y) * 1.25) return;
      pointer.dragging = true;
      viewport.setPointerCapture(event.pointerId);
      track.classList.add('is-dragging');
    }
    const atEdge = (active === 0 && dx > 0) || (active === faces.length - 1 && dx < 0);
    const width = viewport.clientWidth;
    const distance = Math.max(-width, Math.min(width, atEdge ? dx * .2 : dx));
    track.style.setProperty('--lab-drag', `${distance}px`);
  });
  const finish = (event: PointerEvent) => {
    if (!pointer || pointer.id !== event.pointerId) return;
    if (event.type === 'lostpointercapture' && event.target !== viewport) return;
    if (pointer.dragging) {
      suppressClick = true;
      const distance = event.clientX - pointer.x;
      if (event.type === 'pointerup' && Math.abs(distance) >= 45) {
        select(Math.min(faces.length - 1, Math.max(0, active + (distance < 0 ? 1 : -1))));
      }
    }
    pointer = undefined;
    track.classList.remove('is-dragging');
    track.style.removeProperty('--lab-drag');
  };
  viewport.addEventListener('pointerup', finish);
  viewport.addEventListener('pointercancel', finish);
  viewport.addEventListener('lostpointercapture', finish);
  viewport.addEventListener('click', event => {
    if (event.detail > 0 && suppressClick) return;
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-face]');
    const face = faces[active];
    if (face && button?.dataset.face === face.id) face.activate();
  });
  return card;
}
