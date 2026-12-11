// Páginas de uma Ficha (docs/visual/run-arcade.md#barra-da-run e docs/visual/run-campanha.md#ficha-da-equipe): abas, a
// seta vermelha de virar, as setas do teclado e o deslize do dedo. Serve à Ficha do Arcade (2 páginas) e à Ficha da
// equipe da Campanha e da História (até 3). A página aberta por último fica guardada no aparelho, por Ficha.
import { icon } from './art';

/** Onde a página fica guardada (o `localStorage` do jogo ou o do UI Lab). */
export interface PageStore {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export interface PageSpec {
  label: string;
  html: string;
}

export interface PagerOptions {
  /** Chave da página guardada (uma por Ficha). */
  key: string;
  store?: PageStore | null;
  /** Rótulo da lista de abas e da seta. */
  label: string;
  turnLabel: string;
  /** Classe a mais no livro (para a Ficha de cada modo). */
  cls?: string;
}

const stores = new Map<string, PageStore | null>();

/** Próxima página (a seta e as setas do teclado dão a volta; o deslize para nas pontas). */
export const nextPage = (page: number, total: number, wrap: boolean) => (page >= total ? (wrap ? 1 : total) : page + 1);
export const prevPage = (page: number, total: number, wrap: boolean) => (page <= 1 ? (wrap ? total : 1) : page - 1);

/** A página guardada, se ainda existe nesta Ficha (o apoio tem menos páginas que o protagonista). */
export function savedPage(key: string, total: number, store?: PageStore | null): number {
  try {
    const n = Number(store?.getItem(key));
    return Number.isInteger(n) && n >= 1 && n <= total ? n : 1;
  } catch {
    return 1;
  }
}

let ready = false;
function install(): void {
  if (ready || typeof document === 'undefined') return;
  ready = true;
  const total = (book: HTMLElement) => book.querySelectorAll('[data-page-panel]').length;
  const current = (book: HTMLElement) => Number(book.dataset.page) || 1;
  const go = (book: HTMLElement, page: number) => {
    book.dataset.page = String(page);
    book.querySelectorAll<HTMLElement>('[data-page-tab]').forEach((tab) => {
      const on = tab.dataset.pageTab === String(page);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    book.querySelectorAll<HTMLElement>('[data-page-panel]').forEach((panel) => (panel.hidden = panel.dataset.pagePanel !== String(page)));
    const key = book.dataset.pageKey;
    try {
      if (key) stores.get(key)?.setItem(key, String(page));
    } catch {
      /* sem armazenamento: a página só não fica guardada */
    }
  };
  document.addEventListener('click', (e) => {
    const el = e.target as HTMLElement;
    const tab = el.closest<HTMLElement>('[data-page-tab]');
    const turn = el.closest<HTMLElement>('[data-page-turn]');
    const book = (tab ?? turn)?.closest<HTMLElement>('.rpages');
    if (!book) return;
    go(book, tab ? Number(tab.dataset.pageTab) : nextPage(current(book), total(book), true));
  });
  document.addEventListener('keydown', (e) => {
    const tab = (e.target as HTMLElement).closest?.<HTMLElement>('[data-page-tab]');
    if (!tab || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    const book = tab.closest<HTMLElement>('.rpages')!;
    e.preventDefault();
    const step = e.key === 'ArrowRight' ? nextPage : prevPage;
    go(book, step(current(book), total(book), true));
    book.querySelector<HTMLElement>(`[data-page-tab="${book.dataset.page}"]`)?.focus();
  });
  let start: { x: number; y: number; book: HTMLElement } | null = null;
  document.addEventListener('pointerdown', (e) => {
    const book = (e.target as HTMLElement).closest?.<HTMLElement>('.rpages');
    start = book && e.pointerType !== 'mouse' ? { x: e.clientX, y: e.clientY, book } : null;
  });
  document.addEventListener('pointerup', (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const book = start.book;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(e.clientY - start.y)) go(book, (dx < 0 ? nextPage : prevPage)(current(book), total(book), false));
    start = null;
  });
  // O navegador que toma o gesto (rolagem) cancela o ponteiro: o arraste pendente sai (correções da v0.98.0).
  document.addEventListener('pointercancel', () => {
    start = null;
  });
}

/** As páginas, com as abas e a seta de virar. Com uma página só, sem abas. O alto da Ficha fica fora, em todas. */
export function pagesHtml(pages: PageSpec[], o: PagerOptions): string {
  install();
  stores.set(o.key, o.store ?? null);
  if (pages.length === 1) return `<div class="rpages rpages-one${o.cls ? ` ${o.cls}` : ''}"><div class="rpage">${pages[0]!.html}</div></div>`;
  const page = savedPage(o.key, pages.length, o.store);
  const tabs = pages
    .map((p, i) => `<button type="button" class="rpages-tab" role="tab" data-page-tab="${i + 1}" aria-selected="${page === i + 1}" tabindex="${page === i + 1 ? 0 : -1}">${p.label}</button>`)
    .join('');
  const panels = pages.map((p, i) => `<div class="rpage" role="tabpanel" data-page-panel="${i + 1}"${page === i + 1 ? '' : ' hidden'}>${p.html}</div>`).join('');
  return `<div class="rpages${o.cls ? ` ${o.cls}` : ''}" data-page="${page}" data-page-key="${o.key}">
    <div class="rpages-tabs" role="tablist" aria-label="${o.label}">${tabs}
      <button type="button" class="rpages-turn" data-page-turn aria-label="${o.turnLabel}">${icon('chevron')}</button></div>
    ${panels}
  </div>`;
}
