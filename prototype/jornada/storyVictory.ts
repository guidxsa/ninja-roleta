import { allyTechniques, grantedTechniques, heroKnown, membersSeen, nextFightTeam, type FightOutcome, type JRun } from '../../src/core/jornada/run';
import { jornadaData as data } from '../../src/data/jornada';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { fighterPortrait, icon, sceneImage, sceneVars } from '../art';
import { choose, esc, h, show } from '../dom';
import { plateRows, type PlateRow } from './campaignPlate';

const J = S.jornada;
const U = J.ui;
const V = U.storyVictory;

const CLOSINGS: Readonly<Record<string, { art: string; line: string; alt: string } | undefined>> = {
  mizuki: { art: 'mizuki', ...V.mizuki },
  haku: { art: 'ponte-vazia', ...V.haku },
};

function resultRows(before: JRun, next: JRun, outcome: FightOutcome): PlateRow[] {
  const rows: PlateRow[] = [];
  if (outcome.levelUps) rows.push({ icon: 'medal', strong: U.plate.level(next.level), text: U.plate.levelUp, tone: 'gold' });
  if (outcome.talent) rows.push({ icon: 'scroll', strong: `+${outcome.talent}`, text: U.plate.talent(outcome.talent), tone: 'gold' });

  const team = new Set([...membersSeen(before, data), ...membersSeen(next, data)]);
  for (const id of team) {
    const known = new Set(id === before.hero ? heroKnown(before, data) : allyTechniques(before, id, data));
    for (const tech of new Set(grantedTechniques(next, id, data))) {
      if (!known.has(tech)) rows.push({ icon: 'scroll', strong: J.techniques[tech] ?? tech, text: V.learned(J.names[id] ?? id), tone: 'gold' });
    }
  }

  if (outcome.supply) {
    const { id, n } = outcome.supply;
    rows.push({ icon: 'bag', text: U.gains.item(J.items[id]!.name, n), tone: 'good' });
  }
  rows.push({ icon: 'heart', text: V.recovery, tone: 'good' });
  return rows;
}

function teamFrame(before: JRun): string {
  const team = [before.hero, ...nextFightTeam(before, data)];
  const faces = team.map((id) => fighterPortrait(id, data.characters[id]!.portrait, 'sm')).join('');
  return `<aside class="jstory-win-team">
    <div class="jstory-win-faces" aria-hidden="true">${faces}</div>
    <p>${esc(team.map((id) => J.names[id] ?? id).join(' · '))}</p>
  </aside>`;
}

/** Fecho ilustrado nos marcos com quadro próprio e placa breve nas demais vitórias da História. */
export async function showStoryVictory(before: JRun, next: JRun, outcome: FightOutcome, fight: { id: string; name: string }, nextName?: string): Promise<void> {
  const closing = CLOSINGS[fight.id];
  const valley = fight.id === 'valley';
  const scene = closing && `historia/${closing.art}`;
  const image = scene && sceneImage(scene);
  const frame = closing && scene && image
    ? `<figure class="jstory-win-art" style="${sceneVars(scene)}"><img src="${esc(image)}" alt="${esc(closing.alt)}"></figure>`
    : '';
  const root = show(h(`<div class="screen jstory-win${frame ? ' jstory-win-illustrated' : ''}">
    <section class="jstory-win-plate" aria-labelledby="jstory-win-title">
      ${frame}
      <div class="jstory-win-result">
        <header class="jstory-win-head">
          <span class="jcp-stamp tone-gold" aria-hidden="true" lang="ja">${U.sceneSeals[valley ? 'witness' : 'victory']!.kanji}</span>
          <div><p class="jstory-win-fight">${esc(fight.name)}</p><h2 id="jstory-win-title">${esc(valley ? V.valleyTitle : U.victoryTitle)}</h2></div>
        </header>
        ${frame && closing ? `<p class="jstory-win-lead">${esc(closing.line)}</p>` : `<h3 class="jstory-win-register">${U.plate.register}</h3>`}
        ${plateRows(resultRows(before, next, outcome))}
        <div class="jstory-win-actions">
          <button type="button" class="btn primary big" data-choice="ok">${U.continue}${icon('chevron')}</button>
          ${nextName ? `<p class="jstory-win-next">${U.storyTrail.nextStop}<b>${esc(nextName)}</b></p>` : ''}
        </div>
      </div>
      ${frame ? '' : teamFrame(before)}
    </section>
  </div>`));
  await choose(root);
}
