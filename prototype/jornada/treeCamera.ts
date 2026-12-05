// Câmera da árvore em raízes: arrasto, pinça, roda do mouse e botões de zoom, com limites para o jogador nunca se
// perder (o zoom mínimo mostra a árvore inteira e o centro da vista não sai da borda). Tocar num talento aproxima
// nele e soltar volta à vista de antes. Com "menos movimento", tudo muda sem animação.
// No celular (abaixo de 768 px) há um zoom de escolher: o menor em que os selos vizinhos ficam a 44 px. Longe dele, a
// tela é um mapa (o toque só aproxima); perto, é para escolher. O zoom vai para o CSS em --jt-zoom.
import { prefersStill } from '../layout';

export interface TreeView {
  x: number;
  y: number;
  k: number;
}

export interface TreeCamera {
  readonly view: TreeView;
  /** Aproxima num ponto do desenho, guardando a vista de antes (se ainda não havia uma guardada). */
  focus(x: number, y: number, glide?: boolean): void;
  /** Leva a vista a um ponto (e a um zoom), sem mexer na vista guardada. */
  goTo(x: number, y: number, k?: number, glide?: boolean): void;
  /** Zoom de escolher, só no celular; no desktop, null. */
  near(): number | null;
  /** No celular, longe do zoom de escolher: o toque só aproxima. */
  isFar(): boolean;
  /** Ponto do desenho sob a coordenada da tela. */
  toWorld(cx: number, cy: number): { x: number; y: number };
  /** Volta à vista guardada pelo focus ou, sem ela, à árvore inteira. */
  release(): void;
  /** A árvore inteira, no meio. */
  overview(): void;
  zoom(step: number): void;
  /** Leva a vista até o ponto sem mudar o zoom, só se ele estiver fora da tela (foco do teclado). */
  reveal(x: number, y: number): void;
  /** Recalcula os limites (a tela mudou de tamanho). */
  fit(): void;
  destroy(): void;
}

export interface CameraOptions {
  /** Lado do palco em px no zoom 1 (origem do desenho no meio). */
  size: number;
  /** Raio até onde o centro da vista pode ir. */
  edge: number;
  /** Menor distância entre dois selos no zoom 1 (rootTree.minSpacing): dá o zoom de escolher no celular. */
  spacing?: number;
  /** Peças por cima da mesa (chips, botões) que não arrastam a câmera: o gesto nelas é delas (rolar os chips). */
  ignore?: string;
  /** Chamado a cada mudança de vista (o mapa pequeno acompanha). */
  onChange?: (v: TreeView, box: { w: number; h: number }) => void;
}

const DRAG = 6;
const FOCUS_ZOOM = 1.9;
const MAX_ZOOM = 2.6;
/** Distância mínima entre selos vizinhos na tela, no zoom de escolher do celular (alvo de toque da Base). */
const TAP = 44;
const phone = () => typeof matchMedia === 'function' && matchMedia('(max-width: 767px)').matches;

export function treeCamera(viewport: HTMLElement, stage: HTMLElement, opts: CameraOptions): TreeCamera {
  const half = opts.size / 2;
  let kMin = 0.3;
  let kMax = 1;
  const v: TreeView = { x: 0, y: 0, k: 0.3 };
  let saved: TreeView | null = null;
  const box = () => ({ w: viewport.clientWidth || 1, h: viewport.clientHeight || 1 });

  const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
  function apply(glide: boolean) {
    v.k = clamp(v.k, kMin, kMax);
    v.x = clamp(v.x, -opts.edge, opts.edge);
    v.y = clamp(v.y, -opts.edge, opts.edge);
    const { w, h } = box();
    stage.classList.toggle('glide', glide && !prefersStill());
    stage.style.transform = `translate(${w / 2 - (v.x + half) * v.k}px, ${h / 2 - (v.y + half) * v.k}px) scale(${v.k})`;
    viewport.classList.toggle('far', v.k < kMin * 1.45);
    viewport.style.setProperty('--jt-zoom', v.k.toFixed(3));
    opts.onChange?.({ ...v }, { w, h });
  }
  function fit() {
    const { w, h } = box();
    kMin = Math.min(w, h) / (opts.size * 0.98);
    kMax = Math.max(1, kMin * MAX_ZOOM, (nearZoom() ?? 0) * 1.6);
    apply(false);
  }
  /** Zoom de escolher: 44 px entre os selos mais próximos (só no celular). */
  const nearZoom = () => (phone() && opts.spacing ? Math.max(kMin, TAP / opts.spacing) : null);
  const set = (to: Partial<TreeView>, glide = true) => {
    Object.assign(v, to);
    apply(glide);
  };
  /** Ponto do desenho sob a coordenada da tela. */
  const toWorld = (cx: number, cy: number) => {
    const r = viewport.getBoundingClientRect();
    return { x: v.x + (cx - r.left - r.width / 2) / v.k, y: v.y + (cy - r.top - r.height / 2) / v.k };
  };
  /** Zoom mantendo o ponto da tela parado sob o dedo ou o cursor. */
  const zoomAt = (k: number, cx: number, cy: number) => {
    const before = toWorld(cx, cy);
    v.k = clamp(k, kMin, kMax);
    const after = toWorld(cx, cy);
    set({ x: v.x + before.x - after.x, y: v.y + before.y - after.y }, false);
  };

  // Arrasto e pinça pelos eventos de ponteiro. Quem arrastou não seleciona: o clique seguinte é engolido.
  const pts = new Map<number, { x: number; y: number }>();
  let start: { x: number; y: number; vx: number; vy: number } | null = null;
  let pinch: { d: number; k: number } | null = null;
  let dragged = false;
  const dist = () => {
    const [a, b] = [...pts.values()];
    return Math.hypot(a!.x - b!.x, a!.y - b!.y);
  };
  const onDown = (e: PointerEvent) => {
    if (e.button > 0) return;
    if (opts.ignore && (e.target as Element | null)?.closest?.(opts.ignore)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 1) {
      start = { x: e.clientX, y: e.clientY, vx: v.x, vy: v.y };
      dragged = false;
    } else if (pts.size === 2) {
      pinch = { d: dist(), k: v.k };
      dragged = true;
    }
  };
  const onMove = (e: PointerEvent) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && pts.size === 2) {
      const [a, b] = [...pts.values()];
      return zoomAt((pinch.k * dist()) / pinch.d, (a!.x + b!.x) / 2, (a!.y + b!.y) / 2);
    }
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!dragged && Math.hypot(dx, dy) < DRAG) return;
    if (!dragged) {
      dragged = true;
      viewport.setPointerCapture?.(e.pointerId);
      viewport.classList.add('dragging');
    }
    set({ x: start.vx - dx / v.k, y: start.vy - dy / v.k }, false);
  };
  const onUp = (e: PointerEvent) => {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (!pts.size) {
      start = null;
      viewport.classList.remove('dragging');
    }
  };
  const onClick = (e: MouseEvent) => {
    if (!dragged) return;
    dragged = false;
    e.stopPropagation();
    e.preventDefault();
  };
  const onWheel = (e: WheelEvent) => {
    e.preventDefault();
    zoomAt(v.k * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY);
  };
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => fit()) : null;
  viewport.addEventListener('pointerdown', onDown);
  viewport.addEventListener('pointermove', onMove);
  viewport.addEventListener('pointerup', onUp);
  viewport.addEventListener('pointercancel', onUp);
  viewport.addEventListener('click', onClick, true);
  viewport.addEventListener('wheel', onWheel, { passive: false });
  ro?.observe(viewport);
  fit();

  return {
    view: v,
    focus(x, y, glide = true) {
      saved ??= { ...v };
      set({ x, y, k: Math.max(v.k, nearZoom() ?? Math.min(kMax, kMin * FOCUS_ZOOM)) }, glide);
    },
    goTo(x, y, k, glide = true) {
      // Navegar (toque de longe, atalho do ramo) esquece a vista guardada: soltar o talento depois volta para cá.
      saved = null;
      set({ x, y, ...(k ? { k } : {}) }, glide);
    },
    near: nearZoom,
    isFar() {
      const n = nearZoom();
      return n !== null && v.k < n * 0.97;
    },
    toWorld,
    release() {
      // Sem vista guardada: no celular fica onde está (a árvore inteira é só mapa); no desktop, a árvore inteira.
      if (!saved && nearZoom()) return;
      const to = saved ?? { x: 0, y: 0, k: kMin };
      saved = null;
      set(to);
    },
    overview() {
      saved = null;
      set({ x: 0, y: 0, k: kMin });
    },
    zoom(step) {
      set({ k: v.k * (step > 0 ? 1.35 : 1 / 1.35) });
    },
    reveal(x, y) {
      const { w, h } = box();
      const pad = 60 / v.k;
      const dx = Math.abs(x - v.x) - (w / 2 / v.k - pad);
      const dy = Math.abs(y - v.y) - (h / 2 / v.k - pad);
      if (dx > 0 || dy > 0) set({ x, y });
    },
    fit,
    destroy() {
      ro?.disconnect();
    },
  };
}
