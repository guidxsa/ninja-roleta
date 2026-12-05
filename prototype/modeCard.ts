// Card de modo (Início e entrada da Jornada): pergaminho com a arte numa moldura (.art-frame, styles/art.css) e o
// texto ao lado ou embaixo, conforme a largura do próprio card. `data-choice` e as classes são contrato com o TS.
import { icon, modeStamp, type ModeForm } from './art';
import { tip } from './tooltip';
import { ptBR as S } from '../src/data/strings/ptBR';

export function modeCoverBackground(mode: 'arcade' | 'campaign' | 'locked', expert = false): string {
  return `<span class="mode-cover-background" data-cover-mode="${mode}"${expert ? ' data-expert' : ''}></span>`;
}

export interface ModeCardSpec {
  id: string;
  /** HTML da arte (sceneMedia, leque de arcos, emblema ou retrato). */
  art: string;
  /** Variáveis de forma da arte (`sceneVars`), para o card calcular a coluna dela. */
  artVars?: string;
  seal?: string;
  name: string;
  desc: string;
  cta?: string;
  /** Capa de arte inteira, com uma informação opcional acima do nome (sem leque de retratos desde a tarefa cards-sem-leque). */
  cover?: { portraits?: string; note?: string; history?: { id: string; label: string; tag?: string } };
  /**
   * Card travado: o motivo vai na dica, o botão fica `aria-disabled` (o `choose` ignora). Num card de capa, o card do
   * caminho dá lugar ao card Bloqueado (`lockedCard`); nos outros, o cadeado entra no botão.
   */
  locked?: { title: string; reason: string };
  /** Forma do modo do card: o carimbo do título (só nos cards de capa). */
  form?: ModeForm;
}

export function modeCard(c: ModeCardSpec): string {
  const lock = c.locked ? ` aria-disabled="true"${tip(c.locked.title, c.locked.reason)}` : '';
  if (c.cover && c.locked) return lockedCard(c, c.locked);
  if (c.cover?.history && c.cover.note) return splitCoverCard(c, c.cover.history);
  if (c.cover) {
    // Card de capa: etiqueta, números e ação à vista; a frase vai na dica e no leitor de tela.
    return `<button type="button" class="parchment mode-card mode-card--cover" data-choice="${c.id}"${tip(c.name, c.desc)}>
      <span class="mode-body">
        <span class="mode-cover-face">
          <span class="mode-art art-frame mode-cover-art" aria-hidden="true">${c.art}</span>
          <span class="mode-txt">
            ${c.cover.note ? `<span class="mode-cover-note">${c.cover.note}</span>` : ''}
            <b class="mode-cover-caption">${c.form ? modeStamp(c.form) : ''}<span class="mode-cover-name">${c.name}</span></b>
            ${c.cover.portraits ? `<span class="mode-cover-portraits" aria-hidden="true">${c.cover.portraits}</span>` : ''}
            <small class="mode-cover-desc sr-only">${c.desc}</small>
            <span class="mode-cover-action">${c.cta ?? ''} ${icon('chevron')}</span>
          </span>
        </span>
      </span>
      <span class="scroll-roll l" aria-hidden="true"></span><span class="scroll-roll r" aria-hidden="true"></span>
    </button>`;
  }
  return `<button type="button" class="parchment mode-card" data-choice="${c.id}"${c.artVars ? ` style="${c.artVars}"` : ''}${lock}><span class="mode-body">
      <span class="mode-art art-frame art-ink" aria-hidden="true">${c.art}</span>
      <span class="mode-txt"><b>${c.name}</b><small>${c.desc}</small>${c.cta ? `<span class="mode-cta">${c.locked ? `${icon('lock')} ` : ''}${c.cta} ${icon('chevron')}</span>` : ''}</span>${icon('chevron')}</span>
      <span class="scroll-roll ${c.cta ? 'l' : 't'}" aria-hidden="true"></span><span class="scroll-roll ${c.cta ? 'r' : 'b'}" aria-hidden="true"></span>${c.seal ? `<span class="seal mode-seal" aria-hidden="true">${c.seal}</span>` : ''}</button>`;
}

/**
 * Card de capa com o desempenho como atalho (tarefa telas-modo): botão dentro de botão não vale, então o card vira um
 * bloco com dois botões irmãos. `.mode-cover-hit` (o `data-choice`) cobre o card inteiro; o desempenho
 * (`.mode-cover-history`, `data-history`) fica por cima dele e abre o histórico do caminho. `tag` é a palavra que diz
 * que o chip é um atalho ("Histórico", tarefa menus-retomada).
 */
function splitCoverCard(c: ModeCardSpec, history: { id: string; label: string; tag?: string }): string {
  const cover = c.cover!;
  return `<div class="parchment mode-card mode-card--cover mode-card--split" data-cover="${c.id}">
      <span class="mode-body">
        <span class="mode-cover-face">
          <span class="mode-art art-frame mode-cover-art" aria-hidden="true">${c.art}</span>
          <span class="mode-txt">
            <button type="button" class="mode-cover-note mode-cover-history" data-history="${history.id}" aria-label="${history.label}: ${cover.note}">${icon('clock')} ${history.tag ? `<span class="mode-cover-history-tag">${history.tag}</span> · ` : ''}${cover.note}</button>
            <b class="mode-cover-caption">${c.form ? modeStamp(c.form) : ''}<span class="mode-cover-name">${c.name}</span></b>
            ${cover.portraits ? `<span class="mode-cover-portraits" aria-hidden="true">${cover.portraits}</span>` : ''}
            <small class="mode-cover-desc sr-only">${c.desc}</small>
            <span class="mode-cover-action" aria-hidden="true">${c.cta ?? ''} ${icon('chevron')}</span>
          </span>
        </span>
      </span>
      <button type="button" class="mode-cover-hit" data-choice="${c.id}" aria-label="${c.cta ?? c.name}: ${c.name}"${tip(c.name, c.desc)}></button>
      <span class="scroll-roll l" aria-hidden="true"></span><span class="scroll-roll r" aria-hidden="true"></span>
    </div>`;
}

/**
 * Card Bloqueado (tarefa card-bloqueado): no lugar do card do caminho fechado, um card próprio com fundo de bloqueio, o
 * cadeado grande, o título "Bloqueado" e, menor, o nome do caminho. O motivo vai na dica e no leitor de tela; o
 * `data-choice` e o `aria-disabled` ficam, e o `choose` segue ignorando o clique.
 */
function lockedCard(c: ModeCardSpec, locked: { title: string; reason: string }): string {
  return `<button type="button" class="parchment mode-card mode-card--cover mode-card--locked" data-choice="${c.id}" aria-disabled="true"${tip(locked.title, locked.reason)}>
      <span class="mode-body">
        <span class="mode-cover-face">
          <span class="mode-art art-frame mode-cover-art" aria-hidden="true">${modeCoverBackground('locked')}</span>
          <span class="mode-txt">
            <span class="mode-locked-emblem" aria-hidden="true">${icon('lock')}</span>
            <b class="mode-cover-caption"><span class="mode-cover-name">${S.ui.lockedCard}</span></b>
            <span class="mode-locked-path">${c.name}</span>
            <small class="mode-cover-desc sr-only">${locked.reason}</small>
          </span>
        </span>
      </span>
      <span class="scroll-roll l" aria-hidden="true"></span><span class="scroll-roll r" aria-hidden="true"></span>
    </button>`;
}
