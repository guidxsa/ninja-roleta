// Baú da relíquia da Campanha e da História (docs/visual/run-campanha.md#baú-da-relíquia; tarefa campanha-piloto).
// O mesmo baú laqueado do Arcade (arte em public/img/bau/): fechado no centro, abre com um toque e os medalhões sobem.
// No chefe, três medalhões em leque: tocar um marca o medalhão e mostra raridade, nome e efeito na placa; só então
// o Pegar acende. No tesouro, um medalhão só, já na placa. No modo Instantâneo, o baú já aparece aberto.
import { ptBR as S } from '../../src/data/strings/ptBR';
import { chestArt, icon } from '../art';
import { choose, esc, sleep } from '../dom';
import { prefersStill } from '../layout';
import { chestClosed, chestOpen, isEvolution, relicDesc, relicName, relicTier } from './relics';
import { relicIcon } from './relicIcons';

const J = S.jornada;
const U = J.ui;

// ---------------------------------------------------------------------------
// Modelo (sem DOM)

export type ChestStage = 'closed' | 'open' | 'picked' | 'taken';

export interface ChestState {
  stage: ChestStage;
  options: readonly string[];
  pick: string | null;
}

/** Baú novo: fechado (ou aberto, no Instantâneo). Com um medalhão só (tesouro), abrir já mostra a relíquia. */
export function chestStart(options: readonly string[], instant: boolean): ChestState {
  const s: ChestState = { stage: 'closed', options, pick: null };
  return instant ? chestOpenUp(s) : s;
}

/** Abre o baú. Com um medalhão só, ele já fica escolhido. */
export function chestOpenUp(s: ChestState): ChestState {
  if (s.stage !== 'closed') return s;
  return s.options.length === 1 ? { ...s, stage: 'picked', pick: s.options[0]! } : { ...s, stage: 'open' };
}

/** Toca num medalhão (só com o baú aberto, e só um dos oferecidos). Tocar outro troca a escolha. */
export function chestPick(s: ChestState, id: string): ChestState {
  if ((s.stage !== 'open' && s.stage !== 'picked') || !s.options.includes(id)) return s;
  return { ...s, stage: 'picked', pick: id };
}

/** O Pegar só acende com um medalhão escolhido. */
export const canTake = (s: ChestState) => s.stage === 'picked' && s.pick !== null;

export function chestTake(s: ChestState): ChestState {
  return canTake(s) ? { ...s, stage: 'taken' } : s;
}

// ---------------------------------------------------------------------------
// Tela

export interface ChestScreenOpts {
  /** Onde o baú fica (a tela já montada, com o fundo do estágio). */
  slot: HTMLElement;
  options: readonly string[];
  instant: boolean;
  /** Rótulo do botão de pegar com a relíquia escolhida (no tesouro, Continuar). */
  takeLabel: (name: string) => string;
  takeIdle: string;
}

const tierName = (id: string) => (isEvolution(id) ? J.relics.evolution : (J.relics.tiers[relicTier(id)] ?? ''));

function plate(id: string): string {
  return `<div class="jchest-relic tier-${relicTier(id)}">${isEvolution(id) ? `<span class="jchest-evo">${icon('advantage')} ${J.relics.evolution}</span>` : ''}
    <small>${tierName(id)}</small><b>${esc(relicName(id))}</b><p>${relicDesc(id)}</p></div>`;
}

function chestFrames(): string {
  const frames = (['fechado', 'abrindo', 'aberto'] as const).map((stage) => [stage, chestArt(stage)] as const);
  // Sem a arte, o desenho de reserva (fechado e aberto).
  if (frames.some(([, src]) => !src)) return `<span class="chest-frame chest-fechado">${chestClosed()}</span><span class="chest-frame chest-aberto">${chestOpen()}</span>`;
  return frames.map(([stage, src]) => `<img class="chest-frame chest-${stage}" src="${src}" alt="" decoding="async">`).join('');
}

/**
 * Monta o baú no `slot` e espera o jogador: abrir, escolher (no chefe) e pegar. Devolve a relíquia pega. O botão de
 * pegar tem `data-choice="take"`.
 */
export async function relicChest(o: ChestScreenOpts): Promise<string> {
  let s = chestStart(o.options, o.instant);
  const tier = o.options.length === 1 ? relicTier(o.options[0]!) : 'boss';
  o.slot.innerHTML = `<div class="jchest tier-${tier}" data-stage="${s.stage === 'closed' ? 'fechado' : 'aberto'}">
      <button type="button" class="jchest-art" data-choice="open" aria-label="${U.chestOpen}"${s.stage === 'closed' ? '' : ' disabled'}>
        ${chestFrames()}<span class="chest-light" aria-hidden="true"></span>
      </button>
      <div class="jchest-medals" role="group" aria-label="${U.chestPick}"></div>
      <div class="jchest-plate" data-detail aria-live="polite"></div>
      <div class="sticky-cta jchest-cta">${s.stage === 'closed' ? `<button type="button" class="btn primary big" data-choice="open">${icon('chest')} ${U.chestOpen}</button>` : ''}</div>
    </div>`;
  const box = o.slot.querySelector<HTMLElement>('.jchest')!;
  const medals = box.querySelector<HTMLElement>('.jchest-medals')!;
  const detail = box.querySelector<HTMLElement>('[data-detail]')!;
  const cta = box.querySelector<HTMLElement>('.jchest-cta')!;
  if (s.stage === 'closed') {
    await choose(box);
    s = chestOpenUp(s);
    box.querySelector<HTMLButtonElement>('.jchest-art')!.disabled = true;
    const beat = o.instant ? 0 : prefersStill() ? 120 : 360;
    box.dataset.stage = 'abrindo';
    await sleep(beat);
    box.dataset.stage = 'aberto';
    await sleep(beat);
  }
  const paint = () => {
    medals.innerHTML = s.options
      .map(
        (id) => `<button type="button" class="jchest-medal tier-${relicTier(id)}${s.pick === id ? ' on' : ''}" data-relic="${id}" aria-pressed="${s.pick === id}" aria-label="${esc(relicName(id))}">
        <span class="jchest-medal-face" aria-hidden="true">${relicIcon(id)}</span><b>${esc(relicName(id))}</b>${isEvolution(id) ? `<small class="jchest-evo">${J.relics.evolution}</small>` : ''}</button>`,
      )
      .join('');
    detail.innerHTML = s.pick ? plate(s.pick) : `<p class="muted">${U.chestPick}</p>`;
    cta.innerHTML = `<button type="button" class="btn primary big" data-choice="take"${canTake(s) ? '' : ' disabled'}>${canTake(s) ? o.takeLabel(relicName(s.pick!)) : o.takeIdle}</button>`;
  };
  paint();
  box.classList.add('is-open');
  medals.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-relic]');
    if (!b) return;
    s = chestPick(s, b.dataset.relic!);
    paint();
    medals.querySelector<HTMLElement>(`[data-relic="${s.pick}"]`)?.focus();
  });
  await choose(cta);
  s = chestTake(s);
  return s.pick!;
}
