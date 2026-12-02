// Componentes visuais de roleta. O resultado já vem sorteado pelo core; aqui só se anima até ele.
import { enhanceWheel } from './lineageEmblems';
import { land, spinStart, swish, tick } from './audio';
import { announce, esc, sleep } from './dom';
import { icon } from './art';
import { tipContent } from './tooltip';
import { sliceChord } from './wheelLabel';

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
  spinTo(index: number, ms: number, reduced?: boolean): Promise<void>;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const SIZE = 300;
const R = 130;
const C = SIZE / 2;
const HUB = 20;
let wheelCount = 0;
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
  const symbols: { el: SVGGElement; icon: SVGSVGElement; index: number }[] = [];
  const faces = document.createElementNS(SVG_NS, 'g');
  const symbolsLayer = document.createElementNS(SVG_NS, 'g');
  symbolsLayer.setAttribute('pointer-events', 'none');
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
    const muted = shadeSlice(s.color);
    shape.style.setProperty('--slice-muted', muted);
    // A ajuda abre na própria fatia e na legenda, sem linha (o detalhe, quando existe, traz a descrição).
    // Só com intenção (mouse por cima, toque longo, foco): o clique na roda gira (docs/visual/componentes/roleta.md).
    if (pilot) {
      shape.setAttribute('data-tip', sliceTip(s));
      shape.setAttribute('data-tip-hold', '');
    }
    faces.appendChild(shape);
    if (!pilot) {
      const grain = shape.cloneNode() as SVGElement;
      grain.removeAttribute('style');
      grain.setAttribute('class', 'slice-grain ' + (ink === '#fff' ? 'shade' : 'light'));
      grain.setAttribute('fill', 'url(#wheel-paper-' + id + ')');
      faces.appendChild(grain);
    }
    paths.push(shape);

    const span = (f1 - f0) * 360;
    const mid = ((f0 + f1) / 2) * 360;
    const radius = 91 + 25 * (1 - Math.min(span / 85, 1));
    const size = Math.min(43, sliceChord(radius, span) * .69);
    const [x, y] = point(mid, radius);
    const position = document.createElementNS(SVG_NS, 'g');
    position.setAttribute('transform', 'translate(' + x + ' ' + y + ')');
    const facing = document.createElementNS(SVG_NS, 'g');
    const symbol = document.createElementNS(SVG_NS, 'svg');
    symbol.setAttribute('viewBox', '0 0 24 24');
    symbol.setAttribute('class', 'rpilot-slice-icon');
    for (const [attribute, value] of Object.entries({ x: -size / 2, y: -size / 2, width: size, height: size })) {
      symbol.setAttribute(attribute, String(value));
    }
    const markup = document.createElement('template');
    markup.innerHTML = s.icon || icon('dice');
    symbol.innerHTML = markup.content.querySelector('svg')?.innerHTML ?? '';
    symbol.style.setProperty('--slice-ink', ink);
    symbol.style.setProperty('--slice-muted-ink', sliceInk(muted));
    facing.appendChild(symbol);
    position.appendChild(facing);
    symbolsLayer.appendChild(position);
    symbols.push({ el: facing, icon: symbol, index: i });
  });
  svg.append(faces, symbolsLayer);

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
    const symbol = s.icon || icon('dice');
    li.innerHTML = '<i class="has-ico" style="--c:' + s.color + '">' + symbol + '</i><span></span>';
    li.querySelector('span')!.textContent = s.label;
    if (f1 - f0 <= 0) li.classList.add('zero');
    legend.appendChild(li);
    return li;
  });

  enhanceWheel(el, svg, slices, ranges, items, paths);
  svg.querySelectorAll('.origin-on-wheel, .range-name, .slice > title').forEach((node) => node.remove());
  items.forEach((item, i) => {
    const slice = slices[i]!;
    const btn = item.querySelector('button');
    if (btn) {
      const swatch = document.createElement('i');
      swatch.className = 'has-ico';
      swatch.style.setProperty('--c', slice.color);
      swatch.innerHTML = slice.icon || icon('dice');
      btn.querySelector('.origin-seal')?.remove();
      btn.querySelector('strong')?.remove();
      btn.prepend(swatch);
      btn.setAttribute('aria-label', slice.label);
    }
    // A legenda guarda o detalhe (quando existe) e é o único lugar do nome.
    if (pilot) {
      (btn ?? item).setAttribute('data-tip', sliceTip(slice));
      (btn ?? item).setAttribute('data-tip-hold', '');
    }
  });
  // Fatia e legenda se apontam: passar o mouse, tocar ou focar uma acende a outra, sem linha entre as duas.
  if (pilot) {
    const lit = (index: number | null) => {
      paths.forEach((path, i) => path.classList.toggle('lit', i === index));
      symbols.forEach(({ icon: symbol, index: i }) => symbol.classList.toggle('lit', i === index));
      items.forEach((item, i) => item.classList.toggle('lit', i === index));
    };
    paths.forEach((path, i) => {
      if (!(path instanceof SVGPathElement || path instanceof SVGCircleElement)) return;
      path.addEventListener('pointerenter', () => lit(i));
      path.addEventListener('pointerleave', () => lit(null));
      path.addEventListener('pointerdown', () => lit(i));
    });
    items.forEach((item, i) => {
      const target = item.querySelector('button') ?? item;
      target.addEventListener('pointerenter', () => lit(i));
      target.addEventListener('pointerleave', () => lit(null));
      target.addEventListener('focusin', () => lit(i));
      target.addEventListener('focusout', () => lit(null));
    });
  }
  el.append(wrap, legend);
  let rotation = 0;

  return {
    el,
    async spinTo(index, ms, reduced = false) {
      if (el.classList.contains('lineage-wheel')) {
        el.classList.remove('is-reading');
        paths.forEach((path) => path.classList.remove('read'));
        items.forEach((item) => item.querySelector('button')?.setAttribute('aria-pressed', 'false'));
      }
      const p = landingPoint(ranges[index]!) * 360;
      // Gira no sentido horário até o ponto sorteado ficar sob o ponteiro (no topo).
      const turns = ms > 0 ? (reduced ? 1 : 5) : 0;
      const target = Math.ceil((rotation + turns * 360 + p) / 360) * 360 - p;
      const easing = reduced ? 'ease-out' : 'cubic-bezier(0.12, 0.75, 0.16, 1)';
      const rotate = (node: SVGElement, from: number, to: number) => {
        node.style.transform = 'rotate(' + to + 'deg)';
        if (ms > 0) {
          return node.animate(
            [{ transform: 'rotate(' + from + 'deg)' }, { transform: node.style.transform }],
            { duration: ms, easing },
          );
        }
      };
      // O contra-giro mantém cada ícone em pé durante o movimento e na parada.
      const motion = rotate(svg, rotation, target);
      for (const symbol of symbols) rotate(symbol.el, -rotation, -target);
      rotation = target;
      el.dataset.spinning = '1';
      if (motion) {
        spinStart();
        const stop = tickOnPegs(svg, ranges);
        await motion.finished.catch(() => {});
        stop();
      }
      land(!motion);
      symbols.forEach(({ icon: symbol, index: i }) => symbol.classList.toggle('dim', i !== index));
      delete el.dataset.spinning;
      paths.forEach((path, i) => path.classList.toggle('dim', i !== index));
      items.forEach((li, i) => {
        li.classList.toggle('win', i === index);
        if (i === index) li.setAttribute('aria-current', 'true');
        else li.removeAttribute('aria-current');
      });
      el.classList.add('settled');
      const label = slices[index]?.label;
      if (label) announce(label);
    },
  };
}

function sliceTip(slice: WheelSlice): string {
  const detail = slice.detail ? '<span class="tip-line">' + esc(slice.detail) + '</span>' : '';
  return tipContent(esc(slice.label), detail);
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
