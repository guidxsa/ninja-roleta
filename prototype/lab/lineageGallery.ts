import { ptBR as S } from '../../src/data/strings/ptBR';
import { clanSymbol } from '../art';
import { h, show } from '../dom';
import { CLAN_SHAPES } from '../lineageEmblems';

export function lineageGallery(): void {
  const figures = Object.keys(CLAN_SHAPES).map((id) => {
    const name = id === 'jinchuuriki' ? S.origin.jinchuuriki : S.lineages[id] ?? id;
    const pair = clanSymbol(id, 'uilab-emblem-large') + clanSymbol(id, 'uilab-emblem-small');
    return `<figure>
      <div class="uilab-emblem-swatches">
        <div>${pair}</div>
        <div class="clan-on-paper">${pair}</div>
      </div>
      <figcaption>${name}</figcaption>
    </figure>`;
  });
  show(h(`<div class="screen uilab-emblems">
    <h1>Símbolos das origens</h1>
    <p>48 px e 18 px sobre grafite e pergaminho.</p>
    <div class="uilab-emblem-grid">${figures.join('')}</div>
  </div>`));
}
