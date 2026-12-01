// Componentes visuais de roleta. O resultado já vem sorteado pelo core; aqui só se anima até ele.
import { enhanceWheel } from './lineageEmblems';
import { land, spinStart, swish, tick } from './audio';
import { announce, esc, sleep } from './dom';
import { icon } from './art';
import { tipContent } from './tooltip';
import { fitLabel, sliceChord, sliceFont, type LabelFit } from './wheelLabel';

export interface WheelSlice {
  label: string;
  weight: number;
  color: string;
  /** SVG da legenda e, no piloto, da própria fatia. */
  icon?: string;
  detail?: string;
  originId?: string;
}

export interface Wheel {
  el: HTMLElement;
  /** Gira até a fatia `index`. `ms` = 0 para resultado instantâneo. */
  spinTo(index: number, ms: number): Promise<void>;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const SIZE = 300;
const R = 130;
const C = SIZE / 2;
const HUB = 20;
let wheelCount = 0;
/** Rótulo: da borda (R − LABEL_PAD) até perto do centro (HUB + LABEL_PAD). */
const LABEL_PAD = 8;
const LABEL_LEN = R - HUB - LABEL_PAD * 2;
// A roda é desenhada em 300 unidades. A CSS esconde esses rótulos se o desenho ocupar menos de 300px.
const FONT_MAX = 15;
const FONT_MIN = 12;
/** Com duas linhas, o rótulo para antes do centro, onde a fatia ainda tem altura para as duas. */
const TWO_LINE_LEN = 84;
const TWO_LINE_RADIUS = R - LABEL_PAD - TWO_LINE_LEN;
const percent = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 });

/** Preto e branco se cruzam em luminância 0,179, garantindo pelo menos 4,5:1 em toda fatia opaca. */
function sliceInk(color: string): string {
  const hex = /^#([\da-f]{6})$/i.exec(color)?.[1];
  if (!hex) return '#fff';
  const channels = [0, 2, 4].map((i) => {
    const value = parseInt(hex.slice(i, i + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
  return luminance > 0.179 ? '#000' : '#fff';
}

/** Escurece a tinta da fatia, mantendo a opacidade do desenho para calcular o contraste real do texto. */
function shadeSlice(color: string): string {
  if (!/^#[\da-f]{6}$/i.test(color)) return color;
  const channels = [1, 3, 5].map((offset) => Math.round(parseInt(color.slice(offset, offset + 2), 16) * 0.82));
  return `#${channels.map((channel) => channel.toString(16).padStart(2, '0')).join('')}`;
}

let measureCtx: CanvasRenderingContext2D | null = null;
/** Largura real do texto na fonte do rótulo (.slice-label), sem precisar da roleta na página. */
function measureLabel(text: string, font: number): number {
  measureCtx ??= document.createElement('canvas').getContext('2d')!;
  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-body');
  measureCtx.font = `700 ${font}px ${family}`;
  return measureCtx.measureText(text).width;
}

/** Escreve o rótulo no <text>: uma linha, ou duas centradas no eixo da fatia. */
function writeLabel(text: SVGTextElement, x: number, { lines, font }: LabelFit): void {
  text.style.fontSize = `${font}px`;
  if (lines.length === 1) {
    text.textContent = lines[0]!;
    return;
  }
  lines.forEach((line, i) => {
    const tspan = document.createElementNS(SVG_NS, 'tspan');
    tspan.setAttribute('x', `${x}`);
    tspan.setAttribute('dy', i === 0 ? '-0.55em' : '1.1em');
    tspan.textContent = line;
    text.appendChild(tspan);
  });
}

function point(angleDeg: number, radius: number): [number, number] {
  const a = (angleDeg * Math.PI) / 180;
  return [C + radius * Math.sin(a), C - radius * Math.cos(a)];
}

function wheelCircle(radius: number, name: string, x = C, y = C): SVGCircleElement {
  const circle = document.createElementNS(SVG_NS, 'circle');
  circle.setAttribute('cx', String(x));
  circle.setAttribute('cy', String(y));
  circle.setAttribute('r', String(radius));
  circle.setAttribute('class', name);
  return circle;
}

function arcPath(a0: number, a1: number): string {
  const [x0, y0] = point(a0, R);
  const [x1, y1] = point(a1, R);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M ${C} ${C} L ${x0} ${y0} A ${R} ${R} 0 ${large} 1 ${x1} ${y1} Z`;
}


/** Faixas [início, fim) de cada fatia, em frações de 0 a 1. */
function spans(slices: { weight: number }[]): [number, number][] {
  const total = slices.reduce((t, s) => t + Math.max(0, s.weight), 0) || 1;
  let acc = 0;
  return slices.map((s) => {
    const start = acc;
    acc += Math.max(0, s.weight) / total;
    return [start, acc];
  });
}

/** Ponto aleatório (cosmético) dentro da fatia, longe das bordas. */
function landingPoint([a, b]: [number, number]): number {
  const pad = Math.min((b - a) * 0.2, 0.02);
  return a + pad + Math.random() * Math.max(0, b - a - 2 * pad);
}

/** Ângulo atual da roleta (0–360), lido da animação em andamento. */
function currentAngle(svg: SVGElement): number {
  const m = new DOMMatrixReadOnly(getComputedStyle(svg).transform);
  return ((Math.atan2(m.b, m.a) * 180) / Math.PI + 360) % 360;
}

/** Toca o clique cada vez que uma divisória passa pelo ponteiro. Devolve a função que para. */
function tickOnPegs(svg: SVGElement, ranges: [number, number][]): () => void {
  const pegs = ranges.filter(([a, b]) => b - a > 0 && b - a < 0.9999).map(([a]) => a * 360);
  if (pegs.length === 0) return () => {};
  let prev = currentAngle(svg);
  let frame = requestAnimationFrame(function step() {
    // Voltou ao menu no meio do giro: a roleta saiu da tela e o laço para.
    if (!svg.isConnected) return;
    const cur = currentAngle(svg);
    const delta = (cur - prev + 360) % 360;
    // Gira no sentido horário: o ponto sob o ponteiro (no topo) é −ângulo e vai diminuindo.
    const from = -prev;
    const to = from - delta;
    if (pegs.some((p) => Math.floor((from - p) / 360) !== Math.floor((to - p) / 360))) tick();
    prev = cur;
    frame = requestAnimationFrame(step);
  });
  return () => cancelAnimationFrame(frame);
}

interface SliceLabel {
  text: SVGTextElement;
  index: number;
  /** Meio da fatia, em graus no desenho (0 = topo, sentido horário). */
  mid: number;
  x: number;
  y: number;
}

/**
 * Texto ao longo do raio, começando na borda e indo para o centro. A metade em que ele lê de pé depende de onde a fatia
 * está na tela, não no desenho: com a roda girada `rotation` graus, a fatia do lado direito pode parar do lado
 * esquerdo, e o rótulo ficava de cabeça para baixo. Por isso a orientação é refeita quando a roda para.
 */
function orientLabel(l: SliceLabel, rotation: number): void {
  const screen = (((l.mid + rotation) % 360) + 360) % 360;
  const right = screen <= 180;
  l.text.setAttribute('transform', `rotate(${right ? l.mid - 90 : l.mid + 90} ${l.x} ${l.y})`);
  l.text.setAttribute('text-anchor', right ? 'end' : 'start');
}

export function createWheel(slices: WheelSlice[], pilot = false): Wheel {
  const el = document.createElement('div');
  el.className = 'wheel-block';
  const wrap = document.createElement('div');
  wrap.className = 'wheel-wrap';
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${SIZE} ${SIZE}`);
  svg.classList.add('wheel');
  // O desenho repete a legenda: o leitor de tela lê a legenda e ouve o resultado (announce, em spinTo).
  svg.setAttribute('aria-hidden', 'true');
  const ranges = spans(slices);
  const paths: SVGElement[] = [];
  const labels: SliceLabel[] = [];
  const symbols: { el: SVGSVGElement; index: number }[] = [];
  const id = ++wheelCount;
  const rim = wheelCircle(147, 'rim');
  if (!pilot) {
    rim.style.fill = `url(#wheel-wood-${id})`;
    svg.innerHTML = `<defs>
      <pattern id="wheel-wood-${id}" width="56" height="300" patternUnits="userSpaceOnUse" patternTransform="rotate(64)">
        <image href="img/shinobi/pilar.png" width="56" height="300" preserveAspectRatio="none"/>
      </pattern>
      <pattern id="wheel-paper-${id}" width="116" height="212" patternUnits="userSpaceOnUse">
        <image href="img/shinobi/papel-continuo.png" width="116" height="212"/>
      </pattern>
    </defs>`;
  }
  svg.append(rim, wheelCircle(144, 'rim-inlay'), wheelCircle(138, 'rim-toolmark'), wheelCircle(R + 1, 'rim-lining'));

  slices.forEach((s, i) => {
    const [f0, f1] = ranges[i]!;
    if (f1 - f0 <= 0) {
      paths.push(document.createElementNS(SVG_NS, 'g'));
      return;
    }
    let shape: SVGElement;
    if (f1 - f0 >= 0.9999) {
      shape = wheelCircle(R, 'slice');
    } else {
      shape = document.createElementNS(SVG_NS, 'path');
      shape.setAttribute('d', arcPath(f0 * 360, f1 * 360));
    }
    shape.setAttribute('fill', s.color);
    shape.classList.add('slice');
    const ink = sliceInk(s.color);
    const muted = pilot ? shadeSlice(s.color) : s.color;
    if (pilot) {
      shape.style.setProperty('--slice-muted', muted);
      // O desenho recebe ponteiro. A legenda fornece os mesmos detalhes pelo teclado e leitor de tela.
      shape.setAttribute('data-tip', sliceTip(s, percent.format(f1 - f0)));
    }
    svg.appendChild(shape);
    if (!pilot) {
      const grain = shape.cloneNode() as SVGElement;
      grain.setAttribute('class', `slice-grain ${ink === '#fff' ? 'shade' : 'light'}`);
      grain.setAttribute('fill', `url(#wheel-paper-${id})`);
      svg.appendChild(grain);
    }
    paths.push(shape);

    const span = (f1 - f0) * 360;
    const mid = ((f0 + f1) / 2) * 360;
    const outer = pilot ? 96 : R - LABEL_PAD;
    if (pilot) {
      const radius = 112;
      const size = Math.min(24, sliceChord(radius, span) * .72);
      const [x, y] = point(mid, radius);
      const symbol = document.createElementNS(SVG_NS, 'svg');
      symbol.setAttribute('viewBox', '0 0 24 24');
      symbol.setAttribute('class', 'rpilot-slice-icon');
      for (const [attribute, value] of Object.entries({ x: x - size / 2, y: y - size / 2, width: size, height: size })) {
        symbol.setAttribute(attribute, String(value));
      }
      const markup = document.createElement('template');
      markup.innerHTML = s.icon ?? icon('dice');
      symbol.innerHTML = markup.content.querySelector('svg')!.innerHTML;
      symbol.style.setProperty('--slice-ink', ink);
      symbol.style.setProperty('--slice-muted-ink', sliceInk(muted));
      symbols.push({ el: symbol, index: i });
      svg.appendChild(symbol);
    }
    // Sem altura para nenhuma letra, só a legenda mostra.
    const font = sliceFont(s.label, measureLabel, { radius: R, outer, spanDeg: span, fontMax: FONT_MAX, fontMin: FONT_MIN });
    if (font !== null) {
      const twoLineWidth = pilot ? 55 : TWO_LINE_LEN;
      const innerRadius = pilot ? outer - twoLineWidth : TWO_LINE_RADIUS;
      const fit = fitLabel(s.label, measureLabel, {
        width: pilot ? outer - HUB - LABEL_PAD : LABEL_LEN,
        twoLineWidth,
        twoLineHeight: sliceChord(innerRadius, span),
        fontMax: font,
        fontMin: FONT_MIN,
      });
      if (fit.lines.join(' ') !== s.label) return;
      const [x, y] = point(mid, outer);
      const text = document.createElementNS(SVG_NS, 'text');
      text.setAttribute('x', `${x}`);
      text.setAttribute('y', `${y}`);
      text.setAttribute('class', 'slice-label');
      text.style.setProperty('--slice-ink', ink);
      if (pilot) text.style.setProperty('--slice-muted-ink', sliceInk(muted));
      const label = { text, index: i, mid, x, y };
      labels.push(label);
      orientLabel(label, 0);
      writeLabel(text, x, fit);
      svg.appendChild(text);
    }
  });

  // Eixo de latão, com a espiral gravada e dois rebites.
  svg.append(wheelCircle(HUB + 1, 'hub-seat', C, C + 2), wheelCircle(HUB, 'hub'), wheelCircle(15, 'hub-inlay'));
  const leaf = document.createElementNS(SVG_NS, 'path');
  leaf.setAttribute('d', `M${C} ${C + 1}a2 2 0 0 1 4 0a4 4 0 0 1-8 0a6 6 0 0 1 12 0`);
  leaf.setAttribute('class', 'hub-leaf');
  svg.appendChild(leaf);
  svg.append(wheelCircle(1.4, 'hub-rivet', C - 11, C), wheelCircle(1.4, 'hub-rivet', C + 11, C));
  // Marcas na borda, a cada fatia.
  ranges.forEach(([f0, f1]) => {
    if (f1 - f0 <= 0 || f1 - f0 >= 0.9999) return;
    const [x, y] = point(f0 * 360, R + 11);
    svg.append(wheelCircle(3.6, 'peg', x, y), wheelCircle(1.2, 'peg-head', x - .6, y - .6));
  });

  const pointer = document.createElement('div');
  pointer.className = 'wheel-pointer';
  if (pilot) {
    const disc = document.createElement('div');
    disc.className = 'rpilot-disc-clip';
    disc.appendChild(svg);
    wrap.append(disc, pointer);
  } else {
    wrap.append(svg, pointer);
  }

  const legend = document.createElement('ul');
  legend.className = 'legend';
  const items = slices.map((s, i) => {
    const [f0, f1] = ranges[i]!;
    const li = document.createElement('li');
    const symbol = s.icon ?? (pilot ? icon('dice') : '');
    li.innerHTML = `<i class="${symbol ? 'has-ico' : ''}" style="--c:${s.color}">${symbol}</i><span></span><b>${percent.format(f1 - f0)}</b>`;
    li.querySelector('span')!.textContent = s.label;
    if (f1 - f0 <= 0) li.classList.add('zero');
    legend.appendChild(li);
    return li;
  });

  enhanceWheel(el, svg, slices, ranges, items, paths);
  if (pilot) {
    svg.querySelectorAll('.origin-on-wheel, .range-name, .slice > title').forEach((node) => node.remove());
    items.forEach((item, i) => {
      const [f0, f1] = ranges[i]!;
      const btn = item.querySelector('button');
      if (btn) {
        const swatch = document.createElement('i');
        swatch.className = 'has-ico';
        swatch.style.setProperty('--c', slices[i]!.color);
        swatch.innerHTML = slices[i]!.icon ?? icon('dice');
        btn.querySelector('.origin-seal')?.remove();
        btn.prepend(swatch);
      }
      (btn ?? item).setAttribute('data-tip', sliceTip(slices[i]!, percent.format(f1 - f0)));
    });
  }
  el.append(wrap, legend);
  let rotation = 0;

  return {
    el,
    async spinTo(index, ms) {
      if (el.classList.contains('lineage-wheel')) {
        el.classList.remove('is-reading');
        paths.forEach((path) => path.classList.remove('read'));
        items.forEach((item) => item.querySelector('button')?.setAttribute('aria-pressed', 'false'));
      }
      const p = landingPoint(ranges[index]!) * 360;
      // Gira no sentido horário até o ponto sorteado ficar sob o ponteiro (no topo).
      const target = Math.ceil((rotation + (ms > 0 ? 5 * 360 : 0) + p) / 360) * 360 - p;
      rotation = target;
      svg.style.transition = ms > 0 ? `transform ${ms}ms cubic-bezier(0.12, 0.75, 0.16, 1)` : 'none';
      svg.style.transform = `rotate(${target}deg)`;
      // Enquanto gira, tocar na roleta não prossegue (ver o atalho em main.ts).
      el.dataset.spinning = '1';
      if (ms > 0) {
        spinStart();
        const stop = tickOnPegs(svg, ranges);
        await sleep(ms + 80);
        stop();
      }
      land(ms === 0);
      // Parada: cada rótulo lê de pé onde a fatia ficou.
      labels.forEach((label) => {
        orientLabel(label, target);
        label.text.classList.toggle('dim', label.index !== index);
      });
      symbols.forEach(({ el: symbol, index: i }) => symbol.classList.toggle('dim', i !== index));
      delete el.dataset.spinning;
      paths.forEach((path, i) => path.classList.toggle('dim', i !== index));
      items.forEach((li, i) => li.classList.toggle('win', i === index));
      if (pilot) {
        el.classList.add('settled');
        items.forEach((li, i) => {
          if (i === index) li.setAttribute('aria-current', 'true');
          else li.removeAttribute('aria-current');
        });
      }
      const label = slices[index]?.label;
      if (label) announce(label);
    },
  };
}

function sliceTip(slice: WheelSlice, chance: string): string {
  const content = `${chance}${slice.detail ? `<span class="tip-line">${esc(slice.detail)}</span>` : ''}`;
  return tipContent(esc(slice.label), content);
}

/** Roleta em faixa horizontal: rápida, usada nas rolagens de combate (iniciativa, acerto). */
export async function stripRoulette(
  container: HTMLElement,
  title: string,
  slices: WheelSlice[],
  index: number,
  ms: number,
): Promise<void> {
  const ranges = spans(slices);
  const segs = slices
    .map((s, i) => {
      const [a, b] = ranges[i]!;
      if (b - a <= 0) return '';
      const label = b - a >= 0.12 ? s.label : '';
      return `<div class="seg" data-i="${i}" style="flex-basis:${(b - a) * 100}%;background:${s.color}"><span>${label}</span></div>`;
    })
    .join('');
  // Só a primeira faixa entra com o pop; as seguintes trocam no lugar (recriada com o pop, a faixa parecia pular).
  const still = container.querySelector('.strip') ? ' still' : '';
  container.innerHTML = `<div class="strip${still}"><div class="strip-title">${title}</div><div class="strip-bar">${segs}<div class="strip-marker"></div></div></div>`;
  container.querySelectorAll<HTMLElement>('.seg').forEach((seg) => {
    const span = seg.querySelector('span')!;
    if (span.scrollWidth > span.clientWidth) seg.classList.add('tight');
  });
  const marker = container.querySelector<HTMLElement>('.strip-marker')!;
  const pos = landingPoint(ranges[index]!) * 100;
  if (ms > 0) {
    swish();
    marker.style.left = '0%';
    marker.getBoundingClientRect(); // força o layout antes da transição
    marker.style.transition = `left ${ms}ms cubic-bezier(0.2, 0.9, 0.25, 1.15)`;
  }
  marker.style.left = `${pos}%`;
  if (ms > 0) {
    await sleep(ms);
    land(true);
  }
  container.querySelectorAll<HTMLElement>('.seg').forEach((seg) => {
    seg.classList.toggle('dim', seg.dataset.i !== `${index}`);
  });
  // O marcador parado não corta o nome: o rótulo da fatia sorteada vai para o lado oposto ao dele.
  const [a, b] = ranges[index]!;
  const inSeg = (pos / 100 - a) / Math.max(b - a, 1e-6);
  container.querySelector<HTMLElement>(`.seg[data-i="${index}"]`)?.classList.add(inSeg < 0.5 ? 'label-end' : 'label-start');
}
