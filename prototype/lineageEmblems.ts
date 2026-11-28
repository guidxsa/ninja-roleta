import type { WheelSlice } from './wheel';
import { VILLAGE_LEAF } from './villages';

const stroke = 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"';

/** Brasões 24×24 em currentColor, usados tanto nos selos quanto na roda e na legenda. */
export const CLAN_SHAPES: Readonly<Record<string, string>> = {
  common: `<g ${stroke}>${VILLAGE_LEAF}</g>`,
  // Uchiwa: a faixa e o cabo têm o mesmo contorno e ficam vazios na versão de uma cor.
  uchiha: `<g stroke-width="1.8" stroke-linejoin="round" style="stroke:var(--clan-outline,currentColor)">
    <path d="M3.5 11.6Q12 16.6 20.5 11.6c-.4 3.8-3.2 6.8-7 7.4v2.5h-3V19c-3.8-.6-6.6-3.6-7-7.4Z" style="fill:var(--clan-ground,none)"/>
    <path d="M3.5 11a8.5 8.5 0 0 1 17 0v.6q-8.5 5-17 0Z" fill="currentColor"/>
  </g>`,
  hyuuga: `<g ${stroke}>
    <path d="M2.7 4.8 5.7 6.1Q12 3.1 18.3 6.1l3-1.3L12 21Z"/>
    <path d="M13.3 13.9c-2.1.7-4-.5-3.9-2.3.1-1.5 1.8-2.1 2.3-4 1.8 1 3 2.3 3 3.8 0 1.9-2.8 2.4-2.9.4" stroke-width="1.5"/>
  </g>`,
  nara: `<g ${stroke}>
    <circle cx="12" cy="12" r="9.5"/>
    <path d="M3.5 8.1c4.2 2.1 6.9.8 9.4-1.9l1.6-1.6h2.1l.9-.4M2.5 12.6c5.2 2.6 8.5.8 11.5-2.1 2.2-2.1 4.5-2.3 6.9-1.4M4.1 17.1c4.5 1.8 8.4.7 11.4-2.1 1.8-1.7 3.8-2.3 5.9-1.8" stroke-width="1.8"/>
  </g>`,
  akimichi: `<g ${stroke}>
    <circle cx="12" cy="12" r="9.5"/>
    <path d="M5.8 5v14M12 2.5v19M18.2 5v14M7.3 3.8l9.4 16.4m0-16.4L7.3 20.2" stroke-width="1.8" stroke-linecap="butt"/>
  </g>`,
  yamanaka: `<g ${stroke}>
    <circle cx="12" cy="12" r="9.5"/>
    <path d="M2.7 10.6h18.6M12 10.6v10.9M7.2 10.6V7.7q4.8-3.5 9.6 0v2.9" stroke-width="1.9"/>
  </g>`,
  aburame: `<g ${stroke}>
    <path d="M5.1 4.6c-3.5 4-3.5 10.8 0 14.8M18.9 4.6c3.5 4 3.5 10.8 0 14.8"/>
    <path d="M3 9.7h5m-5 4.6h5m8-4.6h5m-5 4.6h5" stroke-width="1.8"/>
    <path d="M8.9 6.1a3.3 3.3 0 0 1 6.2 0Zm0 11.8h6.2a3.3 3.3 0 0 1-6.2 0Z" fill="currentColor" stroke="none"/>
    <ellipse cx="12" cy="12" rx="4.6" ry="4.5" fill="currentColor" stroke="none"/>
  </g>`,
  inuzuka: `<path d="M9 3.5h6L12 8Zm-7 6h8.6L9 21C5.3 18.8 2.6 14.3 2 9.5Zm20 0h-8.6L15 21c3.7-2.2 6.4-6.7 7-11.5Z" fill="currentColor"/>`,
  uzumaki: `<g ${stroke} style="stroke:var(--clan-outline,currentColor)">
    <circle cx="12" cy="12" r="9.5" style="fill:var(--clan-ground,none)"/>
    <path d="M11.7 12.8c-.5-1.5.6-2.9 2.2-2.9 2 0 3.4 1.9 3.2 4-.3 2.7-2.7 4.4-5.6 4.1-3.7-.4-6.1-3.7-5.7-7.2.5-4.5 4.6-7.7 9.1-7.2" stroke-width="1.9"/>
  </g>`,
  senju: `<path ${stroke} d="M2 12h20M12 8.8v6.4M4.4 5.5C.9 9 .9 15 4.4 18.5m3.9-11.2c-2.8 2.4-2.8 7 0 9.4M19.6 5.5c3.5 3.5 3.5 9.5 0 13m-3.9-11.2c2.8 2.4 2.8 7 0 9.4"/>`,
  // Motivos do jogo para origens sem clã.
  taijutsuProdigy: `<path d="M12 3c3.8 4.5 3.9 9.1 0 13-3.9-3.9-3.8-8.5 0-13ZM2 9.4c4.9.5 8 3.7 8.8 8.2C6.2 17.3 2.7 14.5 2 9.4Zm20 0c-4.9.5-8 3.7-8.8 8.2 4.6-.3 8.1-3.1 8.8-8.2Z" fill="currentColor"/>
    <path ${stroke} d="M4.6 19.5q7.4 3.2 14.8 0"/>`,
  jinchuuriki: `<g ${stroke}>
    <circle cx="12" cy="12" r="7.4"/>
    <path d="M12 1.6v3m0 14.8v3M1.6 12h3m14.8 0h3M4.6 4.6l2.2 2.2m10.4 10.4 2.2 2.2m0-14.8-2.2 2.2M6.8 17.2l-2.2 2.2" stroke-width="1.8"/>
    <path d="M12.9 11.5c-1.2-.8-2.5.1-2.5 1.4 0 1.4 1.2 2.2 2.5 2.1A3.3 3.3 0 0 0 12 8.5" stroke-width="1.7"/>
  </g>`,
};

export const clanPaint: Record<string, string> = {
  common: '#d7bb8a',
  inuzuka: '#b98259',
  akimichi: '#a75e72',
  uchiha: '#a43e37',
  hyuuga: '#71658b',
  senju: '#66795f',
  uzumaki: '#80526d',
};

function clanShape(id: string): string | undefined {
  return Object.hasOwn(CLAN_SHAPES, id) ? CLAN_SHAPES[id] : undefined;
}

export function crest(id: string) {
  const shape = clanShape(id);
  return shape
    ? `<svg class="origin-seal" data-origin="${id}" width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">${shape}</svg>`
    : '';
}
const perc = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 });
const svgNS = 'http://www.w3.org/2000/svg';
// Nara, Yamanaka e Aburame usam a fatia azul-escura da raridade Clã.
const paleOrigins = new Set(['uchiha', 'uzumaki', 'hyuuga', 'nara', 'yamanaka', 'aburame']);
export function enhanceWheel(
  el: HTMLElement,
  svg: SVGSVGElement,
  slices: WheelSlice[],
  ranges: readonly (readonly [number, number])[],
  items: HTMLLIElement[],
  paths: SVGElement[],
) {
  if (!slices[0]?.originId) return;
  const total = slices.reduce((v, s) => v + s.weight, 0);
  el.classList.add('lineage-wheel');
  for (let i = 0; i < slices.length; i++) {
    const s = slices[i]!,
      id = s.originId!,
      [lo, hi] = ranges[i]!,
      pct = perc.format((s.weight * 100) / total) + '%';
    const deg = (lo + hi) * Math.PI,
      span = (hi - lo) * 2 * Math.PI,
      rad = 94;
    const side = Math.min(43, Math.max(12, 2 * rad * Math.sin(Math.min(Math.PI, span) / 2) * 0.78));
    const group = document.createElementNS(svgNS, 'g');
    group.setAttribute(
      'transform',
      `translate(${150 + rad * Math.sin(deg) - side / 2} ${150 - rad * Math.cos(deg) - side / 2}) scale(${side / 24})`,
    );
    group.setAttribute('class', 'origin-on-wheel ' + (paleOrigins.has(id) ? 'pale' : 'ink'));
    group.setAttribute('aria-hidden', 'true');
    group.innerHTML = clanShape(id) ?? '';
    svg.appendChild(group);
    if (hi - lo > 0.18) {
      const label = document.createElementNS(svgNS, 'text');
      label.setAttribute('class', 'range-name');
      label.setAttribute('x', String(150 + rad * Math.sin(deg)));
      label.setAttribute('y', String(150 - rad * Math.cos(deg) + side * 0.76));
      label.setAttribute('text-anchor', 'middle');
      label.textContent = s.label;
      svg.appendChild(label);
    }
    const title = document.createElementNS(svgNS, 'title');
    title.textContent = s.label + ' · ' + pct;
    paths[i]!.appendChild(title);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.origin = id;
    btn.setAttribute('aria-label', s.label + ', ' + pct + ' de chance. Destacar na roda.');
    btn.setAttribute('aria-pressed', 'false');
    btn.innerHTML = crest(id) + '<span></span><strong></strong>';
    btn.querySelector('span')!.textContent = s.label;
    btn.querySelector('strong')!.textContent = pct;
    items[i]!.replaceChildren(btn);
    const set = (n: number) => {
      el.classList.toggle('is-reading', n >= 0);
      paths.forEach((p, k) => p.classList.toggle('read', k === n));
      items.forEach((row, k) => row.firstElementChild?.setAttribute('aria-pressed', String(n === k)));
    };
    btn.addEventListener('click', (event) => {
      event.stopPropagation();
      if (!el.dataset.spinning) set(btn.getAttribute('aria-pressed') === 'true' ? -1 : i);
    });
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') set(-1);
    });
  }
}
