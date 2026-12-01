// Roleta: mapa do ciclo.
import { equipTrainingWeights, removeTrainingWeights } from '../../../src/core/player';
import { currentCategory, cycleMult, villainFor } from '../../../src/core/roleta/run';
import { roletaData as rdata } from '../../../src/data/roleta/index';
import { roletaVillainsById as villainsById } from '../../../src/data/roleta/villains';
import { ptBR as S } from '../../../src/data/strings/ptBR';
import { icon } from '../../art';
import { show, h, choose } from '../../dom';
import { foldAttrs, foldButton } from '../../jornada/fold';
import { tip } from '../../tooltip';
import { getRun, progressDots, stageTrail, rstage, categoryTip, playerPanel, data, villainName } from '../common';
import { ses } from '../session';
import { villainCard } from './battle';

// ---------------------------------------------------------------------------
// Tela: mapa da campanha

/** Mapa do ciclo. `eventDone`: o evento pré-luta desta etapa já aconteceu (o botão vira Lutar). */
export async function mapScreen(eventDone: boolean): Promise<'event' | 'fight' | 'abandon'> {
  const c = ses.camp!;
  const run = getRun();
  const RR = S.roleta.run;
  progressDots(run.step);
  const id = run.villainId!;
  const cat = currentCategory(run, rdata);
  ses.logStep = run.step;
  const pct = Math.round((cycleMult(run, rdata) - 1) * 100);
  // O título já diz o ciclo: o chip mostra o quanto os vilões ficaram mais fortes (detalhe na dica).
  const cycleChip = run.cycle > 0 ? ` <span class="chip jcycle"${tip(RR.cycle(run.cycle + 1), RR.cycleTip(pct))}>${icon('cycle')} +${pct}%</span>` : '';
  const root = show(
    h(`<div class="screen arcade-stage rmap">${rstage(cat, 'rmap-art')}
      <h2>${RR.title} ${run.cycle + 1}${cycleChip}</h2>
      <div class="rmap-trail">${stageTrail(run)}</div>
      <div class="rmap-me">
      <div class="rmap-sheet"${foldAttrs('r-sheet')}>
        <h3 class="rmap-fold-title">${S.ui.sheet}</h3>
        ${foldButton('r-sheet')}
        ${playerPanel(c.player, c.mods)}
      </div>
      <p class="muted small center">${S.ui.carryHint}</p>
      ${c.player.trainingWeights === 'equipped' ? `<button class="btn" data-choice="weights">${icon('weights')} ${S.ui.weightsRemove}</button>` : ''}
      ${c.player.trainingWeights === 'stored' ? `<button class="btn" data-choice="weights">${icon('weights')} ${S.ui.weightsEquip}</button>` : ''}
      </div>
      <div class="rmap-next">
        <div class="rmap-scene">
          <div class="rmap-foe"><span class="rmap-cap"${categoryTip(cat)}><span class="seal">${cat === 'boss' ? '将' : '戦'}</span>${RR.categories[cat]}</span><div class="foes">${villainCard(id, villainFor(run, villainsById, rdata))}</div></div>
        </div>
        <div class="sticky-cta">${
          eventDone
            ? `<button class="btn primary big" data-choice="fight">${icon('swords')} ${RR.go(villainName(id))}</button>`
            : `<button class="btn primary big" data-choice="event">${icon('dice')} ${RR.toEvent}</button>`
        }</div>
        <div class="rmap-quit"><button class="btn small jgiveup rabandon" data-choice="abandon">${icon('warning')} ${RR.abandon}</button></div>
      </div>
    </div>`),
  );
  for (;;) {
    const pick = await choose<'event' | 'fight' | 'weights' | 'abandon'>(root);
    // Os pesos só são equipados ou tirados fora de combate.
    if (pick === 'weights') {
      c.player =
        c.player.trainingWeights === 'stored' ? equipTrainingWeights(c.player, data) : removeTrainingWeights(c.player, data);
      return mapScreen(eventDone);
    }
    if (pick === 'abandon' && !window.confirm(RR.abandonConfirm)) continue;
    return pick;
  }
}
