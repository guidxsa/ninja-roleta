// Roleta: mapa do ciclo.
import { equipTrainingWeights, removeTrainingWeights } from '../../../src/core/player';
import { currentCategory, cycleMult } from '../../../src/core/roleta/run';
import { roletaData as rdata } from '../../../src/data/roleta/index';
import { ptBR as S } from '../../../src/data/strings/ptBR';
import { icon } from '../../art';
import { show, h, choose } from '../../dom';
import { prefersStill } from '../../layout';
import { tip } from '../../tooltip';
import { getRun, progressDots, stageTrail, pilotArena, categoryTip, pilotRunBar, pilotFoe, pilotLegend, data, villainName } from '../common';
import { ses } from '../session';

// ---------------------------------------------------------------------------
// Tela: mapa da campanha

/**
 * Mapa do ciclo. Antes do evento, o medalhão mostra a categoria e o evento pendente, sem o vilão. `eventDone`: o evento
 * já aconteceu: o medalhão continua com a arte da categoria e o botão Revelar oponente troca o fundo pelo retrato do
 * vilão, com a ficha dele ao lado; só então vem Lutar (tarefa arcade-medalhao). `revealed`: o oponente já foi revelado.
 */
export async function mapScreen(eventDone: boolean, revealed = false): Promise<'event' | 'fight' | 'abandon'> {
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
  const emblem = { genin: 'dangerGenin', chunin: 'dangerChunin', jounin: 'dangerJounin', boss: 'dangerBoss' }[cat] ?? 'swords';
  // O baú do chefe só existe no modo infinito (do 2º ciclo em diante): no 1º, o chefe não promete recompensa.
  const reward = cat !== 'boss' ? `<p>${icon('sparkle')} ${RR.relicRewardTitle}</p>` : run.cycle > 0 ? `<p>${icon('bag')} ${RR.chestTitle}</p>` : '';
  const fightBtn = `<button class="btn primary big" data-choice="fight">${icon('swords')} ${RR.go(villainName(id))}</button>`;
  const root = show(
    h(`<div class="screen arcade-stage arcade-pilot rmap${eventDone ? (revealed ? ' rmap-revealed' : ' rmap-sealed') : ''}">
      <div class="rpilot-hud">${pilotRunBar(c.player, c.mods)}</div>
      <h2>${RR.title} ${run.cycle + 1}${cycleChip}</h2>
      <p class="rmap-steps"><span class="rmap-step ${eventDone ? 'done' : 'on'}">${icon(eventDone ? 'check' : 'preFight')} ${RR.stepEvent}</span>${icon('chevron')}<span class="rmap-step${eventDone ? ' on' : ''}">${icon(emblem)} ${RR.stepFight(RR.categories[cat]!)}</span></p>
      <div class="rmap-trail" hidden>${stageTrail(run)}</div>
      <div class="rmap-scene">
        ${pilotArena(run, eventDone ? 'foe' : 'stage', eventDone, !eventDone)}
        ${eventDone ? `<div class="rmap-preview"><b>${villainName(id)}</b></div>${pilotFoe(run)}` : ''}
      </div>
      ${pilotLegend()}
      <div class="rmap-next">
        <div class="rmap-intro">
          ${eventDone
            ? `<span class="rmap-cap"${categoryTip(cat)}>${icon(emblem)}${RR.categories[cat]}</span>`
            : `<p class="rmap-before">${icon('preFight')} ${RR.beforeEvent}</p>`}
          ${reward}
        </div>
        <div class="sticky-cta">${
          !eventDone
            ? `<button class="btn primary big" data-choice="event">${icon('preFight')} ${RR.toEvent}</button>`
            : revealed
              ? fightBtn
              : `<button class="btn primary big" data-choice="reveal">${icon('intent')} ${RR.revealFoe}</button>`
        }</div>
        <div class="rmap-quit">
          ${c.player.trainingWeights === 'equipped' ? `<button class="btn" data-choice="weights">${icon('weights')} ${S.ui.weightsRemove}</button>` : ''}
          ${c.player.trainingWeights === 'stored' ? `<button class="btn" data-choice="weights">${icon('weights')} ${S.ui.weightsEquip}</button>` : ''}
          <button class="btn small jgiveup rabandon" data-choice="abandon">${icon('warning')} ${RR.abandon}</button>
        </div>
      </div>
    </div>`),
  );
  // O centro do anel faz o mesmo que o botão da faixa (Girar o evento, Revelar oponente ou Lutar), como o centro da
  // roda; o teclado segue no botão (tarefa mapa-arcade).
  const portal = root.querySelector<HTMLElement>('.rmap-scene .rpilot-portal');
  portal?.classList.add('rpilot-portal-go');
  portal?.addEventListener('click', () => root.querySelector<HTMLButtonElement>('.sticky-cta [data-choice]')?.click());
  for (;;) {
    const pick = await choose<'event' | 'fight' | 'reveal' | 'weights' | 'abandon'>(root);
    // Revelar: o fundo do medalhão passa da arte da categoria ao retrato do vilão, e a ficha dele entra ao lado.
    if (pick === 'reveal') {
      revealed = true;
      // O medalhão desliza do centro para a esquerda (FLIP): mede antes e depois da ficha entrar e anima a diferença.
      const arena = root.querySelector<HTMLElement>('.rmap-scene > .rpilot-arena');
      const before = arena?.getBoundingClientRect();
      root.classList.replace('rmap-sealed', 'rmap-revealed');
      const after = arena?.getBoundingClientRect();
      if (arena && before && after && after.width > 0 && !prefersStill()) {
        const dx = before.left + before.width / 2 - (after.left + after.width / 2);
        arena.animate([{ transform: `translateX(${dx}px) scale(${before.width / after.width})` }, { transform: 'none' }], {
          duration: 420,
          easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
        });
      }
      root.querySelector('.sticky-cta')!.innerHTML = fightBtn;
      root.querySelector<HTMLElement>('[data-choice="fight"]')?.focus({ preventScroll: true });
      continue;
    }
    // Os pesos só são equipados ou tirados fora de combate.
    if (pick === 'weights') {
      c.player =
        c.player.trainingWeights === 'stored' ? equipTrainingWeights(c.player, data) : removeTrainingWeights(c.player, data);
      return mapScreen(eventDone, revealed);
    }
    if (pick === 'abandon' && !window.confirm(RR.abandonConfirm)) continue;
    return pick;
  }
}
