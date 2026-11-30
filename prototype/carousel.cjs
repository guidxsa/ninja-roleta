// Shared by the game and the standalone UI Lab preview.
function mountCarousel(carousel) {
  const viewport = carousel.querySelector('.game-carousel__viewport');
  const slides = [...carousel.querySelectorAll('.game-carousel__slide')];
  const indicators = [...carousel.querySelectorAll('.game-carousel__indicators button')];
  const status = carousel.querySelector('.game-carousel__status');
  const count = slides.length;
  const midpoint = Math.floor(count / 2);
  const wrap = index => (index % count + count) % count;
  let active = 0;
  let gesture;
  let suppressClick = false;
  let tapTimer;

  function placeSecondSlide(direction) {
    if (count !== 2) return;
    const other = slides[1 - active];
    if (Number(other.style.getPropertyValue('--carousel-offset')) === direction) return;
    other.removeAttribute('data-animate');
    other.style.setProperty('--carousel-offset', direction);
    other.getBoundingClientRect();
  }

  function show(index, { animate = true, announce = true, direction = index < active ? -1 : 1 } = {}) {
    const previous = active;
    const next = wrap(index);
    const moveFocus = previous !== next && slides[previous].contains(document.activeElement);
    if (previous !== next) placeSecondSlide(direction);
    active = next;
    slides.forEach((slide, position) => {
      const selected = position === active;
      let offset = wrap(position - active + midpoint) - midpoint;
      if (count === 2 && !selected) {
        offset = previous === active ? Number(slide.style.getPropertyValue('--carousel-offset')) || 1 : -direction;
      }
      slide.toggleAttribute('data-animate', animate && (active === previous || selected || position === previous));
      slide.style.setProperty('--carousel-offset', offset);
      slide.setAttribute('aria-hidden', String(!selected));
      slide.inert = !selected;
      indicators[position].setAttribute('aria-pressed', String(selected));
    });
    carousel.removeAttribute('data-dragging');
    carousel.style.removeProperty('--carousel-drag');
    if (moveFocus) carousel.focus({ preventScroll: true });
    if (announce && previous !== active) {
      status.textContent = `Slide ${active + 1} de ${count}. ${slides[active].textContent.trim()}`;
    }
  }

  indicators.forEach((button, index) => button.addEventListener('click', () => show(index)));
  carousel.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(active + (event.key === 'ArrowRight' ? 1 : -1));
  });

  viewport.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    clearTimeout(tapTimer);
    suppressClick = false;
    gesture = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      dragging: false,
      button: event.target.closest('button'),
    };
  });

  viewport.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.dragging) {
      if (Math.abs(dy) >= 10 && Math.abs(dy) > Math.abs(dx)) {
        gesture = undefined;
        return;
      }
      if (Math.abs(dx) < 10 || Math.abs(dx) < 1.3 * Math.abs(dy)) return;
      gesture.dragging = true;
      viewport.setPointerCapture(event.pointerId);
      show(active, { animate: false, announce: false });
      carousel.setAttribute('data-dragging', '');
    }
    if (dx) placeSecondSlide(Math.sign(-dx));
    const limit = viewport.clientWidth;
    carousel.style.setProperty('--carousel-drag', `${Math.max(-limit, Math.min(limit, dx))}px`);
  });

  function finishGesture(event) {
    if (gesture?.id !== event.pointerId) return;
    if (event.type === 'lostpointercapture' && event.target !== viewport) return;
    const dx = event.clientX - gesture.x;
    const threshold = Math.min(64, viewport.clientWidth * .15);
    const changeSlide = gesture.dragging && event.type === 'pointerup' && Math.abs(dx) >= threshold;
    const wasDragging = gesture.dragging;
    // Um toque curto pode vir logo após o navegador suprimir o clique do arraste.
    const tap = !wasDragging && event.type === 'pointerup' && event.pointerType === 'touch'
      && Math.hypot(dx, event.clientY - gesture.y) < 10
      && gesture.button === event.target.closest('button') ? gesture.button : null;
    gesture = undefined;
    if (wasDragging) {
      suppressClick = true;
      const direction = Math.sign(-dx);
      show(active + (changeSlide ? direction : 0), { direction });
    } else if (tap) {
      // Dê precedência ao clique nativo para ele não cair no diálogo recém-aberto.
      tapTimer = setTimeout(() => { if (tap.isConnected) tap.click(); }, 90);
    }
  }

  viewport.addEventListener('pointerup', finishGesture);
  viewport.addEventListener('pointercancel', finishGesture);
  viewport.addEventListener('lostpointercapture', finishGesture);
  viewport.addEventListener('pointerleave', () => {
    if (!gesture?.dragging) gesture = undefined;
  });
  viewport.addEventListener('click', event => {
    if (event.detail) clearTimeout(tapTimer);
    if (!suppressClick || !event.detail) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, { capture: true });
  show(active, { animate: false, announce: false });
  carousel.setAttribute('data-ready', '');
}

if (typeof module === 'object' && module.exports) {
  module.exports = { mountCarousel };
} else {
  document.querySelectorAll('[data-carousel]').forEach(mountCarousel);
}
