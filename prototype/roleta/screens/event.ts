// Roleta: evento pré-luta (e os subfluxos de jokenpô e invocação).
import { rollWeighted, type Step, applyTrainingFocus, rollTraining, applyTraining, rollAkatsuki, applyAkatsuki, rollGuru, applyGuru, rollPremiumChoices, applyPremium, applyClanLesson, HANDS, type Hand, playJokenpo, applySummonEncounter, rollSummonAnimal } from '../../../src/core/progression';
import { applyOldLadyRoleta, applyRamenRoleta, contractFor, gainRoletaRelic } from '../../../src/core/roleta/run';
import { addEffect, addPreEvent, addJokenpo } from '../../../src/core/runStats';
import { type Element } from '../../../src/core/types';
import { roletaData as rdata } from '../../../src/data/roleta/index';
import { ptBR as S } from '../../../src/data/strings/ptBR';
import { icon } from '../../art';
import { show, h, sleep, choose } from '../../dom';
import { prefersStill } from '../../layout';
import { ELEMENT_ICON } from '../../tips';
import { type WheelSlice } from '../../wheel';
import { armAutoSpin, pilotRunBar, animatePilotStage, revealPilotWinner, clearPilotWheel, pilotWinner, spinRoll, data, stepLog, bigWheel, rollSlices, itemFlow, applyStep, checkAchievements, showEffect, effectText, SUMMON_ICONS } from '../common';
import { ses } from '../session';
import { levelUps } from './rewards';

// ---------------------------------------------------------------------------
// Tela: evento pré-vilão

const EVENT_ICON = {
  summon: 'toad', oldLady: 'scroll', ramen: 'steam', akatsuki: 'akatsuki',
  training: 'taijutsu', jokenpo: 'scissors', foundItem: 'item', guru: 'shinobi', clanLesson: 'sealOutline',
};
const AKATSUKI_ICON = { hunted: 'warning', unnoticed: 'mist', insight: 'intent', meddled: 'swords' };
const TRAINING_ICON: Record<string, string> = {
  taijutsu: 'taijutsu', ninjutsu: 'ninjutsu', genjutsu: 'genjutsu', physical: 'barrier', mental: 'mind', speed: 'dodge',
};
const PREMIUM_ICON = { rasengan: 'ninjutsu', medical: 'medical', focus: 'focus', substitution: 'substitution', shadowClones: 'clones', glimmer: 'sparkle' };

/** Evento pré-luta: o toque do mapa já gira a roda; no fim, Continuar volta ao medalhão com o vilão (arcade-medalhao). */
export async function eventScreen(): Promise<'fight'> {
  const c = ses.camp!;
  const root = show(
    h(`<div class="screen arcade-stage arcade-pilot rwheel revent">
      <div class="rpilot-motif" aria-hidden="true">${icon('preFight')}</div>
      <div id="hud" class="rpilot-hud"></div>
      <h2>${S.roulettes.event}</h2>
      <div class="rstage-box"><div id="slot"></div></div><div class="rside"><div id="detail" aria-live="polite"></div><div id="cta"></div></div>
    </div>`),
  );
  const slot = root.querySelector<HTMLElement>('#slot')!;
  const detail = root.querySelector<HTMLElement>('#detail')!;
  const hud = root.querySelector<HTMLElement>('#hud')!;
  const refreshHud = (pulse = false) => {
    hud.innerHTML = pilotRunBar(c.player, c.mods);
    if (pulse) hud.firstElementChild?.classList.add('pulse');
  };
  refreshHud();

  const winners: WheelSlice[] = [];
  const remember = (slice: WheelSlice) => { winners.push(slice); };
  armAutoSpin();
  const roll = await spinRoll(slot, S.roulettes.event, () => rollWeighted(data.preFightEvents, ses.rng),
    (id) => S.events[id]!.name, (id) => EVENT_ICON[id], remember, (id) => S.events[id]?.desc);
  const ev = S.events[roll.value]!;
  const slog = stepLog();
  if (slog) slog.event = ev.name;
  // Tudo o que entrar no registro daqui até o fim do evento é do evento, não da recompensa da luta (tarefa mapa-arcade).
  const before = slog?.items.length ?? 0;
  // O letreiro diz "Evento pré-luta" enquanto a roda gira e passa a dizer qual evento saiu.
  root.querySelector('h2')!.textContent = ev.name;
  await revealPilotWinner(slot, winners[0]!, ev.desc);

  let step: Step;
  switch (roll.value) {
    case 'oldLady':
      step = applyOldLadyRoleta(c.player, ses.rng, rdata);
      break;
    case 'ramen':
      step = applyRamenRoleta(c.player, ses.rng, rdata);
      break;
    case 'training': {
      // XP garantido e o destaque de status (o foco elemental saiu no Roleta enxuto).
      const focus: Element[] = [];
      let pick = 'highlight';
      if (focus.length > 0) {
        const box = h(`<div class="wheel-box"><h3>${S.ui.trainingChoice}</h3><div class="act-grid">
          <button class="btn" data-choice="highlight">${S.ui.trainingHighlight}</button>
          ${focus.map((el) => `<button class="btn" data-choice="${el}">${icon(ELEMENT_ICON[el])} ${S.ui.trainingFocus(S.elements[el])}</button>`).join('')}
        </div></div>`);
        await clearPilotWheel(slot);
        slot.replaceChildren(box);
        void animatePilotStage(box, true);
        pick = await choose<string>(box);
      }
      if (pick !== 'highlight') {
        step = applyTrainingFocus(c.player, pick as Element, data);
        break;
      }
      // A roleta escolhe o status em destaque (pesos = os próprios status).
      const out = rollTraining(c.player, ses.rng, data);
      remember(await bigWheel(slot, S.roulettes.training,
        rollSlices(out, (id) => S.trainingStats[id] ?? id, undefined, (id) => TRAINING_ICON[id] ?? 'taijutsu', (id) => (S.tips.stats as Record<string, string>)[id]), out.index));
      step = applyTraining(c.player, out.value, data);
      break;
    }
    case 'jokenpo':
      await clearPilotWheel(slot);
      step = await jokenpoFlow(slot);
      break;
    case 'foundItem':
      step = await itemFlow(slot, remember);
      break;
    case 'summon':
      step = await summonFlow(slot, remember);
      break;
    case 'akatsuki': {
      const out = rollAkatsuki(c.player, ses.rng, data);
      remember(await bigWheel(slot, S.roulettes.akatsuki,
        rollSlices(out, (id) => S.akatsuki[id]!, undefined, (id) => AKATSUKI_ICON[id], (id) => (id === 'insight' ? S.effects.akatsukiInsight : id === 'unnoticed' ? S.effects.akatsukiUnnoticed : undefined)), out.index));
      step = applyAkatsuki(c.player, out.value, data);
      break;
    }
    case 'guru': {
      const out = rollGuru(c.player, ses.rng, data);
      remember(await bigWheel(slot, S.roulettes.guru,
        rollSlices(out, (id) => S.guru[id]!, undefined, (id) => id === 'premium' ? 'medal' : 'warning', (id) => (id === 'charlatan' ? S.effects.guruCharlatan : undefined)), out.index));
      if (out.value === 'charlatan') {
        step = applyGuru(c.player, out.value, null, data);
        break;
      }
      // Premium: o guru gira a roleta do perfil algumas vezes (sem repetir) e o jogador escolhe 1.
      const choices = rollPremiumChoices(c.player, ses.rng, data);
      const offers: WheelSlice[] = [];
      for (let i = 0; i < choices.length; i++) {
        const r = choices[i]!;
        offers.push(await bigWheel(slot, `${S.roulettes.premium} · ${S.ui.spinOf(i + 1, choices.length)}`,
          rollSlices(r, (id) => S.premiums[id] ?? id, undefined, (id) => PREMIUM_ICON[id]), r.index));
      }
      let premium = choices[0]!.value;
      if (choices.length > 1) {
        await clearPilotWheel(slot);
        const box = h(`<div class="wheel-box rpilot-card rpilot-choice"><h3>${S.ui.choosePremium}</h3><div class="act-grid">${offers
          .map((slice, i) => `<button class="btn" data-choice="${i}">${pilotWinner(slice)}</button>`)
          .join('')}</div></div>`);
        slot.replaceChildren(box);
        void animatePilotStage(box, true);
        premium = choices[Number(await choose(box))]!.value;
      }
      remember(offers[choices.findIndex((choice) => choice.value === premium)]!);
      step = applyPremium(c.player, premium, data);
      break;
    }
    case 'clanLesson':
      step = applyClanLesson(c.player, data);
      break;
  }
  applyStep(step);
  c.stats = addEffect(addPreEvent(c.stats, roll.value), step.effect);
  if ('result' in step) c.stats = addJokenpo(c.stats, (step as { result: 'win' | 'draw' | 'loss' }).result);
  checkAchievements('inProgress', null);
  await clearPilotWheel(slot);
  const duel = slot.querySelector('.duel');
  const duelResult = duel?.nextElementSibling;
  const result = h(`<div class="result-card rpilot-card rpilot-outcome"><div class="rpilot-winners">${winners.map(pilotWinner).join('')}</div></div>`);
  if (step.effect.kind === 'villainFirst') result.dataset.side = 'foe';
  else if (step.effect.kind !== 'none' && step.effect.kind !== 'akatsukiUnnoticed') result.dataset.side = 'ninja';
  detail.replaceChildren(result);
  if (duel && duelResult) result.append(duel, duelResult);
  slot.replaceChildren();
  showEffect(result, step.effect);
  refreshHud(true);
  const cta = root.querySelector<HTMLElement>('#cta')!;
  // O vilão só aparece depois do evento, no medalhão do mapa (tarefa arcade-medalhao).
  cta.innerHTML = `<div class="sticky-cta"><button class="btn primary big" data-choice="go">${S.ui.continue}</button></div>`;
  void animatePilotStage(detail.parentElement!, true);
  await choose<'go'>(cta);
  await levelUps();
  // O que o evento deu (o efeito e os níveis do XP dele) sai dos itens da etapa e fica só no evento: a estação e o
  // relatório mostram como recompensa só o que veio depois da luta (tarefa mapa-arcade).
  if (slog) slog.eventResult = slog.items.splice(before).join(' · ') || effectText(step.effect);
  return 'fight';
}

export async function jokenpoFlow(slot: HTMLElement): Promise<Step> {
  const c = ses.camp!;
  // O letreiro já traz o nome do evento: o palco diz só o que fazer.
  const box = h(`<div class="wheel-box"><h3>${S.ui.chooseHand}</h3>
    <div class="hands">${HANDS.map((hand) => `<button class="btn hand" data-choice="${hand}">${icon(hand)}<small>${S.hands[hand]}</small></button>`).join('')}</div>
    <div class="duel"></div></div>`);
  if (slot.closest('.arcade-pilot')) {
    const stage = h('<div class="rpilot-duel rpilot-card rpilot-choice"></div>');
    stage.append(box);
    slot.replaceChildren(stage);
    void animatePilotStage(stage, true);
  } else {
    slot.replaceChildren(box);
  }
  const duel = box.querySelector<HTMLElement>('.duel')!;
  const still = prefersStill();
  const show = (mine: Hand, theirs: Hand) =>
    (duel.innerHTML = `<div><small>${S.ui.you}</small><b>${icon(mine)}</b></div><span>vs</span><div><small>${S.ui.companion}</small><b>${icon(theirs)}</b></div>`);
  // Empate joga de novo (como o minijogo da Campanha): só a rodada decidida volta como resultado.
  for (;;) {
    const choice = await choose<Hand>(box);
    box.querySelectorAll('button').forEach((b) => (b.disabled = true));
    box.querySelector(`[data-choice="${choice}"]`)!.classList.add('picked');
    box.querySelector('.jokenpo-again')?.remove();
    const result = playJokenpo(c.player, choice, ses.rng, data);
    // Suspense: o companheiro "embaralha" as mãos antes de revelar.
    const shuffles = ses.settings.instant || still ? 0 : 9;
    for (let i = 0; i < shuffles; i++) {
      show(choice, HANDS[i % 3]!);
      await sleep(90 + i * 15);
    }
    show(choice, result.roll.value);
    if (result.result === 'draw') {
      duel.insertAdjacentHTML('afterend', `<p class="center result-draw jokenpo-again" role="status"><b>${S.ui.jokenpoDraw}</b></p>`);
      box.querySelectorAll('button').forEach((b) => {
        b.disabled = false;
        b.classList.remove('picked');
      });
      continue;
    }
    const text = result.result === 'win' ? S.ui.jokenpoWin : S.ui.jokenpoLoss;
    duel.insertAdjacentHTML('afterend', `<p class="center result-${result.result}"><b>${text}</b></p>`);
    if (still) await animatePilotStage(duel, true);
    return result;
  }
}

/** Encontro com invocações: aprende a invocar (roleta do animal) ou a invocação atual sobe de nível. */
export async function summonFlow(slot: HTMLElement, onWinner?: (slice: WheelSlice) => void): Promise<Step> {
  const c = ses.camp!;
  if (c.player.summon) return applySummonEncounter(c.player, c.player.summon.animal);
  const animal = rollSummonAnimal(ses.rng, data);
  const winner = await bigWheel(slot, S.roulettes.summonAnimal,
    rollSlices(animal, (id) => S.summons[id]!.name, undefined, (id) => SUMMON_ICONS[id], (id) => S.summons[id]?.desc)
      .map((slice, i) => ({ ...slice, detail: S.summons[animal.slices[i]!.value]?.desc })), animal.index);
  onWinner?.(winner);
  // Roleta enxuto: a invocação é uma relíquia (o contrato do animal).
  const step = applySummonEncounter(c.player, animal.value);
  const contract = contractFor(animal.value, rdata);
  return contract ? { ...step, player: gainRoletaRelic(step.player, contract, rdata) } : step;
}
