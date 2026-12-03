// Utilitários de DOM do protótipo, usados pelo Roleta (main.ts) e pela Jornada (jornada/).
import { pushLayer } from './back';

// Sessão das telas: voltar ao menu (goHome) troca a sessão. O fluxo antigo fica órfão: as esperas dele
// (sleep) nunca mais continuam e o choose dele fica numa tela que já saiu, então ele não redesenha nada.
let session = 0;
const homeWaiters = new Set<() => void>();

/** Resultado de `untilHome` quando o jogador voltou ao menu. */
export const HOME = Symbol('home');

/** Espera `ms`. Se o jogador voltar ao menu no meio, nunca resolve (o fluxo que esperava para ali). */
export const sleep = (ms: number) => {
  const s = session;
  return new Promise<void>((r) => setTimeout(() => s === session && r(), ms));
};

/** Espera `p` (uma animação, por exemplo). Como o `sleep`: se o jogador voltar ao menu no meio, nunca resolve. */
export const inSession = <T>(p: Promise<T>): Promise<T> => {
  const s = session;
  return p.then((v) => new Promise<T>((r) => s === session && r(v)));
};

/** Espera o fluxo terminar ou o jogador voltar ao menu, o que vier primeiro. */
export async function untilHome<T>(p: Promise<T>): Promise<T | typeof HOME> {
  let done!: () => void;
  const home = new Promise<typeof HOME>((r) => (done = () => r(HOME)));
  homeWaiters.add(done);
  try {
    return await Promise.race([p, home]);
  } finally {
    homeWaiters.delete(done);
  }
}

/** Volta ao menu sem recarregar: troca a sessão, fecha as camadas por cima e solta quem espera em `untilHome`. */
export function goHome(): void {
  session++;
  document.querySelectorAll('.modal, .jtree-screen, .jmoves-screen, .sheet-wrap').forEach((el) => el.remove());
  for (const f of [...homeWaiters]) f();
}
export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export function h(html: string): HTMLElement {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild as HTMLElement;
}

/** Botão desligado. As células de ação usam `aria-disabled` (e não `disabled`) para a dica abrir mesmo assim. */
export const isOff = (btn: HTMLElement) => (btn as HTMLButtonElement).disabled || btn.getAttribute('aria-disabled') === 'true';

/** Espera um clique em qualquer `[data-choice]` dentro de `root` e devolve o valor. */
export function choose<T extends string>(root: HTMLElement): Promise<T> {
  return new Promise((resolve) => {
    const onClick = (e: Event) => {
      const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-choice]');
      if (!btn || !root.contains(btn) || isOff(btn)) return;
      root.removeEventListener('click', onClick);
      resolve(btn.dataset.choice as T);
    };
    root.addEventListener('click', onClick);
  });
}

export function show(el: HTMLElement): HTMLElement {
  const screen = document.getElementById('screen')!;
  screen.replaceChildren(el);
  window.scrollTo({ top: 0 });
  // A tela trocou: o foco ia ficar num botão que saiu do DOM (teclado e leitor de tela se perdiam). Vai para o começo da
  // tela nova, menos quando há uma janela aberta por cima (ela fica com o foco).
  if (!document.querySelector('[aria-modal="true"]')) screen.focus({ preventScroll: true });
  return el;
}

/** Lê um texto em voz alta no leitor de tela (região `aria-live`), sem mostrar nada. */
export function announce(text: string): void {
  let el = document.getElementById('announcer');
  if (!el) {
    el = h('<div id="announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div>');
    document.body.appendChild(el);
  }
  // Limpar antes faz o mesmo texto ser lido de novo (duas roletas seguidas com o mesmo resultado).
  el.textContent = '';
  const target = el;
  setTimeout(() => (target.textContent = text), 50);
}

const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Confirmação do próprio jogo, no lugar do `window.confirm` do navegador (que quebra o tema e a ambientação):
 * um aviso em papel com duas ações. Escape e "voltar" respondem não. `danger`: a ação de confirmar é destrutiva.
 */
export function confirmDialog(text: string, yes: string, no: string, danger = true): Promise<boolean> {
  return new Promise((resolve) => {
    const el = h(`<div class="modal jconfirm" role="alertdialog" aria-label="${esc(text)}"><div class="parchment jconfirm-paper">
      <p>${esc(text)}</p>
      <div class="jconfirm-actions"><button class="btn" data-close>${esc(no)}</button><button class="btn ${danger ? 'danger' : 'primary'}" data-yes>${esc(yes)}</button></div>
    </div></div>`);
    const done = (v: boolean) => {
      el.remove();
      resolve(v);
    };
    el.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-yes]')) done(true);
      else if (t.closest('[data-close]') || t === el) done(false);
    });
    openDialog(el);
    // O foco começa no "não": confirmar uma ação destrutiva pede um gesto a mais.
    el.querySelector<HTMLElement>('[data-close]')?.focus({ preventScroll: true });
  });
}

/**
 * Janela por cima da tela (Ficha, Registro, loja, árvore...): marca como diálogo modal, põe o foco nela, mantém o Tab
 * dentro, fecha com Escape (aperta o `[data-close]` dela, o mesmo caminho do botão; antes, o de um painel aberto dentro dela,
 * marcado com `[data-esc-close]`) e devolve o foco a quem abriu. Com uma janela sobre outra, só a de cima responde.
 * Os fechamentos de cada janela seguem iguais: ela só percebe que saiu do DOM.
 */
export function openDialog(overlay: HTMLElement): void {
  const back = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  if (!overlay.hasAttribute('role')) overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  if (!overlay.hasAttribute('tabindex')) overlay.tabIndex = -1;
  if (!overlay.isConnected) document.body.appendChild(overlay);
  overlay.focus({ preventScroll: true });
  // O voltar do navegador fecha a janela pelo mesmo botão dela (back.ts).
  const release = pushLayer(() => {
    const close = overlay.querySelector<HTMLElement>('[data-close]');
    if (close) close.click();
    else overlay.remove();
  });

  const onKey = (e: KeyboardEvent) => {
    if (!overlay.isConnected) return done();
    // Janela por cima de outra (a ficha do Livro Bingo sobre o Registro, no celular): só a de cima responde.
    const modals = document.querySelectorAll('[aria-modal="true"]');
    if (modals[modals.length - 1] !== overlay) return;
    if (e.key === 'Escape') {
      // Com uma dica aberta, o Escape fecha só a dica.
      if (document.querySelector('.tip:not([hidden])')) return;
      // Campo que trata o próprio Esc (o nome na Ficha): o Esc só cancela a edição, a janela fica.
      if ((e.target as HTMLElement | null)?.closest?.('[data-esc-own]')) return;
      e.preventDefault();
      // Painel aberto dentro da janela (a ficha do Livro Bingo ao lado da lista, no PC): fecha só o painel.
      const panel = [...overlay.querySelectorAll<HTMLElement>('[data-esc-close]')].find((b) => b.offsetParent !== null);
      (panel ?? overlay.querySelector<HTMLElement>('[data-close]'))?.click();
    } else if (e.key === 'Tab') {
      const items = [...overlay.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
      if (!items.length) return e.preventDefault();
      const first = items[0]!;
      const last = items[items.length - 1]!;
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === overlay)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (at === last || !overlay.contains(at))) {
        e.preventDefault();
        first.focus();
      }
    }
  };
  const parent = overlay.parentNode!;
  const watch = new MutationObserver(() => !overlay.isConnected && done());
  let closed = false;
  function done() {
    if (closed) return;
    closed = true;
    document.removeEventListener('keydown', onKey, true);
    watch.disconnect();
    release();
    // Quem abriu pode ter sumido de vista (o botão do cabeçalho recolhe quando o foco sai dele): volta pela alça do cabeçalho.
    const to = back?.isConnected && back.offsetParent !== null ? back : back?.isConnected ? document.querySelector<HTMLElement>('.top-grip') : null;
    to?.focus({ preventScroll: true });
  }
  // Captura: vê a dica ainda aberta antes de o Escape dela a fechar.
  document.addEventListener('keydown', onKey, true);
  watch.observe(parent, { childList: true });
}
