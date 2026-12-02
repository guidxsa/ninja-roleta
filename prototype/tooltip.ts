// Dicas sobre qualquer elemento com `data-tip` (HTML escapado no atributo).
// Mouse: passar por cima mostra. Toque: um toque mostra nos elementos informativos (selos, condições, passivas);
// nos botões, segurar mostra e o toque rápido continua valendo como clique.

const LONG_PRESS_MS = 420;
const MOVE_TOLERANCE = 10;
const HOVER_DELAY_MS = 220;

const escAttr = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Atributo de dica para colar num elemento: título e corpo (HTML confiável, vindo dos textos do jogo). */
export function tip(title: string, body: string): string {
  return ` data-tip="${escAttr(tipContent(title, body))}"`;
}

export function tipContent(title: string, body: string): string {
  return `${title ? `<b class="tip-title">${title}</b>` : ''}${body}`;
}

const INTERACTIVE = 'button, a, input, label, [data-choice]';
const isInteractive = (el: Element) => Boolean(el.closest(INTERACTIVE));
const isBranch = (el: Element) => Boolean(el.closest('.arcade-pilot, .rpilot-sheet'));
/** Botão bloqueado (`aria-disabled`): o toque não aciona nada, então mostra a dica, que diz o motivo do bloqueio. */
const isBlocked = (el: Element) => el.closest(INTERACTIVE)?.getAttribute('aria-disabled') === 'true';

/**
 * Elementos informativos com dica (chips, selos, linhas da ficha) recebem foco, para a dica abrir também pelo teclado.
 * Os que ficam dentro de um botão ficam de fora: o próprio botão já recebe o foco.
 */
function makeTipsFocusable(root: Element | Document): void {
  const own = root instanceof HTMLElement && root.matches('[data-tip]:not([tabindex])') ? [root] : [];
  for (const el of [...own, ...root.querySelectorAll<HTMLElement>('[data-tip]:not([tabindex])')]) {
    if (!isInteractive(el) && !el.closest('.wheel')) el.tabIndex = 0;
  }
}

export function installTooltips(): void {
  const box = document.createElement('div');
  box.className = 'tip';
  box.id = 'tip-box';
  box.setAttribute('role', 'tooltip');
  const content = document.createElement('div');
  content.className = 'tip-content';
  const branch = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  branch.classList.add('tip-branch-line');
  branch.setAttribute('aria-hidden', 'true');
  const line = document.createElementNS(branch.namespaceURI, 'path');
  branch.appendChild(line);
  box.hidden = true;
  document.body.appendChild(box);

  let anchor: Element | null = null;
  let anchorPoint: { x: number; y: number } | null = null;
  let hoverTimer = 0;
  let closeTimer = 0;
  let pressTimer = 0;
  let pressStart: { x: number; y: number } | null = null;
  /** O toque longo abriu a dica: o clique que vem em seguida não pode acionar o botão. */
  let swallowClick = false;
  let lastPointer = 'mouse';

  const release = (el: Element | null) => {
    el?.classList.remove('tip-on');
    const ids = el?.getAttribute('aria-describedby')?.split(/\s+/).filter((id) => id !== box.id) ?? [];
    if (ids.length) el?.setAttribute('aria-describedby', ids.join(' '));
    else el?.removeAttribute('aria-describedby');
  };
  const hide = () => {
    release(anchor);
    anchor = null;
    anchorPoint = null;
    box.hidden = true;
  };

  const show = (el: Element, point?: { x: number; y: number }) => {
    const html = el.getAttribute('data-tip');
    if (!html || el.closest('[inert], .wheel-block[data-spinning]')) return;
    clearTimeout(closeTimer);
    release(anchor);
    anchor = el;
    const branchMode = isBranch(el);
    const rect = el.getBoundingClientRect();
    anchorPoint = el instanceof SVGElement && point ? { x: point.x - rect.left, y: point.y - rect.top } : null;
    el.classList.add('tip-on');
    box.classList.toggle('tip-branch', branchMode);
    if (branchMode) {
      content.innerHTML = html;
      // O detalhe abre ao lado do item, sem a linha que ligava os dois (pedido do usuário, 01/12/2026).
      box.replaceChildren(content);
    } else {
      box.innerHTML = html;
    }
    box.hidden = false;
    const descriptions = el.getAttribute('aria-describedby');
    el.setAttribute('aria-describedby', descriptions ? `${descriptions} ${box.id}` : box.id);
    place();
  };

  const placeBranch = (r: DOMRect) => {
    const margin = 8;
    const gap = 16;
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
    const pilot = anchor?.closest('.arcade-pilot, .rpilot-sheet');
    const bounds = pilot?.getBoundingClientRect();
    const x = anchorPoint ? r.left + anchorPoint.x : (r.left + r.right) / 2;
    const y = anchorPoint ? r.top + anchorPoint.y : (r.top + r.bottom) / 2;
    const start = anchorPoint ? x : r.left;
    const end = anchorPoint ? x : r.right;
    const minX = Math.max(0, bounds?.left ?? 0) + margin;
    const maxX = Math.min(innerWidth, bounds?.right ?? innerWidth) - margin;
    const leftRoom = start - minX - gap;
    const rightRoom = maxX - end - gap;
    // No mapa, as estações usam primeiro a lateral livre do anel.
    const station = anchor?.closest('.rmap .rpilot-station');
    const orbit = station?.closest('.rpilot-arena')?.getBoundingClientRect();
    const outerRight = orbit ? x > orbit.left + orbit.width / 2 : rightRoom >= leftRoom;
    const right = (outerRight ? rightRoom : leftRoom) >= 220 ? outerRight : rightRoom >= leftRoom;
    const desiredWidth = Math.min(288, maxX - minX);
    box.style.width = `${desiredWidth}px`;
    box.style.maxWidth = '';
    content.style.maxHeight = '';

    const blockers = [...(pilot?.querySelectorAll('.wheel-wrap, .sticky-cta, button.spin:not(.spent), .sheet-close') ?? [])]
      .map((el) => {
        const rect = el.getBoundingClientRect();
        const pointer = el.querySelector('.wheel-pointer')?.getBoundingClientRect();
        return { left: rect.left, right: rect.right, top: Math.min(rect.top, pointer?.top ?? rect.top), bottom: rect.bottom, height: rect.height };
      })
      .filter((rect) => rect.height > 0);
    const below = anchorPoint ? y : r.bottom;
    const above = anchorPoint ? y : r.top;
    const desiredHeight = content.offsetHeight;
    const position = (direction: 'left' | 'right' | 'up' | 'down') => {
      const lateral = direction === 'left' || direction === 'right';
      const available = direction === 'right' ? rightRoom : leftRoom;
      if (lateral && (innerWidth < 600 || available < 180)) return [];
      const w = lateral ? Math.min(available, desiredWidth) : desiredWidth;
      const l = lateral ? (direction === 'right' ? end + gap : start - gap - w) : clamp(x - w / 2, minX, maxX - w);
      let ranges = [{ top: margin, bottom: innerHeight - margin }];
      for (const blocker of blockers) {
        if (blocker.right <= l || blocker.left >= l + w) continue;
        ranges = ranges.flatMap(({ top, bottom }) => [
          { top, bottom: Math.min(bottom, blocker.top - margin) },
          { top: Math.max(top, blocker.bottom + margin), bottom },
        ].filter((range) => range.bottom > range.top));
      }
      return ranges.map(({ top, bottom }) => ({
        direction, w, l, lateral,
        top: direction === 'down' ? Math.max(top, below + gap) : top,
        bottom: direction === 'up' ? Math.min(bottom, above - gap) : bottom,
      })).filter((range) => range.bottom - range.top >= 32);
    };
    const candidates = [
      ...position(right ? 'right' : 'left'), ...position(right ? 'left' : 'right'),
      ...position('down'), ...position('up'),
    ];
    const distance = (candidate: (typeof candidates)[number]) =>
      candidate.direction === 'up' ? above - gap - candidate.bottom :
        candidate.direction === 'down' ? candidate.top - below - gap :
          Math.max(candidate.top - y, y - candidate.bottom, 0);
    const score = (candidate: (typeof candidates)[number]) =>
      3 * Math.min(desiredHeight, candidate.bottom - candidate.top) - distance(candidate);
    const best = candidates.sort((a, b) => score(b) - score(a))[0];
    if (!best) return hide();
    box.style.width = `${best.w}px`;
    content.style.maxHeight = `${best.bottom - best.top}px`;
    const height = box.offsetHeight;
    const left = best.l;
    const drop = best.direction === 'down';
    const top = best.lateral ? clamp(y - height / 2, best.top, best.bottom - height) : drop ? best.top : best.bottom - height;
    box.style.left = `${left}px`;
    box.style.top = `${top}px`;

    // Coordenadas relativas ao card. O trecho inclinado encaixa o galho no filete.
    if (best.lateral) {
      const toRight = best.direction === 'right';
      const edge = toRight ? 0 : best.w;
      const from = (toRight ? end : start) - left;
      const join = clamp(y - top, 8, height - 8);
      line.setAttribute('d', `M ${from} ${y - top} H ${(from + edge) / 2} L ${edge} ${join}`);
    } else {
      const edge = drop ? 0 : height;
      const from = (drop ? below : above) - top;
      const join = clamp(x - left, 8, best.w - 8);
      line.setAttribute('d', `M ${x - left} ${from} V ${(from + edge) / 2} L ${join} ${edge}`);
    }
  };

  /** Acima do elemento quando cabe; senão, abaixo. Sempre dentro da tela. */
  const place = () => {
    if (!anchor) return;
    if (!anchor.isConnected) return hide();
    const r = anchor.getBoundingClientRect();
    if (box.classList.contains('tip-branch')) return placeBranch(r);
    const margin = 8;
    box.style.width = '';
    box.style.maxWidth = `${Math.min(320, window.innerWidth - margin * 2)}px`;
    const w = box.offsetWidth;
    const hgt = box.offsetHeight;
    let left = r.left + r.width / 2 - w / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - w - margin));
    const above = r.top - hgt - 10;
    const below = r.bottom + 10;
    const top = above >= margin ? above : Math.min(below, window.innerHeight - hgt - margin);
    box.style.left = `${left}px`;
    box.style.top = `${Math.max(margin, top)}px`;
    box.classList.toggle('below', above < margin);
    box.style.setProperty('--arrow', `${r.left + r.width / 2 - left}px`);
  };

  const target = (e: Event) => (e.target as Element | null)?.closest?.('[data-tip]') ?? null;

  // Mouse: passar por cima.
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = target(e);
    clearTimeout(hoverTimer);
    if (!el) return;
    if (el === anchor) {
      clearTimeout(closeTimer);
      return;
    }
    hoverTimer = window.setTimeout(() => show(el, { x: e.clientX, y: e.clientY }), HOVER_DELAY_MS);
  });
  document.addEventListener('pointerout', (e) => {
    if (e.pointerType !== 'mouse') return;
    const el = target(e);
    const to = (e.relatedTarget as HTMLElement | null)?.closest?.('[data-tip]');
    if (el && to !== el) {
      clearTimeout(hoverTimer);
      if (anchor === el) {
        if (isBranch(el)) {
          if (!el.matches(':focus-visible')) closeTimer = window.setTimeout(hide, HOVER_DELAY_MS);
        }
        else hide();
      }
    }
  });

  // Toque: segurar abre a dica (em qualquer elemento com dica).
  document.addEventListener('pointerdown', (e) => {
    lastPointer = e.pointerType;
    if (e.pointerType === 'mouse') return;
    const el = target(e);
    clearTimeout(pressTimer);
    if (!el || (isBranch(el) && !isInteractive(el) && !el.matches('[data-tip-hold]'))) return;
    pressStart = { x: e.clientX, y: e.clientY };
    pressTimer = window.setTimeout(() => {
      show(el, { x: e.clientX, y: e.clientY });
      swallowClick = true;
      navigator.vibrate?.(12);
    }, LONG_PRESS_MS);
  });
  const cancelPress = () => {
    clearTimeout(pressTimer);
    pressStart = null;
  };
  document.addEventListener('pointermove', (e) => {
    if (!pressStart) return;
    if (Math.hypot(e.clientX - pressStart.x, e.clientY - pressStart.y) > MOVE_TOLERANCE) cancelPress();
  });
  document.addEventListener('pointerup', cancelPress);
  document.addEventListener('pointercancel', cancelPress);
  // Segurar não abre o menu do sistema sobre elementos com dica.
  document.addEventListener('contextmenu', (e) => {
    if (target(e)) e.preventDefault();
  });

  // Cliques: engole o do toque longo; toque simples em elemento informativo alterna a dica.
  document.addEventListener(
    'click',
    (e) => {
      if (swallowClick) {
        swallowClick = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      const el = target(e);
      // Dica só por intenção (a roda e a legenda): o clique segue o caminho dele (na roda, girar) e não abre a dica.
      if (el?.matches('[data-tip-hold]')) {
        if (anchor && anchor !== el && !box.contains(e.target as Node)) hide();
        return;
      }
      if (el && isBranch(el)) {
        const pointer = e as MouseEvent;
        const touchAction = pointer.detail > 0 && lastPointer !== 'mouse' && lastPointer !== 'keyboard' && el.matches('[data-branch-action]');
        const toggle = !isInteractive(el) || isBlocked(el) || el.matches('button[data-origin]') || touchAction;
        if (toggle) {
          const open = anchor === el;
          if (open && lastPointer !== 'mouse') hide();
          else if (!open) show(el, { x: pointer.clientX, y: pointer.clientY });
          // O toque seguinte na ação confirma a escolha. Itens informativos nunca acionam o atalho da roda.
          if (!isInteractive(el) || (touchAction && !open)) {
            e.preventDefault();
            e.stopPropagation();
          }
          return;
        }
      }
      if (el && (!isInteractive(el) || isBlocked(el))) {
        // No toque, alterna; no mouse a passagem já abriu, então o clique só garante que fique aberta.
        if (anchor === el && lastPointer !== 'mouse') hide();
        else if (anchor !== el) show(el);
        return;
      }
      if (!box.contains(e.target as Node)) hide();
    },
    true,
  );

  // Teclado: o foco visível (Tab) abre a dica; o foco do clique ou do toque não (aí valem as regras acima).
  document.addEventListener('focusin', (e) => {
    const el = target(e);
    if (el && el.matches(':focus-visible')) show(el);
  });
  box.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  box.addEventListener('pointerleave', (e) => {
    if (anchor && !(e.relatedTarget instanceof Node && anchor.contains(e.relatedTarget)) && !anchor.matches(':focus-visible')) hide();
  });
  document.addEventListener('focusout', (e) => {
    if (anchor && target(e) === anchor && lastPointer === 'keyboard') hide();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') lastPointer = 'keyboard';
  });

  window.addEventListener('scroll', () => anchor && place(), { passive: true, capture: true });
  window.addEventListener('resize', hide);
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    clearTimeout(hoverTimer);
    clearTimeout(closeTimer);
    hide();
  });
  // A tela trocou e o elemento sumiu: fecha. Dicas novas na tela ficam focáveis.
  makeTipsFocusable(document);
  new MutationObserver((records) => {
    if (anchor && !anchor.isConnected) hide();
    for (const r of records) r.addedNodes.forEach((n) => n instanceof Element && makeTipsFocusable(n));
  }).observe(document.body, { childList: true, subtree: true });
}
