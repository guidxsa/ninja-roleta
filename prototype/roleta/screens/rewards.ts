// Roleta: nível, upgrade, aviso entre ciclos, relíquia da vitória e baú do chefe.
import { playerTechnique } from '../../../src/core/combat';
import { canLevelUp, upgradeTechnique, techniqueLevel } from '../../../src/core/player';
import { upgradeOptions, type Step, forfeitUpgrade, chooseUpgrade, levelUp, xpStep } from '../../../src/core/progression';
import { rollRelicReward, gainRoletaRelic, rewardXp } from '../../../src/core/roleta/run';
import { roletaData as rdata } from '../../../src/data/roleta/index';
import { type RCategory } from '../../../src/data/roleta/villains';
import { ptBR as S } from '../../../src/data/strings/ptBR';
import { icon, clanSymbol, chestArt } from '../../art';
import { mood } from '../../audio';
import { show, h, esc, choose, sleep } from '../../dom';
import { prefersStill } from '../../layout';
import { relicIcon } from '../../jornada/relicIcons';
import { relicName, relicDesc, relicTier } from '../../jornada/relics';
import { tip } from '../../tooltip';
import { playerTechTip, techIconName } from '../../tips';
import { data, techName, roman, applyStep, showEffect, effectText, levelNotes, discoverRoletaRelics, stepLog, getRun, pilotArena, pilotRunBar, animatePilotStage } from '../common';
import { ses } from '../session';

// ---------------------------------------------------------------------------
// Tela: recompensa

/**
 * Mostra uma tela por nível completado (XP de vilões, roletas e pergaminhos) e resolve os upgrades
 * à escolha pendentes (marcos, pergaminho, recompensa). O XP de um upgrade sem alvo pode subir de nível.
 */
export async function levelUps(): Promise<void> {
  while (ses.camp && (canLevelUp(ses.camp.player, data) || ses.camp.player.pendingUpgrades > 0)) {
    if (canLevelUp(ses.camp.player, data)) await levelUpScreen();
    else await upgradeScreen();
  }
}

/** Gasta um upgrade pendente: o jogador escolhe a técnica (sem alvo, vira XP). */
export async function upgradeScreen(): Promise<void> {
  const c = ses.camp!;
  const root = pilotNotice(S.ui.upgradeTitle, '昇');
  const slot = root.querySelector<HTMLElement>('#slot')!;
  const hud = root.querySelector<HTMLElement>('#hud')!;
  const results = root.querySelector<HTMLElement>('#results')!;
  const options = upgradeOptions(c.player, data);
  let step: Step;
  if (options.length === 0) {
    results.innerHTML = noticeLine('scroll', S.ui.upgradeNone);
    step = forfeitUpgrade(c.player, data);
  } else {
    const cards = options.map((id) => {
      const after = upgradeTechnique(c.player, id, data);
      const to = after.techniques.find((t) => !c.player.techniques.includes(t)) ?? id;
      const t = playerTechnique(after, to, data);
      const name = esc(techName(id));
      const next = esc(techName(to));
      const level = roman(techniqueLevel(after, to, data));
      return `<div class="rpilot-card rpilot-upgrade">
        <div class="rpilot-upgrade-detail"${playerTechTip(after, to)}>
          ${icon(techIconName(t.type, t.element ?? null))}<b>${name}</b>
          <span>${icon('chevron')}${id === to ? `${S.ui.level} ${level}` : `${next} · ${level}`}</span>
        </div>
        <button class="btn" data-choice="${id}" aria-label="${S.ui.upgradeTo(name, next, level)}">${S.ui.upgradeTitle}</button>
      </div>`;
    });
    slot.innerHTML = `<div class="rpilot-upgrades"><p>${S.ui.upgradeChoose(c.player.pendingUpgrades)}</p><div class="act-grid">${cards.join('')}</div></div>`;
    step = chooseUpgrade(c.player, await choose<string>(slot), data);
  }
  applyStep(step);
  slot.replaceChildren();
  showEffect(results, step.effect, noticeLine('advantage', esc(effectText(step.effect))));
  hud.innerHTML = pilotRunBar(c.player, c.mods);
  hud.firstElementChild?.classList.add('pulse');
  await continueNotice(root);
}

export async function levelUpScreen(): Promise<void> {
  const c = ses.camp!;
  const step = levelUp(c.player, data);
  applyStep(step);
  const root = pilotNotice(S.ui.levelUpTitle, '昇', S.ui.levelLabel(c.player.level));
  const e = step.effect;
  if (e.kind === 'levelUp') {
    const full = S.effects.levelUp(e.level, e.hp, e.chakra);
    const lines = [
      noticeLine('heart', `${S.stats.hp} ${c.player.hp}/${c.player.maxHp} <b>+${e.hp}</b>`, tip('', full)),
      noticeLine('water', `${S.stats.chakra} ${c.player.chakra}/${c.player.maxChakra} <b>+${e.chakra}</b>`, tip('', full)),
      ...levelNotes(e).map((note) => noticeLine(note.icon, esc(note.text))),
    ];
    showEffect(root.querySelector<HTMLElement>('#results')!, e, lines.join(''));
  }
  // Despertar da linhagem nos níveis 4 e 7 (kits completos do clássico, v0.80.0).
  const awakening = c.player.level === 4 || c.player.level === 7 ? S.awakening[c.player.origin.lineageId ?? 'common']?.[c.player.level] : undefined;
  if (awakening) {
    root
      .querySelector<HTMLElement>('#results')!
      .insertAdjacentHTML('beforeend', `<div class="result-card rpilot-card rpilot-awakening"><h3>${clanSymbol(c.player.origin.lineageId)} ${S.ui.awakeningTitle(c.player.level)}</h3><p>${awakening}</p></div>`);
  }
  await continueNotice(root);
}

function noticeLine(ico: string, text: string, attributes = ''): string {
  return `<p class="rpilot-notice-line"${attributes}>${icon(ico)}<span>${text}</span></p>`;
}

/**
 * Aviso do piloto (nível, melhoria, ciclo novo, relíquia): a ficha do ninja e o aviso no centro. A ficha do vilão não
 * entra: ela não tem relação com a mensagem. Sem `kanji`, não há carimbo (a relíquia já tem o medalhão).
 */
function pilotNotice(title: string, kanji: string, label = '', arena = '', extraClass = ''): HTMLElement {
  const c = ses.camp!;
  return show(h(`<div class="screen arcade-stage arcade-pilot rwheel rreward rpilot-notice${extraClass ? ` ${extraClass}` : ''}">
    <div id="hud" class="rpilot-hud">${pilotRunBar(c.player, c.mods)}</div>
    <div class="rpilot-notice-stage${arena ? ' rpilot-cycle-notice' : ''}">
      ${arena}
      <div class="rpilot-notice-core">
        ${kanji ? `<div class="stage-stamp"><span class="rpilot-stamp kanji" aria-hidden="true">${kanji}</span></div>` : ''}
        <h2>${title}</h2>
        ${label ? `<b class="rpilot-notice-label">${label}</b>` : ''}
        <div class="rstage-box"><div id="slot"></div></div>
        <div id="results" aria-live="polite"></div>
      </div>
    </div>
    <div id="cta" class="rpilot-notice-actions"></div></div>`));
}

async function continueNotice(root: HTMLElement): Promise<void> {
  const cta = root.querySelector<HTMLElement>('#cta')!;
  // A Ficha já está na barra da run: um segundo botão Ficha aqui só repetia.
  cta.innerHTML = `<div class="sticky-cta"><button class="btn primary big" data-choice="ok">${S.ui.continue}</button></div>`;
  await choose(cta);
}

export async function noticeScreen(title: string, text: string, kanji = '道'): Promise<void> {
  const root = pilotNotice(title, kanji, '', pilotArena(getRun()));
  root.querySelector('#results')!.innerHTML = noticeLine('cycle', text);
  await continueNotice(root);
}

/** Cores da roleta de raridade da relíquia. */
export const RELIC_TIER_COLORS: Record<string, string> = { common: '#5d6168', uncommon: '#4e8a68', rare: '#3f5f9e' };

/**
 * Espólio (docs/roleta/run.md#recompensa; tarefa arcade-enxuto): a vitória numa tela só. Os níveis ganhos na luta entram
 * primeiro, na mesma ordem de sempre (a escolha de melhoria, quando houver, continua numa tela própria). Depois, o baú
 * abre e mostra a relíquia da vitória (com a roleta escondida da raridade e da relíquia, pelos mesmos pesos) junto do XP
 * e do nível novo. No chefe não há relíquia: o baú do chefe vem depois. `cat` nulo = chefe.
 */
export async function spoilsScreen(cat: RCategory | null, fightXp = 0): Promise<void> {
  const c = ses.camp!;
  const RR = S.roleta.run;
  // Os níveis primeiro, como antes da relíquia (levelUps também resolve as melhorias, que são escolha do jogador).
  const levels: Extract<Step['effect'], { kind: 'levelUp' }>[] = [];
  while (canLevelUp(c.player, data)) {
    const step = levelUp(c.player, data);
    applyStep(step);
    if (step.effect.kind === 'levelUp') levels.push(step.effect);
  }
  if (c.player.pendingUpgrades > 0) await levelUps();
  if (!cat && levels.length === 0) return;
  const roll = cat ? rollRelicReward(c.player, cat, c.run.cycle, rdata, ses.rng) : null;
  const root = pilotNotice(RR.spoilsTitle, '', cat ? RR.categories[cat] : RR.categories.boss, '', 'rrelic rspoils');
  const results = root.querySelector<HTMLElement>('#results')!;
  const hud = root.querySelector<HTMLElement>('#hud')!;
  if (cat) await openChest(root.querySelector<HTMLElement>('#slot')!, roll!.relic ? relicTier(roll!.relic) : 'xp');
  const parts: string[] = [];
  // O XP da luta vem antes da relíquia; o XP que substitui a relíquia em falta é outra linha (correções da v0.98.0).
  if (fightXp > 0) parts.push(noticeLine('advantage', esc(RR.spoilsXp(fightXp))));
  if (roll?.relic) {
    const id = roll.relic;
    const tier = relicTier(id);
    c.player = gainRoletaRelic(c.player, id, rdata);
    discoverRoletaRelics([id]);
    parts.push(`<div class="rpilot-relic tier-${tier} rpilot-rise">
      <span class="rpilot-relic-medal" aria-hidden="true">${relicIcon(id)}</span>
      <small>${S.jornada.relics.tiers[tier] ?? tier}</small>
      <b>${esc(relicName(id))}</b>
      <p>${relicDesc(id, 'roleta')}</p>
    </div>`);
    stepLog()?.items.push(`${icon('sparkle')} ${relicName(id)}`);
    mood('good');
  } else if (roll) {
    const step = xpStep(c.player, rewardXp(c.player, 2, rdata), data);
    applyStep(step);
    parts.push(noticeLine('advantage', esc(effectText(step.effect))));
  }
  const last = levels[levels.length - 1];
  if (last) {
    const hp = levels.reduce((n, e) => n + e.hp, 0);
    const chakra = levels.reduce((n, e) => n + e.chakra, 0);
    const full = S.effects.levelUp(last.level, hp, chakra);
    parts.push(`<div class="rspoils-level">
      <h3>${icon('advantage')} ${RR.spoilsLevel(last.level)}</h3>
      ${noticeLine('heart', `${S.stats.hp} ${c.player.hp}/${c.player.maxHp} <b>+${hp}</b>`, tip('', full))}
      ${noticeLine('water', `${S.stats.chakra} ${c.player.chakra}/${c.player.maxChakra} <b>+${chakra}</b>`, tip('', full))}
      ${levels.flatMap((e) => levelNotes(e)).map((note) => noticeLine(note.icon, esc(note.text))).join('')}
    </div>`);
    // Despertar da linhagem nos níveis 4 e 7 (kits completos do clássico, v0.80.0).
    for (const e of levels) {
      const awakening = e.level === 4 || e.level === 7 ? S.awakening[c.player.origin.lineageId ?? 'common']?.[e.level] : undefined;
      if (awakening) parts.push(`<div class="result-card rpilot-card rpilot-awakening"><h3>${clanSymbol(c.player.origin.lineageId)} ${S.ui.awakeningTitle(e.level)}</h3><p>${awakening}</p></div>`);
    }
  }
  results.innerHTML = `<div class="rspoils-items">${parts.join('')}</div>`;
  hud.innerHTML = pilotRunBar(c.player, c.mods);
  hud.firstElementChild?.classList.add('pulse');
  void animatePilotStage(results, true);
  const cta = root.querySelector<HTMLElement>('#cta')!;
  cta.innerHTML = `<div class="sticky-cta"><button class="btn primary big" data-choice="ok">${RR.spoilsNext}</button></div>`;
  await choose(cta);
  // O XP da recompensa sem relíquia pode subir de nível: aí valem as telas de sempre.
  await levelUps();
}

/**
 * O baú da relíquia: fechado no centro, abre com um toque (fechado, abrindo, aberto) e a luz ganha a cor da raridade.
 * Só depois a relíquia aparece. No modo Instantâneo, o baú já aparece aberto, sem o toque (pedido do usuário,
 * 03/12/2026); sem a arte, não há baú. Com menos movimento, as etapas trocam num esmaecer curto.
 */
async function openChest(slot: HTMLElement, tier: string, label = S.roleta.run.relicRewardTitle): Promise<void> {
  const frames = (['fechado', 'abrindo', 'aberto'] as const).map((stage) => [stage, chestArt(stage)] as const);
  if (frames.some(([, src]) => !src)) return;
  const instant = ses.settings.instant;
  slot.innerHTML = `<div class="rpilot-chest tier-${tier}" data-stage="${instant ? 'aberto' : 'fechado'}">
      <button type="button" class="rpilot-chest-art" data-choice="open" aria-label="${label}"${instant ? ' disabled' : ''}>
        ${frames.map(([stage, src]) => `<img class="chest-frame chest-${stage}" src="${src}" alt="" decoding="async">`).join('')}
        <span class="chest-light" aria-hidden="true"></span>
      </button>
      ${instant ? '' : `<button type="button" class="btn primary big" data-choice="open">${icon('bag')} ${S.ui.continue}</button>`}
    </div>`;
  if (instant) return;
  const chest = slot.querySelector<HTMLElement>('.rpilot-chest')!;
  await choose(chest);
  chest.querySelector('.btn')?.remove();
  chest.querySelector<HTMLButtonElement>('.rpilot-chest-art')!.disabled = true;
  const beat = prefersStill() ? 120 : 360;
  chest.dataset.stage = 'abrindo';
  await sleep(beat);
  chest.dataset.stage = 'aberto';
  await sleep(beat);
}

/**
 * Baú do chefe (docs/visual/run-arcade.md#demais-paradas-do-arcade): o mesmo baú da relíquia da vitória abre com um
 * toque e três medalhões sobem em leque. Tocar um medalhão o marca e mostra o efeito na placa; só então o Pegar acende.
 * No modo Instantâneo (ou sem a arte do baú), os medalhões aparecem direto.
 */
export async function chestScreen(options: string[]): Promise<string> {
  const RR = S.roleta.run;
  discoverRoletaRelics(options);
  let pick: string | undefined;
  const root = pilotNotice(RR.chestTitle, '', RR.categories.boss, '', 'rbosschest');
  await openChest(root.querySelector<HTMLElement>('#slot')!, 'boss', RR.chestTitle);
  const results = root.querySelector<HTMLElement>('#results')!;
  results.innerHTML = `<div class="rbosschest-medals rpilot-rise" role="group" aria-label="${RR.chestPick}">${options.map((id) => {
      const tier = relicTier(id);
      return `<button type="button" class="rbosschest-medal tier-${tier}" data-opt="${id}" aria-pressed="false" aria-label="${esc(relicName(id))}">
        <span class="rpilot-relic-medal" aria-hidden="true">${relicIcon(id)}</span><b>${esc(relicName(id))}</b></button>`;
    }).join('')}</div>
    <div class="rbosschest-plate" data-detail aria-live="polite"><p class="muted">${RR.chestPick}</p></div>`;
  const cta = root.querySelector<HTMLElement>('#cta')!;
  cta.innerHTML = `<div class="sticky-cta"><button class="btn primary big" data-choice="take" disabled>${RR.chestTakeIdle}</button></div>`;
  const take = cta.querySelector<HTMLButtonElement>('[data-choice="take"]')!;
  const detail = results.querySelector<HTMLElement>('[data-detail]')!;
  results.querySelector('.rbosschest-medals')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-opt]');
    if (!b) return;
    pick = b.dataset.opt!;
    results.querySelectorAll('[data-opt]').forEach((x) => {
      x.classList.toggle('on', x === b);
      x.setAttribute('aria-pressed', String(x === b));
    });
    const tier = relicTier(pick);
    detail.innerHTML = `<div class="rpilot-relic tier-${tier}"><small>${S.jornada.relics.tiers[tier] ?? tier}</small><b>${esc(relicName(pick))}</b><p>${relicDesc(pick, 'roleta')}</p></div>`;
    take.disabled = false;
    take.textContent = RR.chestTake(relicName(pick));
  });
  void animatePilotStage(results, true);
  await choose(cta);
  mood('good');
  return pick!;
}
