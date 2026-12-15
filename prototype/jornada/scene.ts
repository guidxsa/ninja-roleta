// Cena narrativa da Jornada (docs/visual.md#cena-narrativa, v0.72.0): o quadro em que a história acontece.
// Um componente só para evento, vitória, lição, estágio concluído e relíquia: o local da parada como requadro de
// mangá, quem está em cena no canto do quadro e o texto em uma placa ou pergaminho, conforme a parada.
// Nada aqui muda regra: é só apresentação.
import { scenePortraits } from '../../src/data/portraits';
import { jornadaData as data } from '../../src/data/jornada';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { fighterPortrait, hasOwnPortrait, sceneImage } from '../art';
import { esc } from '../dom';

const J = S.jornada;

export interface SceneView {
  /** Local do quadro (`scene-<id>` em styles/scenes.css). */
  place: string;
  /** Arte opcional do arco, no formato de `arcMedia()`. A cena com pintura própria usa só o local. */
  arcArt?: string | null;
  /** Quem está em cena (id de personagem ou inimigo). Sem ele, o quadro mostra só o local. */
  face?: string | null;
  /** Retrato a usar no lugar do da ficha (a skin do protagonista). */
  faceSpec?: string;
  /** Nome de quem está em cena (padrão: o nome da ficha). */
  faceName?: string;
  /** O retrato da ficha é a representação de quem está em cena, mesmo genérico (o herói do Caminho Ninja). */
  ownFace?: boolean;
  title: string;
  /** Selo no canto do pergaminho (kanji do recorte) e o que ele quer dizer, para leitor de tela. */
  seal?: { kanji: string; label: string; gold?: boolean };
  /** Miolo do pergaminho, já em HTML. */
  body: string;
  /** O que vem abaixo do pergaminho (opções, botão de continuar), já em HTML. */
  footer: string;
  /** Mantém as ações à mão nas composições de celular e tablet. */
  stickyFooter?: boolean;
  /** Cena da História como página de mangá: a arte, quem está em cena, a narração e as respostas, cada um no seu quadro. */
  storyFrame?: boolean;
  /** Progresso dos quadros de abertura, junto ao título. */
  panelLabel?: string;
  /** Faixa acima do quadro ("O que mudou"), já em HTML. */
  above?: string;
  chapter?: string;
  chapterSeal?: string;
  /** Classes a mais na tela (as que o TS e o CSS já usam: `jevent`, `jrtreasure`). */
  cls?: string;
}

/**
 * Retrato de quem está em cena, ou '' quando não há representação própria. A cena nunca usa o rosto de outro
 * personagem nem o ninja genérico no lugar de alguém: sem recurso visual, fica só o nome na tira de papel
 * (docs/visual.md#quem-aparece-na-cena). Uma imagem em img/jornada/<id> resolve o caso sem mudar código.
 */
export function scenePortrait(id: string, spec?: string): string {
  const own = spec ?? (data.characters[id] ?? data.enemies[id])?.portrait ?? scenePortraits[id];
  return hasOwnPortrait(id, own) ? fighterPortrait(id, own ?? 'ninja:common', 'lg') : '';
}

/** Cada versão de cena acompanha o arquivo que o quadro realmente escolheu para o personagem. */
function scenePortraitResolution(portrait: string): string {
  return portrait.replace(/<img src="img\/((?:ninja|viloes|jornada)\/[^"/]+)\.(?:webp|png|jpe?g|svg)"/, (source, key: string) => {
    const mobile = sceneImage(`retratos/${key}-512`);
    const desktop = sceneImage(`retratos/${key}-1024`);
    if (!mobile || !desktop) return source;
    return `${source} srcset="${mobile} 512w, ${desktop} 1024w" sizes="(min-width: 900px) and (min-height: 560px) 560px, 168px"`;
  });
}

/** A tela da cena: quadro do local com quem está em cena, pergaminho e o rodapé de ações. */
export function sceneScreen(v: SceneView): string {
  const name = v.face ? (v.faceName ?? J.names[v.face] ?? '') : '';
  const basePortrait = v.face ? (v.ownFace ? fighterPortrait(v.face, v.faceSpec ?? 'ninja:common', 'lg') : scenePortrait(v.face, v.faceSpec)) : '';
  const portrait = v.storyFrame ? scenePortraitResolution(basePortrait) : basePortrait;
  const cast = portrait || name ? `<span class="jc-cast${portrait ? '' : ' no-face'}">${portrait}${name ? `<b class="jc-name">${esc(name)}</b>` : ''}</span>` : '';
  const seal = v.seal ? `<span class="seal jc-seal${v.seal.gold ? ' gold' : ''}" role="img" aria-label="${esc(v.seal.label)}">${v.seal.kanji}</span>` : '';
  const chapterSeal = v.chapterSeal ? `<span class="seal jtitle-seal" aria-hidden="true">${esc(v.chapterSeal)}</span>` : '';
  const chapter = v.chapter ? `<div class="chapter-banner">${chapterSeal}<b class="jtitle-name">${esc(v.chapter)}</b></div>` : '';
  const arc = v.arcArt || v.storyFrame
    ? `<span class="jc-arc-art art-frame${v.storyFrame ? ' jmanga-art' : ''}" aria-hidden="true">${v.arcArt ?? ''}</span>`
    : '';
  const count = v.panelLabel ? `<p class="jc-count muted small">${esc(v.panelLabel)}</p>` : '';
  return `<div class="screen jcene${v.storyFrame ? ' jstory-scene jmanga-scene' : ''}${v.cls ? ` ${v.cls}` : ''}">${chapter}${v.above ?? ''}
    <div class="jc-frame">
      <figure class="jc-panel jscene scene-${v.place}${portrait ? '' : ' empty'}" aria-hidden="${cast ? 'false' : 'true'}">${arc}${cast}</figure>
      <div class="jc-side">
        <section class="${v.storyFrame ? '' : 'parchment '}jc-paper">${seal}<h2 class="jc-title">${esc(v.title)}</h2>${count}${v.body}</section>
        <div class="jc-foot${v.stickyFooter ? ' sticky-cta' : ''}">${v.footer}</div>
      </div>
    </div></div>`;
}

/** Linhas que entram uma a uma (ganhos da vitória, a lição): cada linha é um parágrafo do pergaminho. */
export function sceneLines(lines: readonly string[], lead = 0): string {
  return lines
    .filter(Boolean)
    .map((l, i) => `<p class="jc-line${i < lead ? ' lead' : ''}" style="--i:${i}">${esc(l)}</p>`)
    .join('');
}
