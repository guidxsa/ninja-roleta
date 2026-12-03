// Pergaminhos de modo do Portão (docs/visual.md, "Portão da Vila"): a mesma capa dos cards da História (arte inteira,
// só o título no centro, no pincel dos letreiros; a frase do modo fica para o leitor de tela) com o painel da tela de cada modo. Até 1023 px, um pergaminho só com os três modos em carrossel
// (o `carousel.cjs` da História); no PC, um pergaminho por modo, lado a lado. `data-gate-mode` é contrato com o gate.ts.
import { ptBR as S } from '../src/data/strings/ptBR';
import { sceneMedia, modeStamp, type ModeForm } from './art';
import { mountCarousel } from './carousel.cjs';
import { esc, h } from './dom';

export type GateCoverMode = 'roleta' | 'story' | 'path';

/** A arte do painel da tela de cada modo, com o enquadramento da capa (SCENE_ART): Arcade, História e Campanha. */
export const GATE_PANEL_ART: Record<GateCoverMode, string> = { roleta: 'arcade', story: 'capa-historia', path: 'capa-campanha' };

const MODES: readonly GateCoverMode[] = ['roleta', 'story', 'path'];
const FORM: Record<GateCoverMode, ModeForm> = { roleta: 'arcade', story: 'historia', path: 'campanha' };

function face(mode: GateCoverMode, where: 'carousel' | 'card'): string {
  const M = S.jornada.modes[mode];
  const id = `gate-cover-${where}-${mode}`;
  return `<button type="button" class="mode-cover-face story-cover-face gate-cover-face" data-gate-mode="${mode}" aria-labelledby="${id}" aria-describedby="${id}-desc">
      <span class="art-frame" aria-hidden="true" data-panel="${GATE_PANEL_ART[mode]}">${sceneMedia(GATE_PANEL_ART[mode]) ?? ''}</span>
      <span class="mode-cover-caption" id="${id}">${modeStamp(FORM[mode])}<span class="mode-cover-name">${esc(M.name)}</span></span>
      <span class="sr-only" id="${id}-desc">${esc(M.desc)}</span>
    </button>`;
}

const rolls = '<span class="scroll-roll l" aria-hidden="true"></span><span class="scroll-roll r" aria-hidden="true"></span>';

/** Um pergaminho com os três modos em carrossel (celular e tablet). */
function carouselCard(): string {
  const G = S.ui.desk.gateCover;
  return `<article class="parchment mode-card story-cover-card story-cover-card--touch gate-cover-card gate-cover-carousel" data-cover-id="modos">
    <div class="mode-body story-cover-body">
      <section class="game-carousel" aria-label="${G.label}" aria-roledescription="carrossel" tabindex="0">
        <div class="game-carousel__viewport">
          ${MODES.map((mode, i) => `<div class="game-carousel__slide game-carousel__slide--cover" role="group" aria-roledescription="slide" aria-label="${i + 1} de ${MODES.length}">${face(mode, 'carousel')}</div>`).join('')}
        </div>
        <div class="game-carousel__indicators" role="group" aria-label="${G.pick}">
          ${MODES.map(mode => `<button type="button" aria-label="${esc(S.jornada.modes[mode].name)}"></button>`).join('')}
        </div>
        <span class="game-carousel__status" aria-live="polite" aria-atomic="true"></span>
      </section>
    </div>
    ${rolls}
  </article>`;
}

/** Um pergaminho por modo (PC): a mesma capa, sem o carrossel. */
function modeCards(): string {
  return MODES.map(mode => `<article class="parchment mode-card story-cover-card gate-cover-card gate-cover-single" data-cover-id="${mode}">
    <div class="mode-body story-cover-body">
      <section class="game-carousel" aria-label="${esc(S.jornada.modes[mode].name)}">
        <div class="game-carousel__viewport"><div class="game-carousel__slide game-carousel__slide--cover">${face(mode, 'card')}</div></div>
      </section>
    </div>
    ${rolls}
  </article>`).join('');
}

/**
 * Os modos do Portão: o carrossel e os três pergaminhos ficam no HTML e o CSS mostra um conjunto por faixa (o outro
 * fica com `display: none`, fora da leitura e do foco). O toque em qualquer capa chama `onPick` com o modo.
 */
export function gateModes(onPick: (mode: GateCoverMode) => void): HTMLElement {
  const nav = h(`<nav class="gate-modes gate-cover-modes" aria-label="${S.jornada.modes.title}">${carouselCard()}${modeCards()}</nav>`);
  mountCarousel(nav.querySelector<HTMLElement>('.gate-cover-carousel .game-carousel')!);
  // O carrossel pode repetir o clique de um toque (carousel.cjs): a escolha vale uma vez.
  let picked = false;
  nav.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLElement>('[data-gate-mode]');
    if (!button || picked) return;
    picked = true;
    onPick(button.dataset.gateMode as GateCoverMode);
  });
  return nav;
}
