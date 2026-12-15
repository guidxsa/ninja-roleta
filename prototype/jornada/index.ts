// Modo Jornada no protótipo (docs/jornada/): início, trilha da História, paradas, talentos, moveset e
// relíquias. As regras ficam em src/core/jornada; aqui só a interface. A run salva a cada parada.
import { allyResults } from '../../src/core/jornada/battle';
import type { JBattle } from '../../src/core/jornada/types';
import { eventOptions, type EventDef, type EventEffect } from '../../src/core/jornada/events';
import type { Difficulty } from '../../src/core/difficulty';
import {
  afterWinRecovery,
  battleSetup,
  buy,
  canBuy,
  canContinueCycle,
  chooseBossRelic,
  continueCycle,
  cycleEnemyMult,
  chooseNode,
  choosingNode,
  currentStage,
  currentEvent,
  membersSeen,
  currentStop,
  elementOf,
  finishFight,
  gainRelic,
  leaveStop,
  memberSheet,
  memberState,
  newGenericRun,
  newRandomGenericRun,
  openGenericClasses,
  drewRandomly,
  newRun,
  nextFightTeam,
  openTreasure,
  takeStorySupplies,
  resolveEvent,
  rest,
  restHeal,
  openShop,
  shopInflation,
  shopOffer,
  stageCount,
  stageId,
  stageScene,
  journeyProgress,
  stopRng,
  stopScene,
  storyStages,
  syncUnlocks,
  talentTreeComplete,
  type ElementChoice,
  type JRun,
  type Purchase,
  refreshPrice,
  canRefreshShelf,
  refreshShelf,
  cleansePrice,
  buyCleanse,
  isCursed,
  heroKnown,
  type FightOutcome,
} from '../../src/core/jornada/run';
import type { Element } from '../../src/core/types';
import { ELEMENT_COLORS } from '../tips';
import { chapterAt, isFight, type StopDef } from '../../src/core/jornada/trail';
import { jornadaData as data } from '../../src/data/jornada';
import { newJornadaAchievements } from '../../src/data/jornada/achievements';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { loadJornada, saveJornada } from '../../src/state/jornadaSave';
import { loadJornadaRuns, storyArcsCleared, type JornadaRunRecord } from '../../src/state/jornadaRuns';
import { arcMedia, fighterPortrait, icon, sceneFx, sceneMedia, sceneVars, storyArt } from '../art';
import { createStoryCover, enableStoryArcPreview, type StoryCoverFace } from './storyCover';
import { showStoryVictory } from './storyVictory';
import { choose, confirmDialog, esc, h, openDialog, show, sleep } from '../dom';
import { tip } from '../tooltip';
import { achievementIcon } from '../achievementIcons';
import { forgetLiveBattle, heroLabel, jornadaBattle, memberLabel, techName } from './battle';
import { movesetScreen } from './moveset';
import type { JornadaHost } from './host';
import { playMinigame } from './minigames';
import { minigameBonus } from '../../src/core/jornada/minigames';
import { markRelicsSeen, relicBar, relicCard, relicName, relicSlot, relicsModal, relicTier } from './relics';
import { inkWipe, stampChoice } from './motion';
import { sceneLines, scenePortrait, sceneScreen } from './scene';
import { relicIcon } from './relicIcons';
import { talentTreeScreen } from './talentTree';
import { foldAttrs, foldButton, installFolds } from './fold';
import { relicChest } from './relicChest';
import { plateRows, plateScreen, plateText, type PlateRow, type PlateStamp, type Sumi } from './campaignPlate';
import { campaignSidebar, runBar as runBarHtml, centerHero, nodeKindName, shopRecommendations, STOP_ICONS, tableView } from './mapTable';
import { openJornadaSheet as openTeamSheet, storyNinjaHtml } from './teamSheet';
import { prefersStill } from '../layout';
import { modeCard, modeCoverBackground } from '../modeCard';
import { mountCarousel } from '../carousel.cjs';

const J = S.jornada;
const U = J.ui;
const G = J.genericStart;
const M = J.map;



/** Nome da parada: o da trilha da História, ou (Caminho Ninja) os inimigos da luta / o tipo da parada. */
export const stopName = (s: StopDef) =>
  J.stops[s.id] ?? (isFight(s) ? [...new Set(s.enemies.map((e) => J.names[e] ?? e))].join(' e ') : J.stopKinds[s.kind] ?? s.id);
const stageName = (run: JRun) => J.stages[stageId(run, data)] ?? '';
const portraitSpec = (id: string, run?: JRun) =>
  run?.skin && id === run.hero ? `ninja:${run.skin}` : (data.characters[id]?.portrait ?? 'ninja:common');
/** Nome de quem protagoniza, com o nome do jogador no Caminho Ninja. Já escapado: vai direto para o HTML. */
export const heroName = (host: JornadaHost, run: JRun) => esc(run.mode === 'generic' ? heroLabel(run.hero, host.playerName()) : (J.names[run.hero] ?? run.hero));
/** Nome com o elemento (Caminho Ninja): "Daichi (Fogo)". A natureza silenciosa fica só na Ficha. Já escapado. */
function memberName(host: JornadaHost, run: JRun, id: string): string {
  const el = run.mode === 'generic' && !data.characters[id]?.noElement ? elementOf(run, id, data) : null;
  const name = esc(memberLabel(run, id, host.playerName()));
  return el ? J.genericStart.elementOf(name, S.elements[el]) : name;
}
/**
 * Classe da run salva com o detalhe da build, no card de continuar da Campanha: o elemento (Comum e Uchiha, com o
 * segundo elemento do Uchiha), "Prodígio" para o Comum sem elemento, nada para quem não tem natureza (Hyuuga).
 * `element` é o do ícone. O rótulo não vem escapado.
 */
export function runClassLabel(run: JRun): { label: string; element: Element | null } {
  const def = data.generic.classes.find((c) => c.id === run.classId);
  const cls = G.classes[run.classId]?.name ?? run.classId;
  if (def?.noElementHero && run.hero === def.noElementHero) return { label: G.runClass(cls, G.runClassProdigy), element: null };
  const element = data.characters[run.hero]?.noElement ? null : elementOf(run, run.hero, data);
  if (!element) return { label: G.runClass(cls), element: null };
  const name = run.secondElement ? G.runClassElements(S.elements[element], S.elements[run.secondElement]) : S.elements[element];
  return { label: G.runClass(cls, name), element };
}
// ---------------------------------------------------------------------------
// Entrada

/** Run em andamento, para a Ficha do cabeçalho e do HUD. */
let live: JRun | null = null;
const keep = (run: JRun): JRun => (live = run);

export type JornadaEntry = 'story' | 'path';
export const entryForRun = (run: JRun): JornadaEntry => run.mode === 'canon' ? 'story' : 'path';
/** O modo da run de cada tela. */
export const modeForEntry = (entry: JornadaEntry): JRun['mode'] => (entry === 'story' ? 'canon' : 'generic');
export type JornadaResume = boolean | Difficulty;

export async function runJornada(host: JornadaHost, opts: { entry: JornadaEntry; resume?: JornadaResume }): Promise<void> {
  // Layout próprio (mais largo no PC).
  document.body.classList.add('mode-jornada');
  forgetLiveBattle();
  try {
    const mode = modeForEntry(opts.entry);
    const difficulty = typeof opts.resume === 'string' ? opts.resume : undefined;
    const saved = mode === 'canon' || opts.resume ? loadJornada(host.storage, mode, difficulty) : null;
    const run = opts.resume && saved ? saved : mode === 'canon' ? await campaignScreen(host, saved) : await pathSetupScreen(host);
    if (run) {
      host.played?.(entryForRun(run));
      await jornadaLoop(host, run);
    }
  } finally {
    document.body.classList.remove('mode-jornada');
    host.setSheet(null);
    live = null;
  }
}

/**
 * O que a última escolha de evento deu, guardado até a tela seguinte (faixa "O que mudou", v0.70.0). A opção não conta
 * a consequência: o resultado aparece depois, sem tela nem toque a mais.
 */
let pendingGains: { icon: string; text: string }[] = [];
/** Faixa "O que mudou" de uma tela aberta fora do fluxo (UI Lab). */
export function setPendingGains(gains: { icon: string; text: string }[]): void {
  pendingGains = gains;
}

function gainLines(gains: readonly EventEffect[], before: JRun, after: JRun): { icon: string; text: string }[] {
  const G = U.gains;
  const out: { icon: string; text: string }[] = [];
  for (const e of gains) {
    if (e.kind === 'ryo') out.push({ icon: 'coin', text: G.ryo(e.n) });
    else if (e.kind === 'talent') {
      // O corte do Ninja Experiente pode levar o ponto: a faixa diz o que chegou de verdade.
      const cut = Math.min(e.n, (before.talentCut ?? 0) - (after.talentCut ?? 0));
      if (e.n > cut) out.push({ icon: 'scroll', text: G.talent(e.n - cut) });
      if (cut > 0) out.push({ icon: 'scroll', text: G.talentCut });
    }
    else if (e.kind === 'xp') out.push({ icon: 'sparkle', text: G.xp(e.n) });
    else if (e.kind === 'healTeam') out.push({ icon: 'heart', text: G.healTeam(e.hp, e.chakra) });
    else if (e.kind === 'healFull') out.push({ icon: 'heart', text: G.healFull });
    else if (e.kind === 'item') out.push({ icon: 'kit', text: G.item(J.items[e.id]?.name ?? e.id, e.n) });
    else if (e.kind === 'maxStat') out.push({ icon: 'heart', text: G.maxStat(e.stat, e.n, e.who === 'team') });
    else if (e.kind === 'hurtTeam') out.push({ icon: 'heartbreak', text: G.hurtTeam(Math.round(e.pct * 100)) });
    else if (e.kind === 'curse') out.push({ icon: 'tag', text: G.curse });
    else if (e.kind === 'cleanse') out.push({ icon: 'sparkle', text: G.cleanse });
    else if (e.kind === 'storyRelic') out.push({ icon: 'medal', text: G.relic(relicName(e.id)) });
    else if (e.kind === 'flag' && U.flagGains[e.id]) out.push({ icon: 'sparkle', text: U.flagGains[e.id]! });
  }
  // Técnica que veio com a escolha (efeito do evento ou marco da campanha: o Kage Bunshin do pergaminho).
  if (before.mode === 'canon' && after.level > before.level) out.unshift({ icon: 'sparkle', text: U.storyRules.level(after.level) });
  if (before.hero === after.hero) {
    const known = new Set(heroKnown(before, data));
    for (const id of heroKnown(after, data)) if (!known.has(id)) out.push({ icon: 'scroll', text: G.learn(techName(id)) });
  }
  return out.length || before.mode === 'canon' ? out : [{ icon: 'sparkle', text: G.nothing }];
}

/** Faixa "O que mudou": entra no topo da tela seguinte e some com ela. Lê e esvazia o que estava guardado. */
function gainsStrip(): string {
  if (!pendingGains.length) return '';
  const items = pendingGains.map((g, i) => `<li style="--i:${i}">${icon(g.icon)}<span>${esc(g.text)}</span></li>`).join('');
  pendingGains = [];
  return `<aside class="jgains" role="status" aria-label="${U.whatChanged}"><b class="jgains-title">${U.whatChanged}</b><ul>${items}</ul></aside>`;
}

/** O protagonista como rosto de uma cena (com a skin e o nome do jogador). */
const heroFace = (host: JornadaHost, run: JRun) => ({
  face: run.hero,
  faceSpec: portraitSpec(run.hero, run),
  // O herói do Caminho Ninja é o ninja da classe: esse retrato é dele, não o de outro (docs/visual.md#quem-aparece-na-cena).
  ownFace: run.mode === 'generic',
  // Nome cru: a cena escapa o texto ao desenhar.
  faceName: run.mode === 'generic' ? heroLabel(run.hero, host.playerName()) : (J.names[run.hero] ?? run.hero),
});

/** Ryō de pontos convertidos (árvore completa) já avisado na tela: o resto vira um toast. */
let announcedTalentRyo = 0;

async function jornadaLoop(host: JornadaHost, initial: JRun): Promise<void> {
  installFolds();
  // O retrato das conquistas da árvore acompanha o perfil (save antigo, conquista liberada fora da run).
  let run = keep(syncUnlocks(initial, host.unlocked(), data));
  announcedTalentRyo = run.stats.talentRyo ?? 0;
  markRelicsSeen(run.relics);
  host.discoverRelics(run.relics);
  host.unlock(newJornadaAchievements(run, host.unlocked()));
  // Um ciclo por volta (o modo infinito do Caminho Ninja segue de ciclo na tela de vitória).
  for (;;) {
    // A Ficha do cabeçalho passa a mostrar a equipe desta run.
    host.setSheet(() => live && openTeamSheet(host, live));
    let shownStage = run.stageIndex;
    // A abertura do capítulo aparece uma vez por chegada (voltar da loja ou de um quadro extra não repete).
    let openedChapterAt = -1;
    while (run.status === 'inProgress') {
      persist(host, keep(run));
      if (choosingNode(run) && !run.path.length) await stageOpening(run);
      if (run.mode !== 'generic' && run.stopIndex !== openedChapterAt) {
        await chapterOpening(run);
        openedChapterAt = run.stopIndex;
      }
      run = await playStop(host, run);
      host.discoverRelics(run.relics);
      const fresh = newJornadaAchievements(run, host.unlocked());
      if (fresh.length) {
        host.unlock(fresh);
        run = syncUnlocks(run, host.unlocked(), data);
      }
      announceTalentRyo(host, run);
      if (run.status === 'inProgress' && run.stageIndex !== shownStage && !run.bossChoice) {
        const prev = run.mode === 'generic' ? data.generic.stages[shownStage]!.id : storyStages(run, data)[shownStage]!.id;
        shownStage = run.stageIndex;
        await notice(U.stageClear(J.stages[prev] ?? ''), stageName(run), { place: stageScene(run, data), seal: 'stage', ...heroFace(host, run), campaign: { host, run } });
      }
    }
    const record = host.recordJornada(run);
    host.setSheet(null);
    // Caminho Ninja vencido: a continuação já fica salva (fechar o app ou voltar ao início não perde o ciclo).
    const next = canContinueCycle(run, data) ? continueCycle(run, data, host.unlocked()) : null;
    persist(host, keep(next ?? run));
    if ((await endScreen(host, run, next, record)) !== 'continue' || !next) return;
    run = keep(next);
    host.mood('good');
    await notice(U.cycle(run.cycle + 1), U.cycleStartText(cyclePct(run)), { place: stageScene(run, data), seal: 'cycle', ...heroFace(host, run), campaign: { host, run }, kicker: U.plate.cycleKicker(run.cycle + 1) });
  }
}

/** Pontos convertidos fora do aviso de vitória (descanso, evento, relíquia, último talento): um toast. */
function announceTalentRyo(host: JornadaHost, run: JRun): void {
  const total = run.stats.talentRyo ?? 0;
  if (total > announcedTalentRyo) host.notify(U.talentRyoToast(total - announcedTalentRyo), 'coin');
  announcedTalentRyo = total;
}

/** Quanto os inimigos do ciclo estão mais fortes que no 1º (em %). */
const cyclePct = (run: JRun) => Math.round((cycleEnemyMult(run, data) - 1) * 100);

/** Chip do ciclo no cabeçalho (só a partir do ciclo 2), com a força dos inimigos na dica. */
const cycleChip = (run: JRun) => (run.cycle > 0 ? `<span class="chip jcycle"${tip(U.cycle(run.cycle + 1), U.cycleTip(cyclePct(run)))}>${icon('cycle')} ${U.cycle(run.cycle + 1)}</span>` : '');

/**
 * Confirma trocar a run salva deste modo (o recorde dela conta antes) e libera o começo de uma nova. A salva não é apagada aqui:
 * a nova a substitui quando é salva pela primeira vez, então sair no meio (nome, revelação) não perde as duas.
 */
async function replaceSaved(host: JornadaHost, saved: JRun | null): Promise<boolean> {
  if (!saved) return true;
  const message = saved.mode === 'generic' ? J.start.overwriteCampaign(S.difficulty[saved.difficulty].name) : J.start.overwrite;
  if (!(await confirmDialog(message, U.overwriteYes, J.battle.cancel))) return false;
  if (saved.cycle > 0 || saved.stageIndex > 0 || saved.stopIndex > 0) host.recordJornada(saved, true);
  return true;
}

/** Salvar falhou (aparelho cheio ou bloqueado): avisa uma vez por sessão, sem interromper. */
let warnedSaveFailed = false;
function persist(host: JornadaHost, run: JRun): void {
  if (saveJornada(host.storage, run) || warnedSaveFailed) return;
  warnedSaveFailed = true;
  host.notify(S.ui.saveFailed, 'warning');
}

/** As 3 conquistas mais novas do perfil (coluna das telas da Jornada). */
function recentSection(host: JornadaHost): string {
  const recent = host.recentAchievements(3, true);
  if (!recent.length) return '';
  return `<section class="parchment jrecent"><h3>${J.start.recentTitle}</h3><ul>${recent
    .map((a) => `<li><span class="seal ach-ico" aria-hidden="true">${achievementIcon(a.id)}</span><span><b>${esc(a.name)}</b><small>${esc(a.desc)}</small></span><time>${J.start.when(a.days)}</time></li>`)
    .join('')}</ul></section>`;
}

/**
 * Painel de arte das telas de modo, na casca do Portão (docs/visual.md, "Entrada da Jornada"): a arte ao fundo, o
 * letreiro "Modo <nome>" e, embaixo, um pergaminho (a frase, na História; os estágios, na Campanha).
 */
/** Painel da tela de modo: o letreiro e, logo abaixo, o subtítulo (a frase do modo), sem placa sobre a arte. */
function hubBanner(name: string, art: string, subtitle: string): string {
  const hero = sceneMedia(art, true);
  return `<div class="gate-banner">
      <header class="gate-head"><h1 class="logo jlogo"><span class="l1">${J.start.logoTop}</span><span class="l2">${name}</span></h1>${subtitle}</header>
      <div class="gate-hero" aria-hidden="true">${hero ?? ''}${hero ? sceneFx() : ''}</div>
    </div>`;
}

/** Perspectivas da História: as campanhas dos dados e a do Sasuke, ainda em design (em breve). */
const PERSPECTIVES = [
  { id: 'naruto', art: 'perspectiva-naruto', seal: '陽', time: 'day' },
  { id: 'sasuke', art: 'perspectiva-sasuke', seal: '影', time: 'night' },
] as const;

type StoryLayout = 'covers' | 'covers-plain' | 'legacy';

function storyCovers(saved: JRun | null, showDetails: boolean): HTMLElement[] {
  const [naruto, sasuke] = PERSPECTIVES;
  const names = J.start.campaigns;
  const art = sceneMedia(naruto.art) ?? '';
  const first = storyStages({ campaign: naruto.id }, data)[0]!.id;
  const faces: StoryCoverFace[] = [
    { id: 'classico', choice: naruto.id, description: '', art, dialog: true },
    { id: 'nova', choice: 'start', description: J.stages[first] ?? first, art: arcMedia(first) ?? art, stage: first, dialog: Boolean(saved) },
  ];
  if (saved?.mode === 'canon' && (saved.campaign ?? naruto.id) === naruto.id) {
    const stage = stageId(saved, data);
    const stop = currentStop(saved, data);
    faces.push({
      id: 'continuar', choice: 'continue', art: arcMedia(stage) ?? art, stage,
      description: stop ? `${stageName(saved)} · ${stopName(stop)}` : stageName(saved),
    });
  }
  return [
    createStoryCover(names.naruto.name, faces, showDetails),
    createStoryCover(names.sasuke.name, [
      { id: 'classico', choice: sasuke.id, description: J.start.soonCta, art: sceneMedia(sasuke.art) ?? '', dialog: true },
    ], showDetails),
  ];
}

/** Entrada da História, com a janela da perspectiva e atalhos para começar e retomar a partida. */
export async function campaignScreen(host: JornadaHost, saved: JRun | null, layout: StoryLayout = 'covers'): Promise<JRun | null> {
  const C = J.start.campaigns;
  const records = loadJornadaRuns(host.storage);
  const quote = J.start.quotes[Math.floor(Math.random() * J.start.quotes.length)]!;
  const legacy = layout === 'legacy';
  const root = show(
    h(`<div class="screen gate jgate jhub jstory${legacy ? '' : ' story-art'}">
      <div class="gate-main">
        ${hubBanner(J.modes.story.name, 'jornada', `<blockquote class="gate-subtitle gate-subtitle--quote"><p>${quote.text}</p><cite>${quote.by}</cite></blockquote>`)}
        <nav class="gate-modes" aria-label="${C.pick}">${legacy ? PERSPECTIVES.map((p) => {
          const open = Boolean(data.campaigns[p.id]);
          return modeCard({ id: p.id, art: sceneMedia(p.art) ?? '', artVars: sceneVars(p.art), seal: p.seal, name: C[p.id].name, desc: C[p.id].desc, cta: open ? J.start.storyCta : J.start.soonCta });
        }).join('') : ''}</nav>
      </div>
      <aside class="gate-aside">
        ${legacy && saved ? progressCard(saved) : ''}
        ${legacy ? recentSection(host) : ''}
        <button class="btn small jstart-back" data-choice="back">${J.start.back}</button>
      </aside>
    </div>`),
  );
  if (!legacy) root.querySelector('.gate-modes')!.append(...storyCovers(saved, layout === 'covers'));
  for (;;) {
    const c = await choose<'naruto' | 'sasuke' | 'start' | 'continue' | 'back'>(root);
    if (c === 'back') return null;
    let pick: 'start' | 'continue' | null;
    if (c === 'start' || c === 'continue') pick = c;
    else {
      const p = PERSPECTIVES.find((x) => x.id === c)!;
      pick = await perspectiveDialog(p, saved, records, layout);
    }
    if (pick === 'continue' && saved?.mode === 'canon') return saved;
    if (pick !== 'start' || !(await replaceSaved(host, saved))) continue;
    return newRun(host.nextSeed(), data.base.difficulty.cards.story, data, host.unlocked());
  }
}

/**
 * Janela de uma perspectiva da História: a arte, a descrição, os quatro arcos com o progresso e o botão. Com a História
 * salva (desta perspectiva), Continuar e Recomeçar; sem ela, Começar. A do Sasuke só conta o que vem ("Em breve").
 * Fecha pelo X, pelo fundo, pelo Esc e pelo voltar do navegador (openDialog).
 */
function perspectiveDialog(p: (typeof PERSPECTIVES)[number], saved: JRun | null, records: readonly JornadaRunRecord[], layout: StoryLayout): Promise<'start' | 'continue' | null> {
  const C = J.start.campaigns;
  const open = Boolean(data.campaigns[p.id]);
  const mine = open && saved?.mode === 'canon' && (saved.campaign ?? 'naruto') === p.id;
  const art = sceneMedia(p.art);
  const el = h(`<div class="modal jpersp-modal" aria-label="${C[p.id].name}"><div class="modal-body jmodal jpersp jc-${p.time}${open ? '' : ' is-locked'}" data-campaign="${p.id}">
    <div class="modal-head"><div class="modal-tab"><h2><span class="seal jc-seal modal-seal" aria-hidden="true">${p.seal}</span> ${C[p.id].name}</h2><button class="btn small close" data-close aria-label="${S.ui.close}" title="${S.ui.close}">${icon('close')}</button></div></div>
    <span class="jpersp-art art-frame" aria-hidden="true">${art ?? ''}${art && open ? sceneFx(p.time) : ''}</span>
    <p class="jpersp-desc">${C[p.id].desc}</p>
    ${open ? arcStrip(saved, records) : `<p class="jc-soon">${icon('lock')} ${C.soon}</p>`}
    ${open ? `<div class="jpersp-actions">${mine ? `<button type="button" class="btn primary big" data-pick="continue">${icon('scroll')} ${J.start.continue}</button>` : ''}<button type="button" class="btn${mine ? '' : ' primary'} big" data-pick="start">${icon('scroll')} ${mine ? J.start.restartCanon : J.start.startCanon}</button></div>` : ''}
  </div></div>`);
  if (layout !== 'legacy') {
    const body = el.querySelector<HTMLElement>('.jpersp')!;
    body.classList.add('story-art');
    if (open) enableStoryArcPreview(body, layout === 'covers');
  }
  openDialog(el);
  scrollToNowArc(el);
  return new Promise((resolve) => {
    el.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t === el || t.closest('[data-close]')) {
        el.remove();
        resolve(null);
        return;
      }
      const b = t.closest<HTMLElement>('[data-pick]');
      if (!b) return;
      el.remove();
      resolve(b.dataset.pick as 'start' | 'continue');
    });
  });
}

/** Herói da run que a escolha daria: o da classe, ou o Prodígio quando o Comum fica sem elemento. */
function choiceHero(classId: string, element: ElementChoice): string {
  const def = data.generic.classes.find((c) => c.id === classId);
  if (!def) return 'commonNinja';
  return element === null && def.noElementHero ? def.noElementHero : def.hero;
}

/**
 * Campanha (Caminho Ninja): o painel com a arte e os três estágios, seguido dos cards Aventureiro e Ninja Experiente.
 * O Aventureiro escolhe a classe e o Ninja Experiente sorteia. Cada card abre o progresso da própria run.
 */
export async function pathSetupScreen(host: JornadaHost): Promise<JRun | null> {
  const adventurerSave = loadJornada(host.storage, 'generic', 'adventurer');
  const expertSave = loadJornada(host.storage, 'generic', 'expert');
  // O Ninja Experiente libera com uma vitória no Aventureiro da Campanha (decisoes.md, item 53).
  const { adventurer, expert } = S.difficulty;
  const expertLock = host.campaignExpertOpen() ? undefined : { title: expert.name, reason: G.expertLocked };
  const record = bestLine(host);
  // O subtítulo do painel fica só com a frase, sem o ⓘ (tarefa telas-modo); os três estágios ficam para o leitor de tela.
  const stageList = data.generic.stages.map((g, i) => `${ARC_NUMERALS[i] ?? i + 1} ${J.stages[g.id] ?? g.id}`);
  const stages = `<p class="gate-subtitle jpath-stages-card">${J.start.pathStages}
      <span class="sr-only">${stageList.join(', ')}</span></p>`;
  const root = show(
    h(`<div class="screen gate jgate jhub jcamp">
      <div class="gate-main">
        ${hubBanner(J.modes.path.name, 'caminho-ninja', stages)}
        <nav class="gate-modes" aria-label="${J.modes.path.name}">
          ${modeCard({ id: 'pick', form: 'campanha', art: modeCoverBackground('campaign'), name: adventurer.name,
            desc: G.chooseCard.desc, cta: G.chooseCard.cta, cover: {} })}
          ${modeCard({ id: 'random', form: 'campanha', art: modeCoverBackground('campaign', true), name: expert.name,
            desc: G.randomCard.desc, cta: G.randomCard.cta, cover: {}, locked: expertLock })}
        </nav>
      </div>
      ${record ? `<div class="jcamp-status">${record}</div>` : ''}
      <aside class="gate-aside">
        <button class="btn small jstart-back" data-choice="back">${J.start.back}</button>
      </aside>
    </div>`),
  );
  if (adventurerSave) addCampaignProgress(root, 'pick', adventurerSave);
  if (expertSave) addCampaignProgress(root, 'random', expertSave);

  for (;;) {
    const c = await choose<'pick' | 'random' | 'continue-adventurer' | 'continue-expert' | 'back'>(root);
    if (c === 'back') return null;
    if (c === 'continue-adventurer') return adventurerSave;
    if (c === 'continue-expert') return expertSave;
    let run: JRun;
    if (c === 'pick') {
      const pick = await classMenuDialog(host, Boolean(adventurerSave));
      if (!pick || !(await replaceSaved(host, adventurerSave))) continue;
      await host.ensurePlayerName();
      run = newGenericRun(host.nextSeed(), data.base.difficulty.cards.campaign.pick, pick.classId, data, host.unlocked(), null, pick.classId === 'common' ? pick.element : 'random');
    } else {
      if (!(await randomClassDialog(host, Boolean(expertSave))) || !(await replaceSaved(host, expertSave))) continue;
      await host.ensurePlayerName();
      run = newRandomGenericRun(host.nextSeed(), data.base.difficulty.cards.campaign.random, data, host.unlocked());
    }
    await revealScreen(host, run);
    return run;
  }
}

function addCampaignProgress(root: HTMLElement, choice: 'pick' | 'random', run: JRun): void {
  const cover = root.querySelector<HTMLButtonElement>(`.mode-card[data-choice="${choice}"]`)!;
  const face = cover.querySelector('.mode-cover-face')!;
  const card = h(campaignCarouselMarkup(run));
  cover.before(card);
  cover.className = 'campaign-cover-button';
  cover.replaceChildren(face);
  const carousel = card.querySelector<HTMLElement>('.game-carousel')!;
  carousel.querySelector('[data-slide="new"]')!.append(cover);
  mountCarousel(carousel);
}

/** Os losangos do estágio (Campanha): os feitos e o atual cheios. O texto "Estágio n de t" ao lado diz o mesmo. */
const stagePips = (run: JRun) =>
  `<span class="campaign-pips" aria-hidden="true">${Array.from({ length: stageCount(run, data) }, (_, i) => `<i${i <= run.stageIndex ? ' class="on"' : ''}></i>`).join('')}</span>`;

/**
 * O card com carrossel de um caminho com partida salva. A partida salva é o primeiro slide, para a retomada aparecer
 * sem tocar nos pontos; a nova aventura (o card do caminho, posto depois em `data-slide="new"`) é o segundo
 * (tarefa menus-retomada).
 */
export function campaignCarouselMarkup(run: JRun): string {
  const difficulty = S.difficulty[run.difficulty].name;
  const chapter = stageName(run);
  const stage = J.start.stageOf(run.stageIndex + 1, stageCount(run, data));
  const pct = Math.round(journeyProgress(run, data) * 100);
  const cls = runClassLabel(run);
  const art = arcMedia(stageId(run, data)) ?? modeCoverBackground('campaign', run.difficulty === 'expert');
  return `<article class="parchment mode-card mode-card--cover campaign-carousel-card" data-campaign-cover="${run.difficulty}">
    <div class="mode-body">
      <section class="game-carousel campaign-carousel" aria-label="Opções de ${esc(difficulty)}" aria-roledescription="carrossel" tabindex="0">
        <div class="game-carousel__viewport">
          <div class="game-carousel__slide" role="group" aria-label="Partida salva" aria-roledescription="slide" data-slide="saved">
            <div class="mode-cover-face campaign-continue">
              <span class="mode-cover-art art-frame" aria-hidden="true">${art}</span>
              <span class="mode-cover-note">${esc(difficulty)}</span>
              <div class="campaign-progress-chapter">
                <p class="campaign-progress-class"${cls.element ? ` style="--c:${ELEMENT_COLORS[cls.element]}"` : ''}><span class="sr-only">${G.runClassTitle}: </span>${cls.element ? icon(cls.element) : ''}<span>${esc(cls.label)}</span></p>
                <small>${J.start.chapter}</small><b>${esc(chapter)}</b><p>${stage}${run.cycle > 0 ? ` · ${U.cycle(run.cycle + 1)}` : ''} ${stagePips(run)}</p>
              </div>
              <div class="campaign-progress-meter"><span>${J.start.progressTitle}</span><b>${pct}%</b>
                <progress max="100" value="${pct}" aria-label="Progresso em ${esc(difficulty)}"></progress>
              </div>
              <button type="button" class="btn primary campaign-continue-action" data-choice="continue-${run.difficulty}">${icon('scroll')} ${J.start.continueAdventure}</button>
            </div>
          </div>
          <div class="game-carousel__slide" role="group" aria-label="Nova aventura" aria-roledescription="slide" data-slide="new" aria-hidden="true"></div>
        </div>
        <div class="game-carousel__indicators" role="group" aria-label="Escolher slide">
          <button type="button" aria-label="Partida salva"></button><button type="button" aria-label="Nova aventura"></button>
        </div>
        <span class="game-carousel__status" aria-live="polite" aria-atomic="true"></span>
      </section>
    </div>
    <span class="scroll-roll l" aria-hidden="true"></span><span class="scroll-roll r" aria-hidden="true"></span>
  </article>`;
}

const classFace = (id: string, size: 'sm' | 'md' | 'lg' = 'lg') => fighterPortrait(id, portraitSpec(id), size);

/**
 * Emblema do sorteio na janela Classe aleatória: os contornos das classes e a interrogação (tarefa cards-sem-leque;
 * antes era o leque do card Ninja Experiente).
 */
function mysteryFan(): string {
  return `<span class="jarc-fan jclass-fan jfan-mystery">${data.generic.classes.map((_, i) => `<span class="jarc-fan-i art-frame" style="--i:${i + 0.5}"></span>`).join('')}<span class="jfan-mark" aria-hidden="true">?</span></span>`;
}

/** Espera a escolha de uma janela: o `data-pick` tocado, ou `null` pelo X, pelo fundo, pelo Esc ou pelo voltar. */
function dialogPick<T extends string>(el: HTMLElement): Promise<T | null> {
  return new Promise((resolve) => {
    el.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t === el || t.closest('[data-close]')) {
        el.remove();
        resolve(null);
        return;
      }
      const b = t.closest<HTMLElement>('[data-pick]');
      if (!b || b.getAttribute('aria-disabled') === 'true') return;
      el.remove();
      resolve(b.dataset.pick as T);
    });
  });
}

/**
 * Cardápio da Campanha: a lista de classes e, ao lado, o retrato da escolhida em destaque com a descrição dela (o retrato
 * acompanha a classe e, no Comum, o elemento: o Prodígio quando fica sem). O Comum escolhe um dos cinco elementos ou o
 * Prodígio; o sorteio com recompensa é o outro card.
 */
async function classMenuDialog(host: JornadaHost, mine: boolean): Promise<{ classId: string; element: ElementChoice } | null> {
  const unlocked = host.unlocked();
  let classId = 'common';
  let element: ElementChoice = 'fire';
  const el = h(`<div class="modal jclass-modal" aria-label="${J.start.pathPick}"><div class="modal-body jmodal jclass-menu">
    <div class="modal-head"><div class="modal-tab"><span class="seal modal-seal" aria-hidden="true">道</span><h2>${J.start.pathPick}</h2><button class="btn small close" data-close aria-label="${S.ui.close}" title="${S.ui.close}">${icon('close')}</button></div></div>
    <div class="jclass-menu-body">
      <div class="jclasses" role="group" aria-label="${G.classTitle}">${['common', 'uchiha', 'hyuuga']
        .map((id) => {
          const def = data.generic.classes.find((c) => c.id === id);
          const open = def && (!def.unlock || unlocked.has(def.unlock));
          const note = !def ? G.soonClass : open ? G.classes[id]!.desc : G.locked[id]!;
          return `<button type="button" class="jclass${open ? '' : ' off'}" data-class="${id}" aria-pressed="${id === classId}" ${open ? '' : 'aria-disabled="true"'}>
            <b>${open ? '' : `${icon('lock', 'lock')} `}${G.classes[id]!.name}</b><small>${note}</small></button>`;
        })
        .join('')}</div>
      <div class="jclass-detail">
        <div class="jstart-face" data-class-face>${classFace(choiceHero(classId, element))}</div>
        <div class="jclass-info"><h3 data-class-name>${G.classes[classId]!.name}</h3><p data-class-info>${G.classInfo[classId]}</p></div>
      </div>
    </div>
    <div class="jel-pick" data-elements role="group" aria-label="${G.elementTitle}">${ELEMENT_CHOICES.filter((c) => c !== 'random').map((c) => elementChoiceButton(c, 'fire')).join('')}</div>
    ${bestLine(host)}<p class="muted small">${J.start.infiniteNote}</p>
    <button type="button" class="btn primary big" data-pick="start">${icon('dice')} ${mine ? J.start.restartPath : G.start}</button>
  </div></div>`);
  const sync = () => {
    el.querySelector('[data-class-face]')!.innerHTML = classFace(choiceHero(classId, classId === 'common' ? element : 'random'));
    el.querySelector('[data-class-name]')!.textContent = G.classes[classId]!.name;
    el.querySelector('[data-class-info]')!.textContent = G.classInfo[classId] ?? '';
    // Só o Comum escolhe o elemento.
    el.querySelector<HTMLElement>('[data-elements]')!.hidden = classId !== 'common';
  };
  el.querySelector('.jclasses')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-class]');
    if (!b || b.getAttribute('aria-disabled') === 'true') return;
    classId = b.dataset.class!;
    el.querySelectorAll('[data-class]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    sync();
  });
  el.querySelector('[data-elements]')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-element]');
    if (!b) return;
    const v = b.dataset.element!;
    element = v === 'none' ? null : (v as Element);
    el.querySelectorAll('[data-element]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    sync();
  });
  openDialog(el);
  const pick = await dialogPick<'start'>(el);
  return pick ? { classId, element } : null;
}

/**
 * Janela da Classe aleatória: o que pode sair (as classes liberadas, com o retrato) e a recompensa. O Sortear e começar
 * devolve `true`; a classe e o elemento saem da seed da run (`newRandomGenericRun`) e a revelação mostra os dois.
 */
async function randomClassDialog(host: JornadaHost, mine: boolean): Promise<boolean> {
  const pool = openGenericClasses(data, host.unlocked());
  const el = h(`<div class="modal jrandom-modal" aria-label="${G.randomTitle}"><div class="modal-body jmodal jrandom-class">
    <div class="modal-head"><div class="modal-tab"><span class="seal modal-seal" aria-hidden="true">道</span><h2>${G.randomTitle}</h2><button class="btn small close" data-close aria-label="${S.ui.close}" title="${S.ui.close}">${icon('close')}</button></div></div>
    <div class="jrandom-emblem" aria-hidden="true">${mysteryFan()}</div>
    <p>${G.randomDesc}</p>
    <div class="jrandom-pool"><h3>${G.randomPool}</h3><ul>${pool.map((c) => `<li>${classFace(c.hero, 'sm')}<b>${G.classes[c.id]?.name ?? c.id}</b></li>`).join('')}</ul></div>
    <p class="jrandom-reward">${icon('chest')} ${G.randomReward}</p>
    <button type="button" class="btn primary big" data-pick="start">${icon('dice')} ${mine ? `${G.randomStart} · ${J.start.restartPath}` : G.randomStart}</button>
  </div></div>`);
  openDialog(el);
  return (await dialogPick<'start'>(el)) === 'start';
}

/** No celular a faixa de arcos rola de lado: abre no arco atual (sem scrollIntoView, que rolaria a página). */
function scrollToNowArc(root: HTMLElement): void {
  const arcs = root.querySelector<HTMLElement>('.jarcs');
  const nowArc = arcs?.querySelector<HTMLElement>('.is-now');
  if (arcs && nowArc) arcs.scrollLeft = nowArc.offsetLeft - arcs.offsetLeft - 8;
}

const ARC_NUMERALS = ['一', '二', '三', '四'];

/**
 * Os arcos da campanha do Naruto em pergaminhos abertos (docs/visual.md, "Arcos da Jornada"): a arte de cada arco
 * (SCENE_ART), o número e o nome. O arco da run salva fica em destaque; os que alguma run já passou (histórico
 * `jornada_runs_v1`) ou que a run salva deixou para trás, concluídos; o próximo a jogar, sem marca; os outros, ainda não
 * alcançados (desbotados, só leitura: a História é linear).
 */
function arcStrip(saved: JRun | null, records: readonly JornadaRunRecord[]): string {
  const campaign = saved?.mode === 'canon' ? saved.campaign : undefined;
  const stages = storyStages({ campaign }, data);
  const now = saved?.mode === 'canon' ? saved.stageIndex : -1;
  const cleared = storyArcsCleared(records, stages.length, campaign);
  const next = now >= 0 ? now : cleared;
  return `<ol class="jarcs" aria-label="${J.start.arcsTitle}">${stages
    .map((s, i) => {
      const art = arcMedia(s.id);
      const state = i === now ? 'now' : i < now || i < cleared ? 'done' : i === next ? 'next' : 'ahead';
      const note =
        state === 'now' ? `<small>${J.start.arcNow}</small>`
        : state === 'done' ? `<small>${icon('check')} ${J.start.arcDone}</small>`
        : state === 'ahead' ? `<small>${icon('lock')} ${J.start.arcAhead}</small>`
        : '';
      const name = J.stages[s.id] ?? s.id;
      const info = J.start.arcInfo[s.id];
      return `<li class="jarc${state === 'next' ? '' : ` is-${state}`}" data-arc="${s.id}"${state === 'now' ? ' aria-current="step"' : ''}${info ? ` tabindex="0"${tip(name, info)}` : ''}>
        <span class="jarc-art art-frame${art ? '' : ` jscene scene-${s.scene}`}" aria-hidden="true">${art ?? ''}</span>
        <span class="seal jarc-n" aria-hidden="true">${ARC_NUMERALS[i] ?? i + 1}</span>
        <b>${J.stages[s.id] ?? s.id}</b>${note}</li>`;
    })
    .join('')}</ol>`;
}

/** Card "Progresso da Jornada" da run salva: capítulo, parada, miniatura, conclusão e o botão Continuar. */
function progressCard(run: JRun): string {
  const pct = Math.round(journeyProgress(run, data) * 100);
  const thumb = arcMedia(stageId(run, data));
  const stop = run.mode === 'canon' ? currentStop(run, data) : null;
  const where = stop ? stopName(stop) : J.start.stageOf(run.stageIndex + 1, stageCount(run, data));
  return `<section class="parchment jprogress">
    <h3>${J.start.progressTitle}</h3>
    <div class="jprogress-row"><div><small>${J.start.chapter}</small><b>${stageName(run)}</b><p class="small">${where}</p></div>
      <span class="jthumb art-frame${thumb ? '' : ` jscene scene-${stageScene(run, data)}`}" aria-hidden="true">${thumb ?? ''}</span></div>
    <div class="jprogress-bar"><span>${J.start.completion[run.mode]}</span><b>${pct}%</b><i><i style="width:${pct}%"></i></i></div>
    <button class="btn primary big" data-choice="continue">${icon('scroll')} ${J.start.continue}${run.cycle > 0 ? ` <span class="chip jcycle">${icon('cycle')} ${U.cycle(run.cycle + 1)}</span>` : ''} <span class="chip diff-${run.difficulty}">${S.difficulty[run.difficulty].name}</span></button>
  </section>`;
}

/** Recorde do modo infinito no cartão do Caminho Ninja (a partir de um ciclo vencido). */
function bestLine(host: JornadaHost): string {
  const best = host.jornadaRecord();
  if (!best || (!best.won && best.cycle < 2)) return '';
  return `<p class="small jbest">${icon('cycle')} ${J.start.best(best.cycle, best.stage, best.won)}</p>`;
}

/** Opções de elemento do Comum na tela de início. */
const ELEMENT_CHOICES = ['random', 'fire', 'wind', 'lightning', 'earth', 'water', 'none'] as const;

function elementChoiceButton(c: (typeof ELEMENT_CHOICES)[number], selected: (typeof ELEMENT_CHOICES)[number] = 'random'): string {
  const pressed = `aria-pressed="${c === selected}"`;
  if (c === 'random') return `<button type="button" class="jel jel-random" data-element="random" ${pressed}${tip(G.elementRandom, G.elementRandomTip)}>${icon('dice')}<span>${G.elementRandom}</span></button>`;
  if (c === 'none') return `<button type="button" class="jel" data-element="none" ${pressed}${tip(G.elementProdigy, G.elementProdigyTip)}>${icon('taijutsu')}<span>${G.elementProdigy}</span></button>`;
  return `<button type="button" class="jel" data-element="${c}" style="--c:${ELEMENT_COLORS[c]}" ${pressed}${tip(S.elements[c], G.elementChoiceTip(S.elements[c]))}>${icon(c)}<span>${S.elements[c]}</span></button>`;
}

/**
 * Revelação do começo do Caminho Ninja (sem roleta): o elemento (sorteado ou escolhido), o prodígio ou o Hyuuga sem
 * elemento, a relíquia bônus de quem sorteou e os parceiros.
 */
/** Kanji do carimbo da revelação por elemento (todos no recorte da fonte, prototype/fonts/LEIAME.md). */
const REVEAL_KANJI: Partial<Record<string, string>> = { fire: '火', water: '水', wind: '風', lightning: '雷', earth: '土' };

export async function revealScreen(host: JornadaHost, run: JRun): Promise<void> {
  const noElement = data.generic.classes.find((c) => c.id === run.classId)?.noElement;
  // A natureza silenciosa do Hyuuga não é revelada (só aparece na Ficha); o Prodígio não tem natureza.
  const el = noElement || data.characters[run.hero]?.noElement ? null : elementOf(run, run.hero, data);
  const [a, b] = run.supports.map((id) => memberName(host, run, id));
  const line = el ? `${icon(el)} ${G.revealElement(S.elements[el])}` : noElement ? G.revealHyuuga : G.revealProdigy;
  // A relíquia bônus é a que veio além da inicial.
  const bonus = drewRandomly(run) ? run.relics.find((id) => data.relics.find((r) => r.id === id)?.tier !== 'starter') : undefined;
  // O momento da Jornada não é uma roleta (identidade do outro modo): o elemento cai como um carimbo de tinta sobre o
  // retrato, e a equipe aparece inteira, com o elemento de cada um. Prodígio: 体 (corpo); Hyuuga: 天 (o céu do Kaiten).
  const seal = el ? REVEAL_KANJI[el] ?? '忍' : noElement ? '天' : '体';
  // O nome do parceiro já traz o elemento ("Kenta (Água)"); o protagonista está no alto, então a fileira mostra os dois.
  const member = (id: string) => `<li>${fighterPortrait(id, portraitSpec(id, run), 'md')}<b>${memberName(host, run, id)}</b></li>`;
  const root = show(
    h(`<div class="screen jreveal jreveal-path"><h2>${run.classPick === 'random' ? G.revealClassTitle : run.elementPick === 'random' ? G.revealTitle : G.revealChosen}</h2>
      <div class="jreveal-stage"><div class="jstart-face pop">${fighterPortrait(run.hero, portraitSpec(run.hero, run), 'lg')}</div>
        <span class="seal stamp jreveal-seal el-${el ?? 'none'}" aria-hidden="true">${seal}</span></div>
      <h3 class="center jreveal-name">${heroName(host, run)}</h3>
      <p class="center jreveal-line">${line}</p>
      ${run.classId === 'uchiha' && run.secondElement ? `<p class="center">${icon(run.secondElement)} ${G.revealSecond(S.elements[run.secondElement])}</p>` : ''}
      ${bonus ? `<h3 class="center">${G.randomBonus}</h3>${relicCard(bonus, '', 'reveal')}` : ''}
      <ul class="jreveal-team" aria-label="${esc(G.revealTeam(a ?? '', b ?? ''))}">${run.supports.map(member).join('')}</ul>
      <button class="btn primary big" data-choice="ok">${U.continue}</button></div>`),
  );
  host.mood(el || noElement ? 'neutral' : 'good');
  if (bonus) host.discoverRelics([bonus]);
  await choose(root);
}

// ---------------------------------------------------------------------------
// HUD e trilha

export function hud(host: JornadaHost, run: JRun): string {
  const bag = (['hpKit', 'chakraKit', 'reviveKit'] as const).filter((id) => run.bag[id] > 0).map((id) => `${J.items[id]!.name} ×${run.bag[id]}`);
  return `<section class="card jhud">
    <div class="jhud-top">${fighterPortrait(run.hero, portraitSpec(run.hero, run), 'sm')}<b>${heroName(host, run)}</b>
      <span class="chip lvl-chip">${U.level(run.level)}</span>
      ${run.willOfFire ? `<span class="chip jin">${icon('willOfFire')} ${run.willOfFire}</span>` : ''}</div>
    <div class="jhud-team">${[run.hero, ...nextFightTeam(run, data)]
      .map((id) => {
        const st = memberState(run, id, data);
        const sh = memberSheet(run, id, data);
        return `<div class="jhud-member">${fighterPortrait(id, portraitSpec(id, run), 'sm')}<div><b>${memberName(host, run, id)}</b>
          <div class="bar bar-hp jbar"><div class="fill" style="width:${(st.hp / sh.maxHp) * 100}%"></div><span>${st.hp}/${sh.maxHp}</span></div>
          <div class="bar bar-ck jbar"><div class="fill" style="width:${(st.chakra / sh.maxChakra) * 100}%"></div></div></div></div>`;
      })
      .join('')}</div>
    <div class="jhud-actions">
      <button class="btn small" data-open="sheet">${icon('book')} ${U.sheetBtn}</button>
      <button class="btn small" data-open="talents">${icon('scroll')} ${U.talentsBtn}${run.talentPoints ? ` <span class="badge">${run.talentPoints}</span>` : ''}</button>
      <button class="btn small" data-open="moveset">${icon('swords')} ${U.movesetBtn}</button>
    </div>
    <div class="jhud-extra"${foldAttrs('extras')}>${foldButton('extras')}<h4 class="jfold-title">${U.extrasTitle}</h4>
      ${relicBar(run)}
      ${bag.length ? `<p class="muted small">${U.bagTitle}: ${bag.join(' · ')}</p>` : ''}</div>
  </section>`;
}

function storyStopEvent(stop: StopDef) {
  return stop.kind === 'event' ? data.events[stop.then?.at(-1) ?? stop.event] : undefined;
}

/** Arte de prévia da parada. Na despedida, a prancha usa a ponte vazia do quadro de abertura. */
function stopArt(stop: StopDef, event = storyStopEvent(stop)): string | undefined {
  if (event?.id === 'hakuFarewell') return event.panels?.[0]?.art ?? stop.art;
  return event?.art ?? stop.art;
}

/** A arte entra depois da página: o quadro já tem forma e a imagem só o preenche quando chega. */
const lazyArt = (html: string): string => html.replace(/<img /g, '<img loading="lazy" decoding="async" ');

const STORY_ARC_BANNER: Record<string, string> = {
  waves: 'historia/ponte-vazia',
  exam: 'g3',
  sannin: 'g1',
  retrieval: 'historia/trilha-vale',
};

const STORY_TRAIL_LOCATIONS: Record<string, string> = {
  demonBrothers: 'historia/trilha-emboscada',
  thugs: 'historia/trilha-casa-tazuna',
  rest1: 'historia/trilha-casa-tazuna',
  haku: 'historia/ponte-vazia',
  valleyTalk: 'historia/trilha-vale',
};

const STORY_FIGHT_FRAMES: Record<string, { art: string; lead: string }> = {
  mizuki: { art: 'mizuki', lead: U.storyTrail.mizukiLead },
  demonBrothers: { art: 'irmaos-demonio', lead: U.storyTrail.brothersLead },
  thugs: { art: 'ataque-casa-tazuna', lead: U.storyTrail.tazunaAttackLead },
};

/** Usa a cena da parada ou um quadro de ambientação do local. */
function storyTrailIllustration(run: JRun, stop: StopDef): string {
  const stage = currentStage(run, data);
  const place = stop.scene ?? stage.scene;
  const art = storyArt(stopArt(stop) ?? STORY_FIGHT_FRAMES[stop.id]?.art) ?? sceneMedia(STORY_TRAIL_LOCATIONS[stop.id] ?? '');
  if (art) return art;
  if (place === 'deathForest' || stop.id === 'mizuki') return sceneMedia('g3') ?? '';
  if (place === 'konoha') return '<span class="scene-media"><img src="img/shinobi/telhado.webp" alt=""></span>';
  if (place === 'arena') return '<span class="jstory-scenery jscene scene-arena"></span>';
  if (stage.id === 'waves') return sceneMedia('historia/trilha-emboscada') ?? '';
  return sceneMedia(STORY_ARC_BANNER[stage.id] ?? 'g1') ?? '';
}

function storyTrailHead(run: JRun): string {
  const stage = currentStage(run, data);
  const ch = chapterAt(storyStages(run, data), run.stageIndex, run.stopIndex);
  const arc = J.stages[stage.id] ?? '';
  const title = (ch && J.chapters[ch.id]?.name) || arc;
  const banner = sceneMedia(STORY_ARC_BANNER[stage.id] ?? '');
  return `<div class="jstory-head"><header class="jprancha-head" data-arc="${esc(stage.id)}">
    ${banner ? `<span class="jstory-arc-art art-frame" aria-hidden="true">${banner}</span>` : ''}
    <div class="jstory-head-copy"><p class="jstory-arc-name">${esc(arc)}</p><h2>${esc(title)}</h2></div>
    ${ch ? `<small${tip(esc(arc), '')}>${esc(U.storyTrail.chapter(run.stageIndex + 1, ch.n, ch.total))}</small>` : ''}
    <div class="jstory-head-actions" data-hud>
      <button type="button" class="btn small jstory-team-sheet" data-open="sheet" aria-label="${esc(U.storyTrail.sheet)}">${icon('book')} <span>${U.sheetBtn}</span></button>
      <button type="button" class="btn small" data-choice="chapter-menu" aria-haspopup="dialog">${icon('dossier')} ${U.storyTrail.options}</button>
    </div>
  </header>
  <nav class="jstory-pages" aria-label="${U.storyTrail.pages}">
    <button type="button" class="btn small" data-story-page="trail" aria-current="true">${U.storyTrail.trail}</button>
    <button type="button" class="btn small" data-story-page="ninja">${icon('scroll')} ${U.storyTrail.ninja}
      <span class="badge" data-story-points ${run.talentPoints ? '' : 'hidden'}>${run.talentPoints}</span>
    </button>
  </nav>${gainsStrip()}</div>`;
}

function storyTrailGo(stop: StopDef): string {
  const copy = U.storyTrail;
  const verb = isFight(stop) ? copy.fight : copy[stop.kind];
  const description = stop.kind === 'rest' || stop.kind === 'treasure' ? U.storyRules.supplies : J.stopKindDesc[stop.kind] ?? '';
  return `<button type="button" class="btn primary big jstop-go" data-choice="go"${tip(esc(stopName(stop)), esc(description))}>${icon(STOP_ICONS[stop.kind]!)} ${verb}</button>`;
}

/** O quadro atual abre a prancha. Os vividos são quadros inteiros, com ampliação pela própria imagem. */
function storyTrailPage(run: JRun, stop: StopDef): string {
  const stage = currentStage(run, data);
  const ch = chapterAt(storyStages(run, data), run.stageIndex, run.stopIndex);
  const done = stage.stops.slice(ch?.start ?? 0, run.stopIndex);
  const future = stage.stops.slice(run.stopIndex + 1, ch?.end ?? stage.stops.length);
  const art = (media: string) => `<span class="jstop-art jmanga-art art-frame" aria-hidden="true">${media}</span>`;
  const title = stopName(stop);
  const goal = isFight(stop) ? goalText(stop) : null;
  const lead = goal ?? STORY_FIGHT_FRAMES[stop.id]?.lead ?? (stop.id === 'zabuza' ? U.storyTrail.zabuzaLead : '');
  const lived = done.map((panel) => {
    const media = storyTrailIllustration(run, panel);
    const name = stopName(panel);
    const enlarge = esc(U.storyTrail.enlarge(name));
    const body = `${art(lazyArt(media))}
      <span class="jstop-caption"><span class="jstop-ico">${icon('check')}</span><span class="jstop-txt"><b>${esc(name)}</b></span></span>`;
    const tile = media
      ? `<button type="button" class="jstory-memory" data-choice="art:${esc(panel.id)}" aria-label="${enlarge}" aria-haspopup="dialog" title="${enlarge}">${body}</button>`
      : `<div class="jstory-memory">${body}</div>`;
    return `<li class="jstop jpanel-cell done k-${panel.kind}">${tile}</li>`;
  }).join('');
  const upcoming = future.map((panel) => `<li class="jstop jpanel-cell next k-${panel.kind}"><div class="jstop-caption">
    <span class="jstop-ico">${icon(STOP_ICONS[panel.kind]!)}</span><small class="jstop-kind">${J.stopKinds[panel.kind]}</small></div></li>`).join('');
  return `<div class="jtrail-scene jprancha jmanga scene-${stopScene(run, data)}" data-arc="${stage.id}"><div class="jtrail jmanga-page">
    <article class="jstop jpanel-cell here k-${stop.kind}" data-stop="${esc(stop.id)}" aria-current="step" aria-labelledby="jstory-stop-title" aria-describedby="jstory-stop-phase">
      <div class="jstory-stop-copy">
        <div class="jstory-stop-heading">
          <p class="jstory-stop-phase" id="jstory-stop-phase"><span>${U.storyTrail.nextStop}</span><small class="jstop-kind">${J.stopKinds[stop.kind]}</small></p>
          <h3 id="jstory-stop-title">${esc(title)}</h3>
        </div>
        ${lead ? `<p class="jstop-line">${esc(lead)}</p>` : ''}
      </div>
      ${art(storyTrailIllustration(run, stop))}
      <div class="jstory-stop-actions">${storyTrailGo(stop)}${isFight(stop) ? `<button type="button" class="btn small jstory-scout" data-choice="scout">${icon('info')} ${U.storyTrail.scout}</button>` : ''}</div>
    </article>
    ${lived ? `<ol class="jstory-lived" aria-label="${U.storyTrail.lived}">${lived}</ol>` : ''}
    ${upcoming ? `<div class="jstory-later"><span id="jstory-later-title">${U.storyTrail.upcoming}</span>
      <ol class="jstory-upcoming" aria-labelledby="jstory-later-title">${upcoming}</ol></div>` : ''}
  </div></div>`;
}

/** Acesso às opções da trilha e às passagens já liberadas no arco. */
function storyTrailOptions(run: JRun): string {
  const ids = currentStage(run, data).stops.slice(0, run.stopIndex).flatMap((s) => (s.extra && data.events[s.extra] ? [s.extra] : []));
  const extras = ids.map((id) => `<button type="button" class="btn jstop-extra" data-story-command="extra:${esc(id)}">${icon('scroll')} ${esc(J.events[id]?.title ?? id)}</button>`).join('');
  return `<div class="jstory-options">
    ${extras}<button type="button" class="btn" data-story-command="hint">${icon('info')} ${U.hintTitle}</button>
    <button type="button" class="btn jgiveup" data-story-command="abandon">${icon('warning')} ${U.abandon}</button>
  </div>`;
}

// ---------------------------------------------------------------------------
// Dicas da trilha e detalhes do confronto atual.



function hintText(run: JRun, salt: number): string {
  const c = data.j.combat;
  const r = data.j.run;
  const fmt = (n: number) => String(n).replace('.', ',');
  const pct = (n: number) => Math.round(n * 100);
  const H = U.hints;
  const rec = afterWinRecovery(run, data);
  const all = [
    H.elements(fmt(data.base.elements.advantage), fmt(data.base.elements.disadvantage)),
    H.clones(pct(data.base.clones.blockChance)),
    H.guard,
    H.rest(c.restChakra),
    H.bag(r.bagLimit),
    H.revive(pct(c.reviveHpPct)),
    ...(run.mode === 'canon' ? [U.storyRules.recoveryRule, U.storyRules.progression] : [
      H.downed(pct(r.downedAllyReturnPct)), H.recovery(rec.hp, rec.chakra), H.elite, H.restStop, U.shopPriceRule(pct(data.j.shop.perStage)),
    ]),
    H.moveset,
    H.tooltips,
  ];
  // Muda a cada parada, sem sortear: estágio e posição escolhem a frase.
  return all[(run.stageIndex * 5 + salt) % all.length]!;
}

function storyScout(run: JRun, stop: Extract<StopDef, { enemies: string[] }>): string {
  const goal = goalText(stop);
  const foes = battleSetup(run, data).enemies.map((foe) => {
    const id = foe.defId!;
    const def = data.enemies[id]!;
    const element = def.element ? `${icon(def.element)} ${S.elements[def.element]}` : '';
    const behavior = J.ai[def.ai];
    return `<li>${fighterPortrait(id, def.portrait, 'sm')}<span><b>${esc(J.names[id] ?? id)}</b><small>${U.foeLine(element, foe.maxHp)}</small>${behavior ? `<small class="muted">${esc(behavior)}</small>` : ''}</span></li>`;
  }).join('');
  return `<ul class="jnext-foes">${foes}</ul>${goal ? `<p class="jnext-goal">${esc(goal)}</p>` : ''}`;
}

function storyTrailDialog(title: string, body: string, image = false): Promise<string | undefined> {
  return new Promise((resolve) => {
    const overlay = h(`<div class="modal jstory-trail-dialog${image ? ' jstory-art-dialog' : ''}" aria-label="${esc(title)}"><section class="modal-body">
      <div class="modal-head"><h2>${esc(title)}</h2><button type="button" class="btn small" data-close>${S.ui.close}</button></div>
      ${body}
    </section></div>`);
    overlay.addEventListener('click', (event) => {
      const button = (event.target as HTMLElement).closest<HTMLElement>('[data-close], [data-story-command]');
      if (event.target !== overlay && !button) return;
      overlay.remove();
      resolve(button?.dataset.storyCommand);
    });
    openDialog(overlay);
  });
}

/**
 * Miolo da loja: prateleira de relíquias, bolsa, treino e tratamento. Serve à tela cheia (celular, botão Loja)
 * e ao painel fixo do widescreen; as regras são as mesmas (`shopOffer`, `canBuy`, `buy`). Devolve o redesenho.
 */
function shopPanel(el: HTMLElement, host: JornadaHost, get: () => JRun, set: (r: JRun) => void, onBuy: () => void, initialRelic?: string): void {
  const first = shopOffer(get(), data);
  host.discoverRelics(first.relics.map((r) => r.id));
  let shelfPick = first.relics.find((r) => r.id === initialRelic)?.id
    ?? first.relics.find((r) => !get().relics.includes(r.id))?.id
    ?? first.relics[0]?.id;
  const render = () => {
    const run = get();
    const offer = shopOffer(run, data);
    const owned = (id: string) => run.relics.includes(id);
    const btn = (p: Purchase, key: string) => {
      const ok = canBuy(run, p, data);
      // O preço vai num chip ao lado; o botão diz só a ação (ou por que não dá: já tem, esgotado).
      const blocked = p.kind === 'relic' && owned(p.id) ? U.owned : p.kind === 'item' && !canBuy({ ...run, ryo: 1e9 }, p, data) ? U.full : null;
      const price = blocked ? '' : `<span class="chip jshop-price">${icon('coin')} ${U.ryo(p.price)}</span>`;
      return `${price}<button class="btn small" data-buy="${key}" ${ok ? '' : 'disabled'} aria-label="${blocked ?? `${U.buy}, ${U.ryo(p.price)}`}">${blocked ?? U.buy}</button>`;
    };
    const picked = offer.relics.find((r) => r.id === shelfPick);
    const refresh = refreshPrice(run, data);
    const refreshBtn = `<button class="btn small" data-refresh ${canRefreshShelf(run, data) ? '' : 'aria-disabled="true"'}${tip(U.refreshBtn, U.refreshTip(data.j.shop.refresh.step))}>${icon('cycle')} ${U.refreshBtn} · ${refresh ? U.ryo(refresh) : U.refreshFree}</button>`;
    const cleanse = cleansePrice(run, data);
    const cleanseRow =
      cleanse === null
        ? ''
        : `<div class="jrelic"><span class="jrelic-ico">${icon('sparkle')}</span><span class="jrelic-txt"><b>${U.cleanse}</b><small>${U.cleanseDesc}</small></span><button class="btn small" data-cleanse ${run.ryo >= cleanse ? '' : 'disabled'}>${U.buy} · ${U.ryo(cleanse)}</button></div>`;
    const trainingCopy = run.mode === 'generic' && run.talentCut
      ? `<span class="jrelic-txt"><b>${M.recommendedTraining}</b><small>${M.trainingCut}</small></span>`
      : `<span class="jrelic-txt"><b>${U.training}</b></span>`;
    el.innerHTML = `
      <div class="jrshelf-head"><h3>${U.relicsTitle}</h3>${refreshBtn}</div>
      <div class="jrshelf">${offer.relics
        .map((r) => `<button type="button" class="jrshelf-item tier-${relicTier(r.id)}${r.id === shelfPick ? ' on' : ''}${owned(r.id) ? ' sold' : ''}" data-shelf="${r.id}">
          <span class="jrslot big tier-${relicTier(r.id)}">${relicIcon(r.id)}</span><span class="jrprice">${owned(r.id) ? U.owned : U.ryo(r.price)}</span></button>`)
        .join('')}</div>
      ${picked ? relicCard(picked.id, btn({ kind: 'relic', ...picked }, `r:${picked.id}`), 'stack') : ''}
      <h3>${U.bagTitle}</h3>${offer.consumables
        .map((c) => `<div class="jrelic"><span class="jrelic-ico">${icon('kit')}</span><span class="jrelic-txt"><b>${J.items[c.id]!.name}</b><small>${J.items[c.id]!.desc}</small></span>${btn({ kind: 'item', ...c }, `i:${c.id}`)}</div>`)
        .join('')}
      ${talentTreeComplete(run, data) ? '' : `<div class="jrelic"><span class="jrelic-ico">${icon('scroll')}</span>${trainingCopy}${btn({ kind: 'training', price: offer.training }, 't')}</div>`}
      <div class="jrelic"><span class="jrelic-ico">${icon('medical')}</span><span class="jrelic-txt"><b>${U.treatment}</b><small>${U.treatmentDesc}</small></span>${btn({ kind: 'treatment', price: offer.treatment }, 'heal')}</div>
      ${cleanseRow}`;
  };
  el.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const shelf = t.closest<HTMLElement>('[data-shelf]');
    if (shelf) {
      shelfPick = shelf.dataset.shelf;
      return render();
    }
    if (t.closest('[data-refresh]')) {
      if (!canRefreshShelf(get(), data)) return;
      set(keep(refreshShelf(get(), data)));
      const ids = shopOffer(get(), data).relics.map((r) => r.id);
      host.discoverRelics(ids);
      shelfPick = ids.find((id) => !get().relics.includes(id)) ?? ids[0];
      host.mood('good');
      render();
      return onBuy();
    }
    const c = t.closest<HTMLButtonElement>('[data-cleanse]');
    if (c) {
      if (c.disabled) return;
      set(keep(buyCleanse(get(), data)));
      host.mood('good');
      render();
      return onBuy();
    }
    const b = t.closest<HTMLButtonElement>('[data-buy]');
    if (!b || b.disabled) return;
    const offer = shopOffer(get(), data);
    const [kind, id] = b.dataset.buy!.split(':');
    const p: Purchase =
      kind === 'r'
        ? { kind: 'relic', ...offer.relics.find((r) => r.id === id)! }
        : kind === 'i'
          ? { kind: 'item', ...offer.consumables.find((c) => c.id === id)! }
          : kind === 't'
            ? { kind: 'training', price: offer.training }
            : { kind: 'treatment', price: offer.treatment };
    set(keep(buy(get(), p, data)));
    host.mood('good');
    render();
    onBuy();
  });
  render();
}

function inflationChip(el: HTMLElement, run: JRun): void {
  const pct = Math.round(shopInflation(run, data) * 100);
  const cursed = isCursed(run);
  el.hidden = pct === 0 && !cursed;
  el.textContent = cursed ? `${U.curseChip} · ${U.shopInflation(pct)}` : U.shopInflation(pct);
  el.classList.toggle('bad', cursed);
  const rules = U.shopPriceRule(Math.round(data.j.shop.perStage * 100)) + (cursed ? ` ${U.shopCurseRule(Math.round(data.j.shop.perPurchase * 100))}` : '');
  el.dataset.tip = `<b class="tip-title">${U.shopTitle}</b>${rules}`;
}

/** Botões do HUD e da Ficha (talentos, moveset, loja, relíquias) funcionam em qualquer tela que os mostre. */
function wireHud(root: HTMLElement, host: JornadaHost, get: () => JRun, set0: (r: JRun) => void, refresh: (opened?: string) => void) {
  const set = (r: JRun) => set0(keep(r));
  const act = async (kind: string | undefined, relic?: string, member?: string) => {
    if (kind === 'sheet') return openTeamSheet(host, get(), (k) => void act(k), member);
    if (kind === 'talents') set(await talentTreeScreen(host, get(), heroName(host, get())));
    else if (kind === 'moveset') set(await movesetScreen(get()));
    else if (kind === 'shop') {
      if (get().mode === 'generic') set(await shopScreen(host, get(), relic));
    }
    else relicsModal(get(), relic);
    refresh(kind);
  };
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-open]');
    if (b) void act(b.dataset.open, b.dataset.relic, b.dataset.member);
    const quick = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-recommend]');
    if (!quick) return;
    const recommendation = shopRecommendations(get()).find((p) => p.kind === quick.dataset.recommend);
    if (!recommendation || recommendation.kind === 'relic') return;
    set(buy(get(), recommendation, data));
    refresh();
    const replacement = root.querySelector<HTMLElement>(`[data-recommend="${recommendation.kind}"]`)
      ?? root.querySelector<HTMLElement>('.jtable-shop-open');
    replacement?.focus({ preventScroll: true });
  });
}

/** Executa a parada atual (luta, evento, mercador, descanso ou tesouro). */
function runStop(host: JornadaHost, run: JRun, stop: StopDef): Promise<JRun> {
  if (isFight(stop)) return fightStop(host, run, stop);
  if (stop.kind === 'event') return eventStop(host, run);
  if (stop.kind === 'rest') return restStop(host, run);
  return treasureStop(host, run);
}

export async function playStop(host: JornadaHost, run: JRun): Promise<JRun> {
  if (run.bossChoice) {
    host.discoverRelics(run.bossChoice);
    return bossChoiceScreen(host, run);
  }
  if (run.mode === 'generic') {
    // No mapa, o resultado da última escolha vira um aviso curto (a faixa é da trilha e da tela de evento).
    for (const g of pendingGains.splice(0)) host.notify(g.text, g.icon);
    if (choosingNode(run)) return mapScreen(host, run);
    const stop = currentStop(run, data)!;
    const node = run.map!.nodes.find((n) => n.id === run.nodeId)!;
    if (node.kind === 'unknown') await notice(M.unknown, M.became(J.stopKinds[stop.kind] ?? stop.kind), { place: stageScene(run, data), seal: 'unknown', campaign: { host, run } });
    return runStop(host, run, stop);
  }
  const stop = currentStop(run, data)!;
  let cur = run;
  const root = show(
    h(`<div class="screen jtrail-screen jstory-trail">
      ${storyTrailHead(run)}
      ${storyTrailPage(cur, stop)}
      <div class="jstory-ninja" hidden></div>
    </div>`),
  );
  const trail = root.querySelector<HTMLElement>('.jtrail-scene')!;
  const ninja = root.querySelector<HTMLElement>('.jstory-ninja')!;
  const points = root.querySelector<HTMLElement>('[data-story-points]')!;
  let trailScroll = 0;
  let pageScroll = 0;
  const renderNinja = () => { ninja.innerHTML = storyNinjaHtml(host, cur); };
  wireHud(root, host, () => cur, (r) => (cur = r), (opened) => {
    persist(host, cur);
    points.hidden = !cur.talentPoints;
    points.textContent = String(cur.talentPoints);
    if (!ninja.hidden) {
      renderNinja();
      if (opened === 'talents' || opened === 'moveset') {
        ninja.querySelector<HTMLElement>(`[data-open="${opened}"]`)?.focus({ preventScroll: true });
      }
    }
  });
  root.addEventListener('click', (e) => {
    const tab = (e.target as HTMLElement).closest<HTMLElement>('[data-story-page]');
    if (!tab || tab.hasAttribute('aria-current')) return;
    root.querySelector('[data-story-page][aria-current]')?.removeAttribute('aria-current');
    tab.setAttribute('aria-current', 'true');
    if (tab.dataset.storyPage === 'ninja') {
      trailScroll = trail.scrollTop;
      pageScroll = window.scrollY;
      trail.hidden = true;
      ninja.hidden = false;
      renderNinja();
    } else {
      ninja.hidden = true;
      trail.hidden = false;
      trail.scrollTop = trailScroll;
      window.scrollTo({ top: pageScroll });
    }
  });
  for (;;) {
    const pick = await choose<string>(root);
    const c = pick === 'chapter-menu' ? await storyTrailDialog(U.storyTrail.options, storyTrailOptions(cur)) : pick;
    if (!c) continue;
    if (c === 'go') break;
    if (c.startsWith('extra:')) {
      await extraScene(host, cur, c.slice(6));
      return playStop(host, cur);
    }
    if (c === 'hint') await storyTrailDialog(U.hintTitle, `<p>${esc(hintText(cur, cur.stopIndex))}</p>`);
    if (c === 'scout' && isFight(stop)) await storyTrailDialog(stopName(stop), storyScout(cur, stop));
    if (c.startsWith('art:')) {
      const panel = currentStage(cur, data).stops.slice(0, cur.stopIndex).find((s) => s.id === c.slice(4));
      const media = panel && storyTrailIllustration(cur, panel);
      if (panel && media) await storyTrailDialog(stopName(panel), media, true);
    }
    if (c === 'abandon' && await confirmDialog(U.abandonConfirm, U.abandonYes, U.keepPlaying)) return { ...cur, status: 'defeat' };
  }
  return runStop(host, cur, stop);
}

/**
 * Título do estágio acima da trilha ou da carta: "Estágio n/t", o nome em destaque, o pedido da tela (no mapa)
 * e, à direita, ciclo, dificuldade e o Abandonar discreto. `abandon` é o atributo do botão em cada tela.
 */
function stageTitle(run: JRun, abandon: string, prompt = '', below = ''): string {
  const progress = `<small>${J.stageOf(run.stageIndex + 1, stageCount(run, data))}</small>`;
  const title = `<h2>${stageName(run)}</h2>`;
  const art = run.mode === 'generic' ? arcMedia(stageId(run, data)) : null;
  return `<div class="jstage-title">${art ? `<span class="jstage-strip art-frame" aria-hidden="true">${art}</span>` : ''}
    <div class="jstage-name">${run.mode === 'generic' ? title + progress : progress + title}${prompt ? `<p class="jb-prompt">${prompt}</p>` : ''}</div>
    <div class="jstage-meta">${cycleChip(run)}<span class="chip diff-${run.difficulty}">${S.difficulty[run.difficulty].name}</span>
      <button class="btn small jgiveup" ${abandon}${tip(U.abandon, J.battle.giveUpDesc)}>${icon('warning')} ${U.abandon}</button></div>
  ${below}</div>`;
}

// ---------------------------------------------------------------------------
// Mapa ramificado (Caminho Ninja)

/** Abertura do estágio: a pintura em tela cheia, o nome e o Partir, antes da primeira escolha do mapa. */
export async function stageOpening(run: JRun): Promise<void> {
  const id = stageId(run, data);
  const art = arcMedia(id);
  if (!art) return;
  const kicker = [J.stageOf(run.stageIndex + 1, stageCount(run, data)), ...(run.cycle > 0 ? [U.cycle(run.cycle + 1)] : [])].join(' · ');
  const root = show(
    h(`<div class="screen jopening" data-stage="${esc(id)}">
      <span class="jopening-art art-frame" aria-hidden="true">${art}</span>
      <div class="jopening-foot">
        <div class="jopening-name"><small>${kicker}</small><h2>${esc(stageName(run))}</h2></div>
        <button class="btn primary big" data-choice="go">${U.stageGo}</button>
      </div>
    </div>`),
  );
  await choose<'go'>(root);
}

/**
 * Mesa do estrategista (mapTable.ts): resumo à esquerda no PC, barra da run no celular, carta e destinos.
 * Tocar num destino aberto (nó ou botão) segue para ele.
 */
export async function mapScreen(host: JornadaHost, run: JRun): Promise<JRun> {
  let cur = run;
  const root = show(h(`<div class="screen jmap-screen jtable">${tableView(host, cur, stageTitle(cur, 'data-abandon', M.choose))}</div>`));
  centerHero(root);
  const sidebar = root.querySelector<HTMLElement>('.jtable-sheet')!;
  const refreshHud = () => {
    const active = document.activeElement;
    const open = active instanceof HTMLElement && root.contains(active) ? active.dataset.open : undefined;
    const activeBar = active?.closest('[data-runbar]') ? '[data-runbar]' : '.jtable-sheet';
    sidebar.innerHTML = campaignSidebar(host, cur);
    root.querySelector('[data-runbar]')!.innerHTML = runBarHtml(host, cur);
    if (open) root.querySelector<HTMLElement>(`${activeBar} [data-open="${open}"]`)?.focus({ preventScroll: true });
    persist(host, cur);
  };
  wireHud(root, host, () => cur, (r) => (cur = r), refreshHud);
  return new Promise((resolve) => {
    root.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      const legend = t.closest<HTMLButtonElement>('[data-map-filter]');
      if (legend) {
        const selected = legend.getAttribute('aria-pressed') === 'true' ? undefined : legend.dataset.mapFilter;
        root.querySelectorAll<HTMLButtonElement>('[data-map-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mapFilter === selected)));
        root.querySelectorAll<HTMLElement>('.jnode-map[data-kind]').forEach((node) => {
          node.classList.toggle('legend-match', node.dataset.kind === selected);
          node.classList.toggle('legend-dim', Boolean(selected) && node.dataset.kind !== selected);
        });
        return;
      }
      if (t.closest('[data-abandon]')) {
        void confirmDialog(U.abandonConfirm, U.abandonYes, U.keepPlaying).then((yes) => yes && resolve({ ...cur, status: 'defeat' }));
        return;
      }
      const b = t.closest<HTMLElement>('.jnode-map.choice, .map-destination');
      if (b) resolve(chooseNode(cur, b.dataset.node!));
    });
  });
}

// ---------------------------------------------------------------------------
// Paradas

function goalText(stop: Extract<StopDef, { enemies: string[] }>): string | null {
  const w = stop.win;
  if (!w || w.kind === 'defeatAll') return null;
  if (w.kind === 'hpThreshold') return J.winConditions.hpThreshold(Math.round(w.pct * 100));
  if (w.kind === 'finisher') return J.winConditions.finisher(J.names[w.target] ?? w.target, techName(w.technique));
  return J.winConditions.survive(w.rounds, Math.round(w.pct * 100));
}

export async function fightStop(host: JornadaHost, run0: JRun, stop: Extract<StopDef, { enemies: string[] }>): Promise<JRun> {
  let run = run0;
  for (let attempt = 0; ; attempt++) {
    const res = await jornadaBattle(host, data, run, battleSetup(run, data), stopRng(run, attempt), stopName(stop), stopScene(run, data), goalText(stop));
    run = res.run;
    // Desistir no meio da luta: como o Abandonar da trilha, a run acaba em derrota (sem Vontade do Fogo).
    if (res.abandoned) return { ...run, status: 'defeat' };
    const { run: next, outcome } = finishFight(run, res.battle, data);
    host.noteFight(res.battle, outcome.won);
    if (outcome.retry) {
      await notice(J.battle.lost, U.retry, { place: stopScene(run, data), seal: 'retry', ...heroFace(host, run), campaign: { host, run: next }, kicker: stopName(stop) });
      run = next;
      continue;
    }
    if (outcome.won && run0.mode === 'generic' && !outcome.inevitable) {
      announcedTalentRyo = next.stats.talentRyo ?? 0;
      return campaignVictory(host, next, outcome, stop, fightSummary(res.battle, next, run));
    }
    if (outcome.won && run0.mode === 'canon' && !outcome.inevitable) {
      announcedTalentRyo = next.stats.talentRyo ?? 0;
      await storyVictory(run, next, outcome, stop);
      return next;
    }
    if (outcome.won) {
      const lines = run.mode === 'canon' ? [U.storyRules.recovery] : [U.rewards(outcome.ryo, outcome.xp, outcome.talent)];
      if (run.mode === 'canon' && outcome.talent) lines.push(U.gains.talent(outcome.talent));
      if (outcome.talentRyo) lines.push(U.talentRyo(outcome.talentRyo));
      if (outcome.levelUps) lines.push(run.mode === 'canon' ? U.storyRules.level(next.level) : U.levelUp(next.level, outcome.talentRyo > 0));
      announcedTalentRyo = next.stats.talentRyo ?? 0;
      // Derrota inevitável (teste do sino): a tela diz "Lição", conta o que o Naruto aprendeu e segue a run.
      if (outcome.inevitable) lines.unshift(J.inevitableLesson[stop.id] ?? U.inevitableLoss);
      // Na lição, quem está em cena é quem a deu (o Kakashi do teste do sino), e a primeira linha lê como fala.
      const place = stopScene(run0, data);
      if (outcome.inevitable) await notice(U.lessonTitle, lines.join('\n'), { place, seal: 'lesson', face: stop.enemies[0] ?? null, lead: 1 });
      else await notice(U.victoryTitle, lines.join('\n'), { place, seal: 'victory', ...heroFace(host, next) });
      if (outcome.relic) {
        host.mood('good');
        await relicReveal(U.eliteRelic, outcome.relic, stopScene(run, data));
      }
    }
    return next;
  }
}

export function storyVictory(before: JRun, next: JRun, outcome: FightOutcome, stop: StopDef): Promise<void> {
  const following = next.status === 'inProgress' ? currentStop(next, data) : null;
  return showStoryVictory(before, next, outcome, { id: stop.id, name: stopName(stop) }, following ? stopName(following) : undefined);
}

/**
 * Parada de evento. A opção mostra só a fala ou a ação (o ícone de carta avisa do minijogo); o que ela deu aparece na
 * tela seguinte, na faixa "O que mudou". As etapas da mesma parada e um evento logo depois de outro (na História) abrem
 * em sequência, sem voltar à trilha: a run é salva a cada passo.
 */
export async function eventStop(host: JornadaHost, run0: JRun): Promise<JRun> {
  let run = run0;
  for (let step = 0; ; step++) {
    const def = currentEvent(run, data);
    if (!def) return run;
    const txt = J.events[def.id]!;
    // Categoria da cronologia (docs/jornada/cronologia.md): presenciado, narrativo ou treino.
    const category = def.category ?? 'narrative';
    const onRooftop = def.id === 'team7';
    // A cena: o local da parada no quadro, quem está nela e o texto na placa (docs/visual/run-historia.md#cena-narrativa).
    const optionsHtml = `<div class="joptions">${eventOptions(def, run.flags, run.ryo)
      .map((o) => `<button class="btn big" data-choice="${o.id}">${o.minigame ? `${icon('card')} ` : ''}${txt.options[o.id] ?? (o.id === 'continue' ? U.continueScene : o.id)}</button>`)
      .join('')}</div><div data-slot></div>`;
    const campaign = run.mode === 'generic';
    // História: os quadros antes do principal, um toque cada (no Instantâneo, entram na placa do principal).
    const lead = campaign ? [] : await leadPanels(host, run, def);
    const root = show(
      h(
        campaign
          ? plateScreen({
              sumi: 'evento',
              team: plateTeam(host, run),
              cls: 'jevent jcp-event',
              stamp: { ...U.sceneSeals[category]!, tone: 'ink' },
              kicker: J.stopKinds.event ?? M.unknown,
              title: txt.title,
              ...(def.face ? { face: def.face === run.hero ? plateFace(run) : (scenePortrait(def.face) || fighterPortrait(def.face, portraitSpec(def.face, run), 'md')) } : {}),
              body: `${gainsStrip()}<p class="jcp-line">${txt.text}</p>`,
              footer: optionsHtml,
            })
          : sceneScreen({
          cls: onRooftop ? 'jevent team-seven' : 'jevent',
          storyFrame: true,
          chapter: onRooftop ? stageName(run) : undefined,
          chapterSeal: onRooftop ? ARC_NUMERALS[run.stageIndex] : undefined,
          above: gainsStrip(),
          place: stopScene(run, data),
          arcArt: storyArt(def.art) ?? (onRooftop ? null : arcMedia(stageId(run, data))),
          face: def.face ?? null,
          ...(def.face === run.hero ? heroFace(host, run) : {}),
          title: txt.title,
          seal: U.sceneSeals[category]!,
          body: `${lead.map((t) => `<p class="jc-lead">${esc(t)}</p>`).join('')}<p>${txt.text}</p>`,
          footer: optionsHtml,
          stickyFooter: true,
        }),
      ),
    );
    // Um evento emendado no outro entra com a pincelada de tinta (a troca seca parecia a mesma tela).
    if (campaign) wireTeam(root, host, run);
    if (step > 0) inkWipe(root, host.instant());
    const options = root.querySelector<HTMLElement>('.joptions')!;
    const pick = await choose<string>(options);
    const opt = def.options.find((o) => o.id === pick)!;
    await stampChoice(options, pick, host.instant());
    options.remove();
    let won = true;
    if (opt.minigame) {
      won = await playMinigame(opt.minigame, root.querySelector('[data-slot]')!, data, stopRng(run, 11), {
        instant: host.instant(),
        difficulty: run.difficulty,
        bonus: minigameBonus(run, data),
        ...(opt.skin ? { skin: opt.skin } : {}),
        calm: prefersStill() || host.calmGames(),
        setCalm: host.setCalmGames,
      });
    }
    const out = resolveEvent(run, pick, won, data);
    // A relíquia ganha tem cena própria: não repete na faixa.
    pendingGains = gainLines(out.gains.filter((g) => g.kind !== 'storyRelic'), run, out.run);
    if (out.relic) {
      const replaced = run.relics.find((id) => !out.run.relics.includes(id));
      if (U.storyRelicLines[out.relic]) await storyRelicScene(host, out.run, out.relic, replaced);
      else if (campaign) await campaignRelic(host, out.run, U.gotRelic(relicName(out.relic)), out.relic);
      else await relicReveal(U.gotRelic(relicName(out.relic)), out.relic, stopScene(run, data));
    }
    run = out.run;
    if (run.status !== 'inProgress') return run;
    const nextStop = currentStop(run, data);
    const chained = !out.done || (run.mode !== 'generic' && nextStop?.kind === 'event' && run.stageIndex === run0.stageIndex);
    if (!chained) return run;
    persist(host, keep(run));
  }
}

/**
 * Quadros de uma cena da História antes do principal (docs/jornada/historia.md#cenas-em-quadros): cada um é a mesma
 * tela da cena, com a vaga de arte do quadro, quem está nele e uma linha; um toque avança. No Instantâneo e com menos
 * movimento não há troca de tela: devolve os textos, que entram na placa do quadro principal.
 */
async function leadPanels(host: JornadaHost, run: JRun, def: EventDef): Promise<string[]> {
  const txt = J.events[def.id]!;
  const panels = def.panels ?? [];
  const lines = txt.panels ?? [];
  if (!panels.length) return [];
  if (host.instant() || prefersStill()) return lines.slice(0, panels.length);
  const total = panels.length + 1;
  for (const [i, p] of panels.entries()) {
    const face = p.face ?? def.face ?? null;
    const root = show(
      h(
        sceneScreen({
          cls: 'jevent jpanel',
          storyFrame: true,
          place: stopScene(run, data),
          arcArt: storyArt(p.art ?? def.art) ?? arcMedia(stageId(run, data)),
          face,
          ...(face === run.hero ? heroFace(host, run) : {}),
          title: txt.title,
          panelLabel: U.panelOf(i + 1, total),
          body: `<p>${esc(lines[i] ?? '')}</p>`,
          footer: `<button class="btn primary big" data-choice="next">${U.nextPanel}</button>`,
          stickyFooter: true,
        }),
      ),
    );
    if (i > 0) inkWipe(root, host.instant());
    await choose<'next'>(root);
  }
  return [];
}

/** Quadro extra (StopDef.extra): a passagem inteira, aberta da prancha. Não passa pelo core e não muda a run. */
export async function extraScene(host: JornadaHost, run: JRun, id: string): Promise<void> {
  const def = data.events[id];
  if (!def) return;
  const txt = J.events[id]!;
  const lead = await leadPanels(host, run, def);
  const root = show(
    h(
      sceneScreen({
        cls: 'jevent jextra',
        storyFrame: true,
        place: stopScene(run, data),
        arcArt: storyArt(def.art) ?? arcMedia(stageId(run, data)),
        face: def.face ?? null,
        ...(def.face === run.hero ? heroFace(host, run) : {}),
        title: txt.title,
        seal: U.sceneSeals.passage!,
        body: `${lead.map((t) => `<p class="jc-lead">${esc(t)}</p>`).join('')}<p>${txt.text}</p>`,
        footer: `<button class="btn primary big" data-choice="back">${U.continueScene}</button>`,
        stickyFooter: true,
      }),
    ),
  );
  inkWipe(root, host.instant());
  await choose<'back'>(root);
}

/**
 * Abertura do capítulo da História (a abertura de estágio da Campanha, com narração): aparece ao chegar na primeira
 * parada de um capítulo. Sem arte do arco, não aparece.
 */
export async function chapterOpening(run: JRun): Promise<void> {
  if (run.mode === 'generic') return;
  const stages = storyStages(run, data);
  const ch = chapterAt(stages, run.stageIndex, run.stopIndex);
  if (!ch || ch.start !== run.stopIndex || run.beat) return;
  const first = stages[run.stageIndex]!.stops[ch.start]!;
  const firstEvent = first.kind === 'event' ? data.events[first.event] : undefined;
  const art = storyArt(stopArt(first, firstEvent)) ?? arcMedia(stageId(run, data));
  if (!art) return;
  const c = J.chapters[ch.id]!;
  const root = show(
    h(`<div class="screen jopening jchapter jmanga-opening" data-chapter="${esc(ch.id)}">
      <span class="jopening-art jmanga-art art-frame" aria-hidden="true">${art}</span>
      <div class="jopening-foot">
        <div class="jopening-name"><small>${esc(J.chapterOf(ch.n, ch.total))} · ${esc(stageName(run))}</small><h2>${esc(c.name)}</h2>
          ${c.intro.map((l) => `<p class="jchapter-line">${esc(l)}</p>`).join('')}</div>
        <div class="jchapter-action"><button class="btn primary big" data-choice="go">${U.chapterGo}</button></div>
      </div>
    </div>`),
  );
  await choose<'go'>(root);
}

/**
 * Fundo das paradas e recompensas no PC (descanso, tesouro, relíquia de história, escolha do chefe): o local da parada
 * atrás do conteúdo, como na cena (styles/jornada-scene.css, `.jstaged`). No celular não aparece.
 */
/** Fundo das paradas: a arte do arco atual, como na trilha; sem ela, o cenário desenhado do local. */
const stageBg = (run: JRun) => {
  const id = stageId(run, data);
  const art = arcMedia(id);
  return art
    ? `<figure class="jstage-bg jstage-arc art-frame" aria-hidden="true">${art}</figure>`
    : `<figure class="jstage-bg jscene scene-${stopScene(run, data)}" aria-hidden="true"></figure>`;
};

/**
 * Relíquia de história (a bandana na Formatura, o colar da Tsunade): quem entrega aparece com a fala, e a relíquia nova
 * toma o lugar da antiga à vista do jogador.
 */
export async function storyRelicScene(host: JornadaHost, run: JRun, id: string, replaced?: string): Promise<void> {
  const { who, line } = U.storyRelicLines[id]!;
  const giver = J.names[who] ?? who;
  const root = show(
    h(`<div class="screen jreveal jstory-relic jstaged">${stageBg(run)}<h2>${esc(U.storyRelicTitle(relicName(id)))}</h2>
      ${scenePortrait(who) ? `<div class="jstart-face pop">${scenePortrait(who)}</div>` : ''}
      <blockquote class="parchment gate-quote"><p>${esc(line)}</p><cite>${esc(giver)}</cite></blockquote>
      <div class="jswap">${replaced ? `<span class="jswap-old" aria-label="${esc(U.storyRelicFrom(relicName(replaced)))}">${relicSlot(replaced, 'span')}</span>` : ''}${relicCard(id, '', 'reveal')}</div>
      ${replaced ? `<p class="center muted small">${esc(U.storyRelicFrom(relicName(replaced)))}</p>` : ''}
      <button class="btn primary big" data-choice="ok">${U.continue}</button></div>`),
  );
  host.mood('good');
  host.discoverRelics(run.relics);
  await choose(root);
}

/** Na Campanha, a loja abre sobre a mesa e pode focar a relíquia recomendada. */
export function shopScreen(host: JornadaHost, run0: JRun, initialRelic?: string): Promise<JRun> {
  if (run0.mode === 'canon') return Promise.resolve(run0);
  let run = keep(openShop(run0, data));
  persist(host, run);
  // Sair é secundário: o vermelho é das compras; com ele em destaque, o maior chamado da loja era ir embora.
  const balance = `<span class="chip" data-ryo></span><span class="chip" data-inflation></span>`;
  const root = h(`<div class="sheet-wrap jcampaign-shop" role="dialog" aria-label="${U.shopTitle}">
    <div class="jcampaign-shop-frame"><header><h2>${icon('tag')} ${U.shopTitle}</h2>${balance}<button class="btn small" data-close aria-label="${S.ui.close}">${icon('close')}</button></header>
    <section class="jcampaign-shop-body" data-shop></section></div></div>`);
  openDialog(root);
  const chips = () => {
    root.querySelector('[data-ryo]')!.innerHTML = `${icon('coin')} ${U.ryo(run.ryo)}`;
    inflationChip(root.querySelector<HTMLElement>('[data-inflation]')!, run);
  };
  shopPanel(root.querySelector<HTMLElement>('[data-shop]')!, host, () => run, (r) => (run = r), () => {
    chips();
    persist(host, run);
  }, initialRelic);
  chips();
  if (initialRelic) {
    const card = root.querySelector<HTMLElement>('.jrcard');
    if (card) {
      card.tabIndex = -1;
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: 'nearest' });
    }
  }
  return new Promise((resolve) => {
    root.addEventListener('click', (event) => {
      if (!(event.target as HTMLElement).closest('[data-close]') && event.target !== root) return;
      root.remove();
      resolve(run);
    });
  });
}

export function restStop(host: JornadaHost, run: JRun): Promise<JRun> {
  return run.mode === 'generic' ? campaignRest(host, run) : storySuppliesStop(host, run);
}

/**
 * Descanso da Campanha: a placa com as duas escolhas em peças de chumbo (ícone, nome e o ganho; o efeito na dica) e a
 * barra da equipe embaixo, com a Ficha, a loja, a árvore e o moveset à mão.
 */
async function campaignRest(host: JornadaHost, run0: JRun): Promise<JRun> {
  let run = run0;
  const P = U.plate;
  const heal = restHeal(run, data);
  const root = show(
    h(
      plateScreen({
        sumi: 'descanso',
        team: plateTeam(host, run, true),
        cls: 'jcp-rest',
        stamp: { kanji: '火', label: J.stopKinds.rest!, tone: 'ink' },
        kicker: J.stopKinds.rest!,
        title: stopName(currentStop(run, data)!),
        body: `<p class="jcp-pick">${P.restPick}</p><div class="jcp-options jrest-choices">
          <button type="button" class="jcp-opt jrest-opt" data-choice="heal"${tip(P.healName, U.restHealTip(heal.hp, heal.chakra))}>${icon('rest')}<b>${P.healName}</b><small>${P.healGain(heal.hp, heal.chakra)}</small></button>
          <span class="jcp-opt-slot" data-train>${restTrainButton(run)}</span></div>`,
        footer: '',
      }),
    ),
  );
  wireHud(root, host, () => run, (r) => (run = r), () => {
    const team = plateTeam(host, run, true);
    root.querySelector('.jcp-side')!.innerHTML = team.side;
    root.querySelector('[data-runbar]')!.innerHTML = team.bar;
    root.querySelector('[data-train]')!.innerHTML = restTrainButton(run);
    persist(host, run);
  });
  const c = await choose<'heal' | 'train'>(root.querySelector<HTMLElement>('.jcp-options')!);
  host.mood('good');
  return rest(run, c, data);
}

/** Treinar no descanso: +1 ponto de talento, ou o ryō dele com a árvore completa. */
function restTrainButton(run: JRun): string {
  const P = U.plate;
  const ryo = data.j.talentTree.completeRyoPerPoint;
  const done = talentTreeComplete(run, data);
  // O corte do Ninja Experiente leva este ponto: a tela avisa antes de trocar a cura por ele.
  if (!done && run.talentCut) return `<button type="button" class="jcp-opt jrest-opt" data-choice="train"${tip(P.trainName, M.trainingCut)}>${icon('scroll')}<b>${P.trainName}</b><small>${P.trainCut}</small></button>`;
  return `<button type="button" class="jcp-opt jrest-opt" data-choice="train"${done ? tip(U.restTrainRyo(ryo), U.restTrainRyoTip(ryo)) : tip(P.trainName, P.trainGain)}>${icon(done ? 'coin' : 'scroll')}<b>${P.trainName}</b><small>${done ? P.trainRyoGain(ryo) : P.trainGain}</small></button>`;
}

async function storySuppliesStop(host: JornadaHost, run: JRun): Promise<JRun> {
  const title = stopName(currentStop(run, data)!);
  const { run: next, gain } = takeStorySupplies(run, data);
  const line = gain ? U.gains.item(J.items[gain.id]!.name, gain.n) : U.storyRules.bagFull;
  await notice(title, line, { place: stopScene(run, data), seal: 'supplies', ...heroFace(host, run) });
  return next;
}

/** Tesouro: o baú da relíquia com um medalhão (relicChest.ts). Sem relíquia para dar, o baú abre vazio. */
export async function treasureStop(host: JornadaHost, run: JRun): Promise<JRun> {
  const title = stopName(currentStop(run, data)!);
  if (run.mode === 'canon') return storySuppliesStop(host, run);
  const root = chestPlate(host, run, title, J.stopKinds.treasure);
  const id = openTreasure(run, data);
  const slot = root.querySelector<HTMLElement>('[data-slot]')!;
  if (!id) {
    slot.innerHTML = `<p class="muted center">${U.treasureEmpty}</p><div class="sticky-cta"><button class="btn primary big" data-choice="ok">${U.continue}</button></div>`;
    await choose(root);
    return leaveStop(run, data);
  }
  host.discoverRelics([id]);
  await relicChest({ slot, options: [id], instant: host.instant(), takeLabel: () => U.continue, takeIdle: U.continue });
  host.mood('good');
  return leaveStop(gainRelic(run, id, data), data);
}

/** Relíquia ganha fora do tesouro (evento, elite): a cena do local com o card revelado, no brilho da raridade. */
export async function relicReveal(title: string, id: string, place: string): Promise<void> {
  const root = show(
    h(
      sceneScreen({
        place,
        title,
        seal: U.sceneSeals.relic!,
        body: relicCard(id, '', 'reveal'),
        footer: `<button class="btn primary big" data-choice="ok">${U.continue}</button>`,
      }),
    ),
  );
  await choose(root);
}

/**
 * Escolha do chefe: o baú laqueado abre e três medalhões sobem em leque (uma pode ser a evolução da inicial, com selo
 * próprio). Tocar marca e mostra o efeito na placa; o Pegar confirma.
 */
export async function bossChoiceScreen(host: JornadaHost, run: JRun): Promise<JRun> {
  const root = run.mode === 'generic' ? chestPlate(host, run, U.bossChoice) : show(h(`<div class="screen jrboss jchest-screen jstaged">${stageBg(run)}<h2>${U.bossChoice}</h2><div data-slot></div></div>`));
  const pick = await relicChest({
    slot: root.querySelector<HTMLElement>('[data-slot]')!,
    options: run.bossChoice!,
    instant: host.instant(),
    takeLabel: U.relicTake,
    takeIdle: U.relicTakeIdle,
  });
  host.mood('good');
  return chooseBossRelic(run, pick, data);
}

// ---------------------------------------------------------------------------
// Placa da Campanha (campaignPlate.ts): vitória, nova tentativa, avisos, descanso, evento e fim da run

/** Tom do carimbo de cada momento: conquista em ouro, derrota e perigo em vermelho, o resto em tinta. */
const STAMP_TONE: Record<string, PlateStamp['tone']> = { victory: 'gold', stage: 'gold', cycle: 'gold', infinite: 'gold', relic: 'gold', retry: 'red', defeat: 'red' };
const plateStamp = (seal: string): PlateStamp => ({ ...U.sceneSeals[seal]!, tone: STAMP_TONE[seal] ?? 'ink' });
const plateFace = (run: JRun) => fighterPortrait(run.hero, portraitSpec(run.hero, run), 'md');

/** O que a vitória deu, linha a linha (a mesma conta do aviso da História, em linhas com ícone e número). */
export function victoryRows(next: JRun, o: Pick<FightOutcome, 'ryo' | 'xp' | 'talent' | 'talentRyo' | 'levelUps'>, boss: boolean): PlateRow[] {
  const P = U.plate;
  const rows: PlateRow[] = [
    { icon: 'coin', strong: `+${o.ryo}`, text: P.ryo },
    { icon: 'sparkle', strong: `+${o.xp}`, text: P.xp },
  ];
  if (o.talent) rows.push({ icon: 'scroll', strong: `+${o.talent}`, text: P.talent(o.talent), tone: 'gold' });
  if (o.talentRyo) rows.push({ icon: 'coin', text: U.talentRyo(o.talentRyo), tone: 'gold' });
  if (o.levelUps) rows.push({ icon: 'medal', strong: P.level(next.level), text: P.levelUp, tone: 'gold' });
  if (next.status === 'inProgress') {
    const rec = afterWinRecovery(next, data);
    rows.push({ icon: 'heart', text: boss ? U.restoredAll : U.recovered(rec.hp, rec.chakra), tone: 'good' });
  }
  return rows;
}

/** O que a tela da vitória conta da luta, além dos ganhos: as rodadas e o que cada um recuperou depois dela. */
export interface FightSummary {
  rounds: number;
  /** Pontos de talento que ficaram, com os do nível, já sem o corte. */
  talent?: number;
  healed: Record<string, { hp: number; chakra: number }>;
}

/** A recuperação real de cada integrante: o que ele tem agora menos o que tinha no fim da luta. */
export function fightSummary(battle: JBattle, next: JRun, before: JRun): FightSummary {
  const healed: FightSummary['healed'] = {};
  for (const r of allyResults(battle)) {
    const now = memberState(next, r.defId, data);
    healed[r.defId] = { hp: Math.max(0, now.hp - Math.max(0, r.hp)), chakra: Math.max(0, now.chakra - r.chakra) };
  }
  return { rounds: battle.round, talent: Math.max(0, next.talentPoints - before.talentPoints), healed };
}

/** O registro da luta na coluna da equipe (PC). No celular, as mesmas linhas ficam no corpo da tela. */
function fightRegister(rows: readonly PlateRow[], summary?: FightSummary): string {
  const P = U.plate;
  const all = [...rows.filter((r) => r.tone !== 'good'), ...(summary ? [{ icon: 'swords', strong: String(summary.rounds), text: P.rounds(summary.rounds) }] : [])];
  return `<section class="jcp-register"><h4>${P.register}</h4><ul role="list">${all
    .map((r) => `<li>${icon(r.icon)}<span>${esc(r.text)}</span>${r.strong ? `<b>${esc(r.strong)}</b>` : ''}</li>`)
    .join('')}</ul></section>`;
}

/**
 * Vitória da Campanha: o que a luta deu e, na elite e no chefe, o baú na mesma tela (como o Espólio do Arcade). No PC,
 * os ganhos ficam no registro, abaixo da equipe, e o baú ocupa o resto. No chefe, a run sai com a relíquia escolhida.
 */
export async function campaignVictory(host: JornadaHost, next: JRun, o: FightOutcome, stop: StopDef, summary?: FightSummary): Promise<JRun> {
  const P = U.plate;
  const kicker = `${stop.kind === 'boss' ? P.bossKicker : stop.kind === 'elite' ? P.eliteKicker : P.fightKicker} · ${stopName(stop)}`;
  const boss = next.bossChoice;
  const options = boss ?? (o.relic ? [o.relic] : []);
  const chest = options.length > 0;
  const rows = victoryRows(next, { ...o, talent: summary?.talent ?? o.talent }, stop.kind === 'boss');
  const notes = Object.fromEntries(
    Object.entries(summary?.healed ?? {}).map(([id, h]) => [id, [...(h.hp ? [P.healedHp(h.hp)] : []), ...(h.chakra ? [P.healedChakra(h.chakra)] : [])].join(' · ')]),
  );
  const team = plateTeam(host, next, false, notes);
  // A vitória sobre o chefe fica salva antes da escolha: fechar o jogo aqui volta direto para a relíquia.
  if (boss) persist(host, keep(next));
  const root = show(
    h(
      plateScreen({
        sumi: 'vitoria',
        team: { ...team, side: `${team.side}${fightRegister(rows, summary)}` },
        cls: `jcp-victory${chest ? ' has-chest' : ''}`,
        stamp: plateStamp('victory'),
        kicker,
        title: U.victoryTitle,
        face: plateFace(next),
        body: `${plateRows(rows)}${chest ? `<h3 class="jcp-sub">${boss ? U.bossChoice : U.eliteRelic}</h3><div class="jcp-chest" data-slot></div>` : `<p class="jcp-line jcp-way">${P.wayOpen}</p>`}`,
        footer: chest ? '' : `<button class="btn primary big" data-choice="ok">${U.continue}</button>`,
      }),
    ),
  );
  wireTeam(root, host, next);
  if (!chest) {
    await choose(root);
    return next;
  }
  if (boss) host.discoverRelics(boss);
  host.mood('good');
  const pick = await relicChest({
    slot: root.querySelector<HTMLElement>('[data-slot]')!,
    options,
    instant: host.instant(),
    takeLabel: boss ? U.relicTake : () => U.continue,
    takeIdle: boss ? U.relicTakeIdle : U.continue,
  });
  return boss ? chooseBossRelic(next, pick, data) : next;
}

/** A equipe ao lado das telas da Campanha fora da luta. Só o descanso deixa mexer na run (`actions`). */
const plateTeam = (host: JornadaHost, run: JRun, actions = false, notes?: Record<string, string>) => ({ side: campaignSidebar(host, run, actions, notes), bar: runBarHtml(host, run, actions) });

/** Nas telas só de consulta, a equipe abre a Ficha sem as ações da run. */
function wireTeam(root: HTMLElement, host: JornadaHost, run: JRun): void {
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-open="sheet"]');
    if (b) void openTeamSheet(host, run, undefined, b.dataset.member);
  });
}

/** A tela do baú na Campanha (tesouro, relíquia do chefe e de evento): o baú entra no `[data-slot]`. */
function chestPlate(host: JornadaHost, run: JRun, title: string, kicker?: string): HTMLElement {
  const root = show(
    h(plateScreen({ sumi: 'reliquia', team: plateTeam(host, run), cls: 'jcp-relic has-chest', stamp: plateStamp('relic'), ...(kicker && kicker !== title ? { kicker } : {}), title, body: '<div class="jcp-chest" data-slot></div>', footer: '' })),
  );
  wireTeam(root, host, run);
  return root;
}

/** Relíquia ganha num evento da Campanha: a placa com o baú de um medalhão. */
async function campaignRelic(host: JornadaHost, run: JRun, title: string, id: string): Promise<void> {
  const root = chestPlate(host, run, title);
  host.mood('good');
  await relicChest({ slot: root.querySelector<HTMLElement>('[data-slot]')!, options: [id], instant: host.instant(), takeLabel: () => U.continue, takeIdle: U.continue });
}

// ---------------------------------------------------------------------------
// Modais

/** O que a cena de aviso mostra além do texto: o local, quem está nela e o selo do momento. */
interface NoticeScene {
  place: string;
  seal: keyof typeof U.sceneSeals;
  face?: string | null;
  faceSpec?: string;
  faceName?: string;
  ownFace?: boolean;
  /** Quantas linhas do começo leem como fala (a lição do teste do sino). */
  lead?: number;
  /** Na Campanha, a run do momento: o aviso usa a composição da Campanha (campaignPlate.ts), não a cena de pergaminho. */
  campaign?: { host: JornadaHost; run: JRun };
  /** Linha pequena acima do título da placa (a parada, o ciclo). */
  kicker?: string;
}

/**
 * Aviso de um momento da run (vitória, lição, estágio concluído, ciclo): a mesma cena dos eventos, com as linhas
 * entrando uma a uma. Uma linha por `\n`.
 */
/** A pintura de cada aviso da Campanha. */
const NOTICE_SUMI: Record<string, Sumi> = { retry: 'derrota', stage: 'estagio', cycle: 'estagio', unknown: 'evento' };

const PEAK_SEALS = new Set<string>(['victory', 'stage', 'cycle']);

export async function notice(title: string, text: string, scene: NoticeScene): Promise<void> {
  if (scene.campaign?.run.mode === 'generic') {
    const { host, run } = scene.campaign;
    const root = show(
      h(
        plateScreen({
          sumi: NOTICE_SUMI[String(scene.seal)] ?? 'evento',
          team: plateTeam(host, run),
          cls: `jcp-${String(scene.seal)}`,
          stamp: plateStamp(String(scene.seal)),
          ...(scene.kicker ? { kicker: scene.kicker } : {}),
          title,
          ...(scene.face ? { face: plateFace(run) } : {}),
          body: plateText(text.split('\n')),
          footer: `<button class="btn primary big" data-choice="ok">${U.continue}</button>`,
        }),
      ),
    );
    wireTeam(root, host, run);
    await choose(root);
    return;
  }
  const seal = U.sceneSeals[scene.seal]!;
  const root = show(
    h(
      sceneScreen({
        place: scene.place,
        face: scene.face ?? null,
        ...(scene.faceSpec ? { faceSpec: scene.faceSpec } : {}),
        ...(scene.faceName ? { faceName: scene.faceName } : {}),
        ...(scene.ownFace ? { ownFace: true } : {}),
        title,
        seal: { ...seal, gold: scene.seal === 'victory' || scene.seal === 'stage' },
        // Vitória, estágio e ciclo são picos: carimbo grande no alto do pergaminho e o título em letreiro.
        ...(PEAK_SEALS.has(String(scene.seal)) ? { cls: 'jc-peak' } : {}),
        body: sceneLines(text.split('\n'), scene.lead ?? 0),
        footer: `<button class="btn primary big" data-choice="ok">${U.continue}</button>`,
      }),
    ),
  );
  await choose(root);
}

/**
 * Fim da run (ou do ciclo). No Caminho Ninja vencido, `next` é o próximo ciclo (já salvo): "Seguir" continua e "Voltar ao
 * início" guarda para depois. Cair a partir do ciclo 2 não é uma derrota comum: a run já foi vencida.
 */
export async function endScreen(host: JornadaHost, run: JRun, next: JRun | null, record: boolean): Promise<'continue' | 'ok'> {
  const won = run.status === 'victory';
  const infinite = run.cycle > 0;
  // Do ciclo 2 em diante, o fim é sempre uma conquista: selo dourado.
  const good = won || infinite;
  const stop = currentStop(run, data);
  host.mood(good ? 'good' : 'bad');
  const title = won ? (infinite ? U.cycleWonTitle(run.cycle + 1) : U.victoryTitle) : infinite ? U.infiniteOverTitle : U.defeatTitle;
  const text = won
    ? run.mode === 'generic'
      ? U.runWonGeneric
      : (U.runWonBy[run.flags.find((f) => f in U.runWonBy) ?? ''] ?? U.runWon)
    : infinite
      ? U.infiniteReached(run.cycle + 1, run.stageIndex + 1, stop ? stopName(stop) : '')
      : (run.mode === 'generic' ? U.runLostGeneric : U.runLost)(stop ? stopName(stop) : '');
  const pct = next ? Math.round((cycleEnemyMult(next, data) - 1) * 100) : 0;
  const buttons = next
    ? `<button class="btn primary big" data-choice="continue"${tip(U.nextCycle(next.cycle + 1), U.nextCycleTip(pct))}>${icon('cycle')} ${U.nextCycle(next.cycle + 1)}</button>
       <button class="btn big" data-choice="ok"${tip(U.home, U.homeSavedTip(next.cycle + 1))}>${U.home}</button>`
    : `<button class="btn primary big" data-choice="ok">${U.home}</button>`;
  const recordChip = record && (infinite || won) && run.mode === 'generic' ? ` <span class="chip jrecord">${icon('medal')} ${U.record}</span>` : '';
  if (run.mode === 'generic') {
    const root = show(
      h(
        plateScreen({
          sumi: good ? 'vitoria' : 'derrota',
          team: plateTeam(host, run),
          cls: `jreport jcp-report ${good ? 'win' : 'lose'}`,
          stamp: plateStamp(won ? 'victory' : infinite ? 'infinite' : 'defeat'),
          kicker: infinite || next ? U.cycle(run.cycle + 1) : stageName(run),
          title,
          face: plateFace(run),
          body: `<p class="jcp-line">${esc(text)}${recordChip}</p>${next ? `<p class="jcp-line jcp-ask">${esc(U.continueAsk)}</p>` : ''}${missionReport(host, run, won)}`,
          footer: buttons,
          sticky: true,
        }),
      ),
    );
    wireTeam(root, host, run);
    await sleep(host.instant() ? 0 : 300);
    return choose<'continue' | 'ok'>(root);
  }
  const root = show(
    h(
      sceneScreen({
        cls: `jreport jc-peak ${good ? 'win' : 'lose'}`,
        place: stopScene(run, data),
        arcArt: arcMedia(stageId(run, data)),
        ...heroFace(host, run),
        title,
        seal: { ...(won ? U.sceneSeals.victory! : infinite ? U.sceneSeals.infinite! : U.sceneSeals.defeat!), gold: good },
        body: `<p>${esc(text)}${recordChip}</p>${next ? `<p>${esc(U.continueAsk)}</p>` : ''}${missionReport(host, run, won)}`,
        footer: buttons,
        stickyFooter: true,
      }),
    ),
  );
  await sleep(host.instant() ? 0 : 300);
  return choose<'continue' | 'ok'>(root);
}

/**
 * Relatório de missão (docs/visual.md#cartões): números, o caminho percorrido (um selo por parada, a derrota marcada),
 * a equipe, as relíquias e os talentos finais. Só lê o que a run já guarda.
 */
function missionReport(host: JornadaHost, run: JRun, won: boolean): string {
  const R = U.report;
  const stat = (n: number | string, label: string, i: number) => `<div class="jreport-stat jreport-line" style="--i:${i}"><b>${n}</b><small>${label}</small></div>`;
  const grid = `<div class="jreport-grid">${stat(`${run.stats.wins}/${run.stats.fights}`, R.wins, 0)}${stat(run.level, R.level, 1)}${stat(run.stats.bestHit || '–', R.bestHit, 2)}</div>`;
  // Caminho: só na História, onde a trilha é fixa. Cada parada é um selo; o da derrota fica vermelho.
  let path = '';
  if (run.mode !== 'generic') {
    const stages = storyStages(run, data);
    const flat = stages.flatMap((st) => st.stops);
    const at = won ? flat.length : stages.slice(0, run.stageIndex).reduce((n, st) => n + st.stops.length, 0) + run.stopIndex;
    path = `<h3 class="jreport-head">${R.path}</h3><ol class="jreport-path" role="list" aria-label="${R.path}">${flat
      // Cada selo com o ícone do tipo da parada (luta, elite, evento, chefe...): 40 ✓ iguais não contavam o caminho.
      .map((st, i) => {
        const name = esc(stopName(st));
        return `<li class="k-${st.kind} ${i < at ? '' : i === at ? 'fell' : 'todo'}"${tip(name, '')}>${i === at ? icon('warning') : icon(STOP_ICONS[st.kind] ?? 'check')}<span class="sr-only">${name}</span></li>`;
      })
      .join('')}</ol>`;
  } else if (run.map && (run.path.length || run.nodeId)) {
    // Campanha: a rota do estágio em que a run parou, um losango por nó. `path` só tem os nós vencidos: o da queda (e o
    // chefe da vitória) é o `nodeId`. Abandonar no mapa não tem nó aberto, e nada fica vermelho.
    const nodes = [...run.path, ...(run.nodeId && !run.path.includes(run.nodeId) ? [run.nodeId] : [])].map((id) => run.map!.nodes.find((n) => n.id === id)).filter((n): n is NonNullable<typeof n> => Boolean(n));
    const fellAt = won || !run.nodeId ? -1 : nodes.length - 1;
    const label = U.plate.route(stageName(run));
    path = `<h3 class="jreport-head">${esc(label)}</h3><ol class="jreport-path jcp-route" role="list" aria-label="${esc(label)}">${nodes
      .map((n, i) => {
        const name = esc(i === fellAt ? `${nodeKindName(n.kind)} · ${U.plate.routeFell}` : nodeKindName(n.kind));
        const mark = i === fellAt ? icon('warning') : n.kind === 'unknown' ? '<b class="jq" aria-hidden="true">?</b>' : icon(STOP_ICONS[n.kind] ?? 'check');
        return `<li class="k-${n.kind}${i === fellAt ? ' fell' : ''}"${tip(name, '')}>${mark}<span class="sr-only">${name}</span></li>`;
      })
      .join('')}</ol>`;
  }
  const team = membersSeen(run, data);
  const members = `<h3 class="jreport-head">${R.team}</h3><ul class="jreport-team">${team
    .map((id) => `<li class="${(run.members[id]?.hp ?? 1) <= 0 ? 'down' : ''}">${fighterPortrait(id, portraitSpec(id, run), 'sm')}${esc(heroNameOf(host, run, id))}</li>`)
    .join('')}</ul>`;
  const relics = run.relics.length ? `<h3 class="jreport-head">${R.relics}</h3><div class="jreport-relics">${run.relics.map((id) => relicSlot(id, 'span')).join('')}</div>` : '';
  const finals = data.talents.filter((t) => t.capstone && run.talents.includes(t.id));
  const finalsHtml = finals.length ? `<h3 class="jreport-head">${R.finals}</h3><ul class="jreport-finals">${finals.map((t) => `<li>${esc(J.talents.list[t.id]?.name ?? t.id)}</li>`).join('')}</ul>` : '';
  return `${grid}${path}${members}${relics}${finalsHtml}`;
}

const heroNameOf = (host: JornadaHost, run: JRun, id: string) => (id === run.hero ? (run.mode === 'generic' ? heroLabel(id, host.playerName()) : (J.names[id] ?? id)) : memberLabel(run, id, host.playerName()));
