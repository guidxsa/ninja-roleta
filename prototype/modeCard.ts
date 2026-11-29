// Card de modo (Início e entrada da Jornada): pergaminho com a arte numa moldura (.art-frame, styles/art.css) e o
// texto ao lado ou embaixo, conforme a largura do próprio card. `data-choice` e as classes são contrato com o TS.
import { icon } from './art';
import { tip } from './tooltip';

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
  /** Card travado: o motivo vai na dica, o botão fica `aria-disabled` (o `choose` ignora) e o cadeado entra no botão. */
  locked?: { title: string; reason: string };
}

export function modeCard(c: ModeCardSpec): string {
  const lock = c.locked ? ` aria-disabled="true"${tip(c.locked.title, c.locked.reason)}` : '';
  return `<button type="button" class="parchment mode-card" data-choice="${c.id}"${c.artVars ? ` style="${c.artVars}"` : ''}${lock}><span class="mode-body">
      <span class="mode-art art-frame art-ink" aria-hidden="true">${c.art}</span>
      <span class="mode-txt"><b>${c.name}</b><small>${c.desc}</small>${c.cta ? `<span class="mode-cta">${c.locked ? `${icon('lock')} ` : ''}${c.cta} ${icon('chevron')}</span>` : ''}</span>${icon('chevron')}</span>
      <span class="scroll-roll ${c.cta ? 'l' : 't'}" aria-hidden="true"></span><span class="scroll-roll ${c.cta ? 'r' : 'b'}" aria-hidden="true"></span>${c.seal ? `<span class="seal mode-seal" aria-hidden="true">${c.seal}</span>` : ''}</button>`;
}
