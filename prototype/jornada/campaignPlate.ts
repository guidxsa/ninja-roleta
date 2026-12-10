// Telas da Campanha fora da luta, na composição do Arcade (vitória, nova tentativa, avisos, descanso, evento e fim da run):
// docs/visual/run-campanha.md, "Paradas". Só monta HTML; quem chama decide o conteúdo e espera a escolha.
// A História continua na cena de pergaminho (scene.ts).
import { icon } from '../art';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { esc } from '../dom';

const M = S.jornada.map;

/** O carimbo do momento: dourado para conquista, vermelho para derrota ou perigo, tinta para o neutro. */
export interface PlateStamp {
  kanji: string;
  label: string;
  tone: 'gold' | 'red' | 'ink';
}

/** Uma linha de ganho: ícone, número em destaque e o que ele é. */
export interface PlateRow {
  icon: string;
  strong?: string;
  text: string;
  tone?: 'gold' | 'good';
}

export type Sumi = 'descanso' | 'vitoria' | 'derrota' | 'evento' | 'reliquia' | 'estagio';

export interface PlateView {
  /** A pintura em tinta sumi do tipo de tela (public/img/shinobi/sumi-*.webp). */
  sumi: Sumi;
  /** A equipe: a coluna do PC e a barra do celular, já montadas. */
  team?: { side: string; bar: string };
  cls?: string;
  stamp: PlateStamp;
  kicker?: string;
  title: string;
  /** Retrato de quem está em cena (HTML), ao lado do título. */
  face?: string;
  body: string;
  footer: string;
  /** O pé fica preso embaixo no celular (relatório longo). */
  sticky?: boolean;
}

export function plateScreen(v: PlateView): string {
  return `<div class="screen jcplate${v.cls ? ` ${v.cls}` : ''}" data-sumi="${v.sumi}">
    ${v.team ? `<aside class="jtable-sheet jcp-side" aria-label="${M.teamTitle}">${v.team.side}</aside>` : ''}
    <section class="jcp" aria-labelledby="jcp-title">
      <header class="jcp-head">
        ${v.face ? `<span class="jcp-face">${v.face}</span>` : ''}
        <div class="jcp-titles">${v.kicker ? `<small class="jcp-kicker">${esc(v.kicker)}</small>` : ''}<h2 class="jcp-title" id="jcp-title">${esc(v.title)}</h2></div>
        <span class="jcp-stamp tone-${v.stamp.tone}" role="img" aria-label="${esc(v.stamp.label)}">${v.stamp.kanji}</span>
      </header>
      <div class="jcp-body">${v.body}</div>
      <footer class="jcp-foot${v.sticky ? ' sticky-cta' : ''}">${v.footer}</footer>
    </section>
    ${v.team ? `<div class="jcp-bar" data-runbar>${v.team.bar}</div>` : ''}
  </div>`;
}

/** As linhas de ganho, entrando uma a uma (`--i`). */
export function plateRows(rows: readonly PlateRow[]): string {
  if (!rows.length) return '';
  return `<ul class="jcp-rows" role="list">${rows
    .map(
      (r, i) =>
        `<li class="jcp-row${r.tone ? ` tone-${r.tone}` : ''}" style="--i:${i}">${icon(r.icon)}${r.strong ? `<b>${esc(r.strong)}</b>` : ''}<span>${esc(r.text)}</span></li>`,
    )
    .join('')}</ul>`;
}

/** Texto corrido da placa: um parágrafo por linha. */
export function plateText(lines: readonly string[]): string {
  return lines
    .filter(Boolean)
    .map((l, i) => `<p class="jcp-line" style="--i:${i}">${esc(l)}</p>`)
    .join('');
}
