// Modo Jornada no protótipo (docs/jornada/): início, trilha da História, paradas, talentos, moveset e
// relíquias. As regras ficam em src/core/jornada; aqui só a interface. A run salva a cada parada.
import { eventOptions, type EventEffect } from '../../src/core/jornada/events';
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
  fightTeam,
  finishFight,
  gainRelic,
  genericStage,
  leaveStop,
  memberSheet,
  memberState,
  newGenericRun,
  newRandomGenericRun,
  openGenericClasses,
  drewRandomly,
  newRun,
  nextFightTeam,
  nodeChoices,
  openTreasure,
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
  xpToNext,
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
  needsCore,
} from '../../src/core/jornada/run';
import { reachableFrom, type MapNode } from '../../src/core/jornada/map';
import type { Element } from '../../src/core/types';
import { ELEMENT_COLORS } from '../tips';
import { isFight, type StopDef } from '../../src/core/jornada/trail';
import { jornadaData as data } from '../../src/data/jornada';
import { newJornadaAchievements } from '../../src/data/jornada/achievements';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { loadJornada, saveJornada } from '../../src/state/jornadaSave';
import { loadJornadaRuns, storyArcsCleared, type JornadaRunRecord } from '../../src/state/jornadaRuns';
import { arcMedia, fighterPortrait, icon, sceneFx, sceneMedia, sceneVars } from '../art';
import { createStoryCover, enableStoryArcPreview, type StoryCoverFace } from './storyCover';
import { choose, confirmDialog, esc, h, openDialog, show, sleep } from '../dom';
import { tip } from '../tooltip';
import { achievementIcon } from '../achievementIcons';
import { forgetLiveBattle, heroLabel, jornadaBattle, memberLabel, techName } from './battle';
import { movesetScreen } from './moveset';
import { openJornadaSheet } from './sheet';
import type { JornadaHost } from './host';
import { playMinigame } from './minigames';
import { minigameBonus } from '../../src/core/jornada/minigames';
import { themeOf, themeStyle } from './theme';
import { chestClosed, chestOpen, isEvolution, markRelicsSeen, relicBar, relicCard, relicName, relicSlot, relicsModal, relicTier } from './relics';
import { inkWipe, stampChoice } from './motion';
import { sceneLines, scenePortrait, sceneScreen } from './scene';
import { relicIcon } from './relicIcons';
import { coreChoiceScreen, talentTreeScreen } from './talentTree';
import { foldAttrs, foldButton, installFolds } from './fold';
import { prefersStill, WIDE } from '../layout';
import { modeCard, modeCoverBackground } from '../modeCard';
import { mountCarousel } from '../carousel.cjs';

const J = S.jornada;
const U = J.ui;
const G = J.genericStart;
const M = J.map;

const STOP_ICONS: Record<string, string> = {
  story: 'scroll',
  fight: 'swords',
  elite: 'warning',
  boss: 'intent',
  event: 'focus',
  rest: 'rest',
  treasure: 'chest',
};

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
    else if (e.kind === 'talent') out.push({ icon: 'scroll', text: G.talent(e.n) });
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
  if (before.hero === after.hero) {
    const known = new Set(heroKnown(before, data));
    for (const id of heroKnown(after, data)) if (!known.has(id)) out.push({ icon: 'scroll', text: G.learn(techName(id)) });
  }
  return out.length ? out : [{ icon: 'sparkle', text: G.nothing }];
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
    host.setSheet(() => live && openJornadaSheet(host, live));
    let shownStage = run.stageIndex;
    while (run.status === 'inProgress') {
      persist(host, keep(run));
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
        await notice(U.stageClear(J.stages[prev] ?? ''), stageName(run), { place: stageScene(run, data), seal: 'stage', ...heroFace(host, run) });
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
    await notice(U.cycle(run.cycle + 1), U.cycleStartText(cyclePct(run)), { place: stageScene(run, data), seal: 'cycle', ...heroFace(host, run) });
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

export async function entryScreen(host: JornadaHost, saved: JRun | null): Promise<'continue' | 'story' | 'path' | 'back'> {
  const hero = sceneMedia('jornada');
  const quote = J.start.quotes[Math.floor(Math.random() * J.start.quotes.length)]!;
  const root = show(
    h(`<div class="screen gate jgate">
      <div class="gate-main">
        <div class="gate-banner">
          <header class="gate-head">
            <h1 class="logo jlogo"><span class="l1">${J.start.logoTop}</span><span class="l2">${J.start.title}</span></h1>
          </header>
          <div class="gate-hero" aria-hidden="true">${hero ?? ''}${hero ? sceneFx() : ''}</div>
          <blockquote class="parchment gate-quote"><p>${quote.text}</p><cite>${quote.by}</cite></blockquote>
        </div>
        <nav class="gate-modes">
          ${modeCard({ id: 'story', art: arcFan(), artVars: '--ratio:1.25', seal: '史', name: J.start.storyName, desc: J.start.storyDesc, cta: J.start.storyCta })}
          ${modeCard({ id: 'path', art: sceneMedia('modo-caminho') ?? fighterPortrait('commonNinja', 'ninja:common', 'lg'), artVars: sceneVars('modo-caminho'), seal: '道', name: G.title, desc: G.desc, cta: J.start.pathCta })}
        </nav>
        <button class="btn small jstart-back" data-choice="back">${J.start.back}</button>
      </div>
      <aside class="gate-aside">
        ${saved ? progressCard(saved) : ''}
        ${recentSection(host)}
      </aside>
    </div>`),
  );
  return choose<'continue' | 'story' | 'path' | 'back'>(root);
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
  const hero = sceneMedia(art);
  return `<div class="gate-banner">
      <header class="gate-head"><h1 class="logo jlogo"><span class="l1">${J.start.logoTop}</span><span class="l2">${name}</span></h1>${subtitle}</header>
      <div class="gate-hero" aria-hidden="true">${hero ?? ''}${hero ? sceneFx() : ''}</div>
    </div>`;
}

/** Os arcos da História em leque, como arte do card Modo História. */
function arcFan(): string {
  const arts = data.stages.map((s) => arcMedia(s.id)).filter(Boolean);
  if (!arts.length) return fighterPortrait('naruto', 'ninja:naruto', 'lg');
  return `<span class="jarc-fan">${arts.map((a, i) => `<span class="jarc-fan-i art-frame" style="--i:${i}">${a}</span>`).join('')}</span>`;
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
  return `<article class="parchment mode-card mode-card--cover campaign-carousel-card" data-campaign-cover="${run.difficulty}">
    <div class="mode-body">
      <section class="game-carousel campaign-carousel" aria-label="Opções de ${esc(difficulty)}" aria-roledescription="carrossel" tabindex="0">
        <div class="game-carousel__viewport">
          <div class="game-carousel__slide" role="group" aria-label="Partida salva" aria-roledescription="slide" data-slide="saved">
            <div class="mode-cover-face campaign-continue">
              <span class="mode-cover-art art-frame" aria-hidden="true">${modeCoverBackground('campaign', run.difficulty === 'expert')}</span>
              <span class="mode-cover-note">${esc(difficulty)}</span>
              <div class="campaign-progress-chapter">
                <p class="campaign-progress-class"${cls.element ? ` style="--c:${ELEMENT_COLORS[cls.element]}"` : ''}><span class="sr-only">${G.runClassTitle}: </span>${cls.element ? icon(cls.element) : ''}<span>${esc(cls.label)}</span></p>
                <small>${J.start.chapter}</small><b>${esc(chapter)}</b><p>${stage}${run.cycle > 0 ? ` · ${U.cycle(run.cycle + 1)}` : ''}</p>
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
  const need = xpToNext(run.level, data);
  const bag = (['hpKit', 'chakraKit', 'reviveKit'] as const).filter((id) => run.bag[id] > 0).map((id) => `${J.items[id]!.name} ×${run.bag[id]}`);
  return `<section class="card jhud">
    <div class="jhud-top">${fighterPortrait(run.hero, portraitSpec(run.hero, run), 'sm')}<b>${heroName(host, run)}</b>
      <span class="chip lvl-chip">${U.level(run.level)}</span><span class="chip">${icon('coin')} ${U.ryo(run.ryo)}</span>
      ${run.willOfFire ? `<span class="chip jin">${icon('willOfFire')} ${run.willOfFire}</span>` : ''}</div>
    <div class="bar bar-xp"><div class="fill" style="width:${Math.min(100, (run.xp / need) * 100)}%"></div><span>${U.xp(run.xp, need)}</span></div>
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
      <button class="btn small jhud-shop" data-open="shop"${tip(U.shopBtn, U.shopTip)}>${icon('tag')} ${U.shopBtn}</button>
    </div>
    <div class="jhud-extra"${foldAttrs('extras')}>${foldButton('extras')}<h4 class="jfold-title">${U.extrasTitle}</h4>
      ${relicBar(run)}
      ${bag.length ? `<p class="muted small">${U.bagTitle}: ${bag.join(' · ')}</p>` : ''}</div>
  </section>`;
}

function trail(run: JRun): string {
  const stage = currentStage(run, data);
  // História: o painel mostra a arte do arco (SCENE_ART), com o número e o nome; sem arte, o cenário desenhado do local.
  const art = sceneMedia(`arco-${stage.id}`);
  const arc = art
    ? `<figure class="jtrail-art art-frame" data-arc="${stage.id}" aria-hidden="true">${art}${sceneFx()}<figcaption><span class="seal">${ARC_NUMERALS[run.stageIndex] ?? run.stageIndex + 1}</span>${J.stages[stage.id] ?? ''}</figcaption></figure>`
    : '';
  return `<div class="jtrail-scene ${art ? 'jtrail-arc' : 'jscene'} scene-${stopScene(run, data)}">${arc}<ol class="jtrail">${stage.stops
    .map((s, i) => {
      const state = i < run.stopIndex ? 'done' : i === run.stopIndex ? 'here' : 'next';
      const mark = state === 'here' ? `<span class="jstop-hero">${fighterPortrait(run.hero, portraitSpec(run.hero, run), 'sm')}</span>` : `<span class="jstop-ico">${state === 'done' ? icon('check') : icon(STOP_ICONS[s.kind]!)}</span>`;
      return `<li class="jstop ${state} k-${s.kind}">${mark}
        <span class="jstop-txt"><b>${stopName(s)}</b><small class="jstop-kind">${J.stopKinds[s.kind]}</small></span></li>`;
    })
    .join('')}</ol></div>`;
}

function trailLegend(): string {
  return `<details class="jlegend"><summary>${U.legend}</summary><ul>${Object.keys(J.stopKinds)
    .map((k) => `<li>${icon(STOP_ICONS[k]!)} <b>${J.stopKinds[k]}</b> · ${J.stopKindDesc[k]}</li>`)
    .join('')}</ul></details>`;
}

// ---------------------------------------------------------------------------
// Painéis do widescreen (docs/visual.md, "Celular e desktop"): o que vem pela frente, dicas e a loja ao lado.
// Abaixo da faixa WIDE (../layout) o CSS esconde a próxima parada e a dica; a loja embutida nem é montada.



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
    H.downed(pct(r.downedAllyReturnPct)),
    H.recovery(rec.hp, rec.chakra),
    H.elite,
    H.restStop,
    U.shopPriceRule(pct(data.j.shop.perStage)),
    H.moveset,
    H.tooltips,
  ];
  // Muda a cada parada, sem sortear: estágio e posição escolhem a frase.
  return all[(run.stageIndex * 5 + salt) % all.length]!;
}

function hintCard(run: JRun, salt: number): string {
  return `<section class="parchment jhint"${foldAttrs('hint')}>${foldButton('hint')}<h3>${icon('scroll')} ${U.hintTitle}</h3><p>${hintText(run, salt)}</p></section>`;
}

/** Próxima parada da História: quem espera na luta (ou o que é a parada) e as seguintes. */
function trailNext(run: JRun, stop: StopDef): string {
  let body: string;
  if (isFight(stop)) {
    const foes = battleSetup(run, data).enemies;
    const goal = goalText(stop);
    body = `<ul class="jnext-foes">${foes
      .map((f) => {
        const id = f.defId!;
        const def = data.enemies[id]!;
        const el = def.element ? `${icon(def.element)} ${S.elements[def.element]}` : '';
        const ai = J.ai[def.ai];
        return `<li>${fighterPortrait(id, def.portrait, 'sm')}<span><b>${J.names[id] ?? id}</b><small>${U.foeLine(el, f.maxHp)}</small>${ai ? `<small class="muted">${ai}</small>` : ''}</span></li>`;
      })
      .join('')}</ul>${goal ? `<p class="jnext-goal">${esc(goal)}</p>` : ''}`;
  } else body = `<p class="muted small">${J.stopKindDesc[stop.kind] ?? ''}</p>`;
  const after = currentStage(run, data).stops.slice(run.stopIndex + 1, run.stopIndex + 4);
  return `<section class="parchment jnext"${foldAttrs('next')}>${foldButton('next')}
    <h3>${U.nextTitle}</h3>
    <div class="jnext-stop k-${stop.kind}">${icon(STOP_ICONS[stop.kind]!)}<span><b>${stopName(stop)}</b><small>${J.stopKinds[stop.kind]}</small></span></div>
    ${body}
    ${after.length ? `<h4>${U.afterTitle}</h4><ol class="jnext-list">${after.map((s) => `<li class="k-${s.kind}">${icon(STOP_ICONS[s.kind]!)}<span>${stopName(s)}<small>${J.stopKinds[s.kind]}</small></span></li>`).join('')}</ol>` : ''}
  </section>`;
}

/** Caminho Ninja: os tipos de nó que dá para escolher agora. */
function mapNext(run: JRun): string {
  const kinds = [...new Set(nodeChoices(run).map((n) => n.kind))];
  return `<section class="card jnext"${foldAttrs('paths')}>${foldButton('paths')}<h3>${U.openPaths}</h3><ul class="jnext-list">${kinds
    .map((k) => `<li class="k-${k}">${k === 'unknown' ? '<b class="jq">?</b>' : icon(NODE_ICONS[k]!)}<span>${nodeKindName(k)}<small>${nodeKindDesc(k)}</small></span></li>`)
    .join('')}</ul></section>`;
}

/**
 * Miolo da loja: prateleira de relíquias, bolsa, treino e tratamento. Serve à tela cheia (celular, botão Loja)
 * e ao painel fixo do widescreen; as regras são as mesmas (`shopOffer`, `canBuy`, `buy`). Devolve o redesenho.
 */
function shopPanel(el: HTMLElement, host: JornadaHost, get: () => JRun, set: (r: JRun) => void, onBuy: () => void): () => void {
  const first = shopOffer(get(), data);
  host.discoverRelics(first.relics.map((r) => r.id));
  let shelfPick: string | undefined = first.relics.find((r) => !get().relics.includes(r.id))?.id ?? first.relics[0]?.id;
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
      ${talentTreeComplete(run, data) ? '' : `<div class="jrelic"><span class="jrelic-ico">${icon('scroll')}</span><span class="jrelic-txt"><b>${U.training}</b></span>${btn({ kind: 'training', price: offer.training }, 't')}</div>`}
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
  return render;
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

/**
 * Loja fixa na coluna da build, só no widescreen. Montar abre a loja (`openShop` grava a prateleira e as relíquias
 * contam como vistas), por isso ela só existe quando aparece de fato e some se a janela estreitar.
 * Devolve a função que redesenha a loja quando a run muda por fora (talentos, moveset).
 */
function dockShop(root: HTMLElement, host: JornadaHost, get: () => JRun, set: (r: JRun) => void, changed: () => void): () => void {
  const dock = root.querySelector<HTMLElement>('[data-shop-dock]');
  if (!dock) return () => {};
  const mq = window.matchMedia(WIDE);
  let redraw: (() => void) | null = null;
  const chip = () => {
    const c = dock.querySelector<HTMLElement>('[data-inflation]');
    if (c) inflationChip(c, get());
  };
  const sync = () => {
    if (!root.isConnected) return mq.removeEventListener('change', sync);
    if (mq.matches && !redraw) {
      set(keep(openShop(get(), data)));
      persist(host, get());
      dock.innerHTML = `${foldButton('shop')}<h3 class="jdock-title">${icon('tag')} ${U.shopTitle} <span class="chip" data-inflation></span></h3><div data-shop></div>`;
      dock.hidden = false;
      redraw = shopPanel(dock.querySelector<HTMLElement>('[data-shop]')!, host, get, set, () => {
        chip();
        changed();
      });
      chip();
    } else if (!mq.matches && redraw) {
      dock.hidden = true;
      dock.innerHTML = '';
      redraw = null;
    }
  };
  mq.addEventListener('change', sync);
  sync();
  return () => {
    redraw?.();
    chip();
  };
}

/** Botões do HUD (talentos, moveset, relíquias) funcionam em qualquer tela que mostre o HUD. */
function wireHud(root: HTMLElement, host: JornadaHost, get: () => JRun, set0: (r: JRun) => void, refresh: () => void) {
  const set = (r: JRun) => set0(keep(r));
  root.addEventListener('click', async (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-open]');
    if (!b) return;
    const kind = b.dataset.open;
    if (kind === 'sheet') return openJornadaSheet(host, get());
    if (kind === 'talents') set(await talentTreeScreen(host, get(), heroName(host, get())));
    else if (kind === 'moveset') set(await movesetScreen(get()));
    else if (kind === 'shop') set(await shopScreen(host, get()));
    else relicsModal(get(), b.dataset.relic);
    refresh();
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
  // Rascunho de talentos: o núcleo se escolhe antes da primeira parada.
  if (needsCore(run)) return coreChoiceScreen(run);
  if (run.bossChoice) {
    host.discoverRelics(run.bossChoice);
    return bossChoiceScreen(run);
  }
  if (run.mode === 'generic') {
    // No mapa, o resultado da última escolha vira um aviso curto (a faixa é da trilha e da tela de evento).
    for (const g of pendingGains.splice(0)) host.notify(g.text, g.icon);
    if (choosingNode(run)) return mapScreen(host, run);
    const stop = currentStop(run, data)!;
    const node = run.map!.nodes.find((n) => n.id === run.nodeId)!;
    if (node.kind === 'unknown') await notice(M.unknown, M.became(J.stopKinds[stop.kind] ?? stop.kind), { place: stageScene(run, data), seal: 'unknown' });
    return runStop(host, run, stop);
  }
  const stop = currentStop(run, data)!;
  let cur = run;
  const team = isFight(stop) ? fightTeam(run, stop, data) : [];
  const teamLine = isFight(stop)
    ? `<p class="jteam">${[run.hero, ...team].map((id) => fighterPortrait(id, portraitSpec(id), 'sm')).join('')}<span class="muted small">${team.length ? team.map((id) => esc(memberLabel(run, id, host.playerName()))).join(', ') : U.solo}</span></p>`
    : '';
  // Colunas: build (HUD e loja) | trilha | o que vem (próxima parada, dica, seguir). No celular as colunas se desfazem.
  const root = show(
    h(`<div class="screen jtrail-screen">
      ${stageTitle(run, 'data-choice="abandon"', '', gainsStrip())}
      <div class="jcol jcol-l"><div data-hud>${hud(host, cur)}</div><section class="parchment jshop-dock" data-shop-dock hidden${foldAttrs('shop')}></section></div>
      ${trail(cur)}
      <div class="jcol jcol-r">${trailNext(cur, stop)}${hintCard(cur, cur.stopIndex)}${trailLegend()}
        <div class="sticky-cta">${teamLine}<button class="btn primary big" data-choice="go">${icon(STOP_ICONS[stop.kind]!)} ${U.go(stopName(stop))}</button></div></div>
    </div>`),
  );
  const refreshHud = () => {
    root.querySelector('[data-hud]')!.innerHTML = hud(host, cur);
    persist(host, cur);
  };
  const redrawShop = dockShop(root, host, () => cur, (r) => (cur = r), refreshHud);
  wireHud(root, host, () => cur, (r) => (cur = r), () => {
    refreshHud();
    redrawShop();
  });
  for (;;) {
    const c = await choose<'go' | 'abandon'>(root);
    if (c === 'go') break;
    if (await confirmDialog(U.abandonConfirm, U.abandonYes, U.keepPlaying)) return { ...cur, status: 'defeat' };
  }
  return runStop(host, cur, stop);
}

/**
 * Título do estágio acima da trilha ou da carta: "Estágio n/t", o nome em destaque, o pedido da tela (no mapa)
 * e, à direita, ciclo, dificuldade e o Abandonar discreto. `abandon` é o atributo do botão em cada tela.
 */
function stageTitle(run: JRun, abandon: string, prompt = '', below = ''): string {
  return `<div class="jstage-title">
    <div class="jstage-name"><small>${J.stageOf(run.stageIndex + 1, stageCount(run, data))}</small><h2>${stageName(run)}</h2>${prompt ? `<p class="jb-prompt">${prompt}</p>` : ''}</div>
    <div class="jstage-meta">${cycleChip(run)}<span class="chip diff-${run.difficulty}">${S.difficulty[run.difficulty].name}</span>
      <button class="btn small jgiveup" ${abandon}${tip(U.abandon, J.battle.giveUpDesc)}>${icon('warning')} ${U.abandon}</button></div>
  ${below}</div>`;
}

/** Card "Sua run" da coluna do que vem (widescreen): só números que a run já guarda. */
function runCard(run: JRun): string {
  const R = U.runRows;
  const rec = afterWinRecovery(run, data);
  const rows: [string, string][] = [
    [R.progress, `${Math.round(journeyProgress(run, data) * 100)}%`],
    [R.wins, `${run.stats.wins}/${run.stats.fights}`],
    [R.bestHit, String(run.stats.bestHit)],
    [R.alliesLost, String(run.stats.alliesLost)],
    [R.relics, String(run.relics.length)],
    [R.purchases, String(run.shopPurchases ?? 0)],
    [R.recovery, U.recoveryShort(rec.hp, rec.chakra)],
  ];
  if (run.cycle > 0) rows.push([R.cycle, String(run.cycle + 1)]);
  return `<section class="card jnext jrun"${foldAttrs('run')}>${foldButton('run')}<h3>${U.runTitle}</h3><dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl></section>`;
}

// ---------------------------------------------------------------------------
// Mapa ramificado (Caminho Ninja)

const NODE_ICONS: Record<string, string> = { ...STOP_ICONS };
const nodeKindName = (k: string) => (k === 'unknown' ? M.unknown : (J.stopKinds[k] ?? k));
const nodeKindDesc = (k: string) => (k === 'unknown' ? M.unknownDesc : (J.stopKindDesc[k] ?? ''));

/** Deslocamento fixo de cada nó (pelo id, sem sortear): o mapa não parece uma grade. */
function nodeJitter(id: string): { x: number; y: number } {
  let h = 7;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return { x: ((h & 0xff) / 255 - 0.5) * 7, y: (((h >> 8) & 0xff) / 255 - 0.5) * 16 };
}

function mapHud(host: JornadaHost, run: JRun): string {
  const state = memberState(run, run.hero, data);
  const sheet = memberSheet(run, run.hero, data);
  const stat = (symbol: string, label: string, value: string) =>
    `<span>${icon(symbol)}<span><small>${label}</small><b>${value}</b></span></span>`;
  return `<button class="compact-status" type="button" data-toggle-build aria-controls="map-build" aria-expanded="false">
    ${stat('heart', 'Vida', state.hp + '/' + sheet.maxHp)}${stat('ninjutsu', 'Chakra', state.chakra + '/' + sheet.maxChakra)}${stat('coin', 'Ryō', String(run.ryo))}
    <span class="expand-build">${icon('scroll')} Ficha ${icon('chevron')}</span></button><div id="map-build">${hud(host, run)}</div>`;
}

/** Numera da esquerda para a direita. Destinos do mesmo tipo levam o mesmo número no mapa e no botão. */
function mapChoices(nodes: MapNode[], routeNumbers: Map<string, number>): string {
  const buttons = nodes.map((node, index) => {
    const label = nodeKindName(node.kind);
    const number = routeNumbers.get(node.id);
    const symbol = node.kind === 'unknown' ? '<b>?</b>' : icon(NODE_ICONS[node.kind]!);
    return `<button type="button" class="btn primary map-destination" data-node="${node.id}" aria-label="${label}, rota ${index + 1}">${symbol} ${label}${number ? ' · ' + number : ''}</button>`;
  });
  return `<nav class="map-destinations" aria-label="${M.choose}">${buttons.join('')}</nav>`;
}

/** Mapa do estágio: de baixo para cima, chefe no topo, rota feita em pincelada e o herói na posição atual. */
function mapView(run: JRun, hudHtml: string): string {
  const map = run.map!;
  const destinations = nodeChoices(run).slice().sort((a, b) => a.col - b.col);
  const choices = new Set(destinations.map((node) => node.id));
  const routeNumbers = new Map<string, number>();
  destinations.forEach((node, i) => {
    if (destinations.some((other) => other.kind === node.kind && other.id !== node.id)) routeNumbers.set(node.id, i + 1);
  });
  const done = new Set(run.path);
  const ahead = reachableFrom(map, [...choices]);
  // Posições em % do campo interno da carta (.jmap-field, com margem para o chefe, a rosa e o herói não tocarem a
  // borda). O tremor de cada nó era em px numa linha de 74px; aqui vira fração da linha.
  const rowPct = 100 / map.rows;
  const pos = (n: MapNode) => {
    const j = n.kind === 'boss' ? { x: 0, y: 0 } : nodeJitter(n.id);
    // O chefe (retrato grande) sobe para a margem de cima, longe da linha de baixo.
    const lift = n.kind === 'boss' ? 0.15 : 0.5;
    return { x: ((n.col + 0.5) / map.cols) * 100 + j.x, y: (map.rows - 1 - n.row + lift + j.y / 74) * rowPct };
  };
  const fmt = (v: number) => v.toFixed(2);
  const byId = new Map(map.nodes.map((n) => [n.id, n]));
  const last = run.path.at(-1) ?? null;
  const walked = new Set(run.path.slice(1).map((id, i) => `${run.path[i]}>${id}`));
  const paths = map.nodes
    .flatMap((n) =>
      n.next.map((id) => {
        const m = byId.get(id)!;
        const a = pos(n);
        const b = pos(m);
        const midY = (a.y + b.y) / 2;
        const cls = walked.has(`${n.id}>${id}`) ? 'walked' : n.id === last && choices.has(id) ? 'open' : ahead.has(n.id) && ahead.has(id) ? 'ahead' : 'dead';
        return `<path class="${cls}" d="M${fmt(a.x)} ${fmt(a.y)}C${fmt(a.x)} ${fmt(midY)} ${fmt(b.x)} ${fmt(midY)} ${fmt(b.x)} ${fmt(b.y)}"/>`;
      }),
    )
    .join('');
  const boss = genericStage(run, data).bosses[run.bossPlan[run.stageIndex] ?? 0]!;
  const nodes = map.nodes
    .map((n) => {
      const st = done.has(n.id) ? 'done' : choices.has(n.id) ? 'choice' : ahead.has(n.id) ? 'ahead' : 'dead';
      const inner = n.kind === 'boss' ? fighterPortrait(boss[0]!, data.enemies[boss[0]!]!.portrait, 'sm') : done.has(n.id) ? icon('check') : n.kind === 'unknown' ? '<b class="jq">?</b>' : icon(NODE_ICONS[n.kind]!);
      const p = pos(n);
      // O conteúdo é só ícone (ou "?"): o nome do tipo de parada vai no rótulo, com o chefe quando é ele.
      const label = n.kind === 'boss' ? `${nodeKindName(n.kind)}: ${boss.map((id) => J.names[id] ?? id).join(' e ')}` : nodeKindName(n.kind);
      const number = routeNumbers.get(n.id);
      return `<button class="jnode-map k-${n.kind} ${st}" style="left:${fmt(p.x)}%;top:${fmt(p.y)}%" data-node="${n.id}" aria-label="${esc(label)}${number ? ', rota ' + number : ''}" ${st === 'choice' ? '' : 'aria-disabled="true"'}${tip(nodeKindName(n.kind), nodeKindDesc(n.kind))}>${inner}${number ? `<small class="route-number" aria-hidden="true">${number}</small>` : ''}</button>`;
    })
    .join('');
  // O herói fica no último nó feito; antes da primeira escolha, embaixo do mapa.
  const here = last ? pos(byId.get(last)!) : { x: 50, y: 100 };
  const legend = ['fight', 'elite', 'unknown', 'rest', 'treasure', 'boss']
    .map((k) => `<span class="jlegend-chip k-${k}"${tip(nodeKindName(k), nodeKindDesc(k))}>${k === 'unknown' ? '<b class="jq">?</b>' : icon(NODE_ICONS[k]!)}${nodeKindName(k)}</span>`)
    .join('');
  // Colunas: build (HUD e loja) | título, carta e legenda | o que vem (chefe, caminhos, sua run, dica).
  // No celular as colunas se desfazem e o CSS refaz a ordem: título, HUD, chefe, carta, legenda.
  return `${stageTitle(run, 'data-abandon', M.choose)}
    <div class="jcol jcol-l"><div data-hud>${hudHtml}</div><section class="card jshop-dock" data-shop-dock hidden${foldAttrs('shop')}></section></div>
    <div class="jcol jcol-r"><div class="jmap-boss">${fighterPortrait(boss[0]!, data.enemies[boss[0]!]!.portrait, 'sm')}<span><small>${M.bossLabel}</small><b>${boss.map((id) => J.names[id] ?? id).join(' e ')}</b></span></div>
      ${mapNext(run)}${runCard(run)}${hintCard(run, run.path.length)}</div>
    <div class="jtrail-map"><div class="jmap jscene scene-${stageScene(run, data)}" style="--rows:${map.rows}"><div class="jmap-field">
      <svg class="jmap-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>${nodes}
      <span class="jmap-hero" style="left:${fmt(here.x)}%;top:${fmt(here.y)}%" aria-hidden="true">${fighterPortrait(run.hero, portraitSpec(run.hero, run), 'sm')}</span>
    </div></div></div>
    <div class="jlegend-chips" aria-label="${U.legend}">${legend}</div>${mapChoices(destinations, routeNumbers)}`;
}

export async function mapScreen(host: JornadaHost, run: JRun): Promise<JRun> {
  let cur = run;
  const root = show(
    h(`<div class="screen jtrail-screen jmap-screen">
      ${mapView(cur, mapHud(host, cur))}
    </div>`),
  );
  const refreshHud = () => {
    root.querySelector('[data-hud]')!.innerHTML = mapHud(host, cur);
    root.querySelector('[data-toggle-build]')?.setAttribute('aria-expanded', String(root.classList.contains('build-expanded')));
    persist(host, cur);
  };
  const redrawShop = dockShop(root, host, () => cur, (r) => (cur = r), refreshHud);
  wireHud(root, host, () => cur, (r) => (cur = r), () => {
    refreshHud();
    redrawShop();
  });
  return new Promise((resolve) => {
    root.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-abandon]')) {
        void confirmDialog(U.abandonConfirm, U.abandonYes, U.keepPlaying).then((yes) => yes && resolve({ ...cur, status: 'defeat' }));
        return;
      }
      const toggle = t.closest('[data-toggle-build]');
      if (toggle) {
        toggle.setAttribute('aria-expanded', String(root.classList.toggle('build-expanded')));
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
      await notice(J.battle.lost, U.retry, { place: stopScene(run, data), seal: 'retry', ...heroFace(host, run) });
      run = next;
      continue;
    }
    if (outcome.won) {
      const lines = [U.rewards(outcome.ryo, outcome.xp, outcome.talent)];
      if (outcome.talentRyo) lines.push(U.talentRyo(outcome.talentRyo));
      if (next.status === 'inProgress') lines.push(stop.kind === 'boss' ? U.restoredAll : U.recovered(afterWinRecovery(next, data).hp, afterWinRecovery(next, data).chakra));
      if (outcome.levelUps) lines.push(U.levelUp(next.level, outcome.talentRyo > 0));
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
    // A cena: o local da parada no quadro, quem está nela e o texto no pergaminho (docs/visual.md#cena-narrativa).
    const root = show(
      h(
        sceneScreen({
          cls: onRooftop ? 'jevent team-seven' : 'jevent',
          chapter: onRooftop ? stageName(run) : undefined,
          chapterSeal: onRooftop ? ARC_NUMERALS[run.stageIndex] : undefined,
          above: gainsStrip(),
          place: stopScene(run, data),
          arcArt: onRooftop ? null : arcMedia(stageId(run, data)),
          face: def.face ?? null,
          ...(def.face === run.hero ? heroFace(host, run) : {}),
          title: txt.title,
          seal: U.sceneSeals[category]!,
          body: `<p>${txt.text}</p>`,
          footer: `<div class="joptions">${eventOptions(def, run.flags, run.ryo)
            .map((o) => `<button class="btn big" data-choice="${o.id}">${o.minigame ? `${icon('card')} ` : ''}${txt.options[o.id] ?? (o.id === 'continue' ? U.continueScene : o.id)}</button>`)
            .join('')}</div><div data-slot></div>`,
        }),
      ),
    );
    // Um evento emendado no outro entra com a pincelada de tinta (a troca seca parecia a mesma tela).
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
 * Fundo das paradas e recompensas no PC (descanso, tesouro, relíquia de história, escolha do chefe): o local da parada
 * atrás do conteúdo, como na cena (styles/jornada-scene.css, `.jstaged`). No celular não aparece.
 */
/** Fundo das paradas: a arte do arco atual, como na trilha; sem ela, o cenário desenhado do local. */
const stageBg = (run: JRun) => {
  const art = arcMedia(stageId(run, data));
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

/** Loja sempre aberta: sobreposição como a árvore e o moveset, chamada pelo HUD (docs/jornada/run.md#loja). */
export function shopScreen(host: JornadaHost, run0: JRun): Promise<JRun> {
  let run = keep(openShop(run0, data));
  persist(host, run);
  // Sair é secundário: o vermelho é das compras; com ele em destaque, o maior chamado da loja era ir embora.
  const root = h(`<div class="jtree-screen jshop-screen ${themeOf(run.hero).cls}" role="dialog" aria-label="${U.shopTitle}"${themeStyle(run)}><div class="jt-body">
    <div class="jt-head"><h2>${icon('tag')} ${U.shopTitle}</h2><span class="chip" data-ryo></span><span class="chip" data-inflation></span></div>
    <section class="parchment jshop-paper"><div data-shop></div></section>
    <div class="sticky-cta"><button class="btn big" data-close>${U.leave}</button></div></div></div>`);
  openDialog(root);
  const chips = () => {
    root.querySelector('[data-ryo]')!.innerHTML = `${icon('coin')} ${U.ryo(run.ryo)}`;
    inflationChip(root.querySelector<HTMLElement>('[data-inflation]')!, run);
  };
  shopPanel(root.querySelector<HTMLElement>('[data-shop]')!, host, () => run, (r) => (run = r), () => {
    chips();
    persist(host, run);
  });
  chips();
  return new Promise((resolve) => {
    root.querySelector('[data-close]')!.addEventListener('click', () => {
      root.remove();
      resolve(run);
    });
  });
}

export async function restStop(host: JornadaHost, run0: JRun): Promise<JRun> {
  let run = run0;
  // As escolhas vêm primeiro, como tiras de papel (as opções da cena); a equipe fica embaixo, para conferir.
  const root = show(h(`<div class="screen jrest jstaged">${stageBg(run)}<h2>${stopName(currentStop(run, data)!)}</h2>
    <div class="jrest-choices">
    <button class="btn big jrest-opt" data-choice="heal"${tip(J.stopKinds.rest!, U.restHealTip(restHeal(run, data).hp, restHeal(run, data).chakra))}>${icon('rest')} ${U.restHeal(restHeal(run, data).hp, restHeal(run, data).chakra)}</button>
    <span data-train>${restTrainButton(run)}</span></div>
    <div data-hud>${hud(host, run)}</div></div>`));
  // Talentos e loja continuam à mão: o HUD muda a run (e a árvore pode fechar, trocando o Treinar).
  wireHud(root, host, () => run, (r) => (run = r), () => {
    root.querySelector('[data-hud]')!.innerHTML = hud(host, run);
    root.querySelector('[data-train]')!.innerHTML = restTrainButton(run);
    persist(host, run);
  });
  const c = await choose<'heal' | 'train'>(root);
  host.mood('good');
  return rest(run, c, data);
}

/** Treinar no descanso: +1 ponto de talento, ou o ryō dele com a árvore completa. */
function restTrainButton(run: JRun): string {
  if (!talentTreeComplete(run, data)) return `<button class="btn big jrest-opt" data-choice="train">${icon('scroll')} ${U.restTrain}</button>`;
  const ryo = data.j.talentTree.completeRyoPerPoint;
  return `<button class="btn big jrest-opt" data-choice="train"${tip(U.restTrainRyo(ryo), U.restTrainRyoTip(ryo))}>${icon('coin')} ${U.restTrainRyo(ryo)}</button>`;
}

export async function treasureStop(host: JornadaHost, run: JRun): Promise<JRun> {
  const root = show(h(`<div class="screen jrtreasure jstaged">${stageBg(run)}<h2>${stopName(currentStop(run, data)!)}</h2>
    <button type="button" class="jrchest" data-choice="open" aria-label="${U.openTreasure}">${chestClosed()}</button>
    <div data-slot></div><button class="btn primary big" data-choice="open">${U.openTreasure}</button></div>`));
  await choose(root);
  const id = openTreasure(run, data);
  const next = id ? gainRelic(run, id, data) : run;
  const box = root.querySelector<HTMLElement>('.jrchest')!;
  box.classList.add('opening');
  root.querySelector('.btn[data-choice]')!.remove();
  await sleep(host.instant() ? 0 : 450);
  box.innerHTML = chestOpen();
  box.removeAttribute('data-choice');
  box.classList.add('open');
  root.querySelector('[data-slot]')!.innerHTML = id ? relicCard(id, '', 'reveal') : `<p class="muted center">${U.treasureEmpty}</p>`;
  if (id) host.mood('good');
  root.insertAdjacentHTML('beforeend', `<button class="btn primary big" data-choice="ok">${U.continue}</button>`);
  await choose(root);
  return leaveStop(next, data);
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

/** Escolha do chefe: 3 relíquias lado a lado (uma pode ser a evolução da inicial); tocar destaca, o botão confirma. */
export async function bossChoiceScreen(run: JRun): Promise<JRun> {
  const options = run.bossChoice!;
  let pick: string | undefined;
  const root = show(h(`<div class="screen jrboss jstaged">${stageBg(run)}<h2>${U.bossChoice}</h2>
    <div class="jrboss-row">${options
      .map((id) => `<button type="button" class="jrboss-opt tier-${relicTier(id)}" data-opt="${id}" aria-label="${relicName(id)}">
        <span class="jrslot huge tier-${relicTier(id)}">${relicIcon(id)}</span><b>${relicName(id)}</b>${isEvolution(id) ? `<small class="jrboss-evo">${J.relics.evolution}</small>` : ''}</button>`)
      .join('')}</div>
    <div data-detail><p class="muted center">${U.relicPick}</p></div>
    <div class="sticky-cta"><button class="btn primary big" data-choice="take" disabled>${U.relicTakeIdle}</button></div></div>`));
  const take = root.querySelector<HTMLButtonElement>('[data-choice="take"]')!;
  root.querySelector('.jrboss-row')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-opt]');
    if (!b) return;
    pick = b.dataset.opt!;
    root.querySelectorAll('[data-opt]').forEach((x) => x.classList.toggle('on', x === b));
    root.querySelector('[data-detail]')!.innerHTML = relicCard(pick, '', 'pop');
    take.disabled = false;
    take.textContent = U.relicTake(relicName(pick));
  });
  await choose(root.querySelector('.sticky-cta')!);
  return chooseBossRelic(run, pick!, data);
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
}

/**
 * Aviso de um momento da run (vitória, lição, estágio concluído, ciclo): a mesma cena dos eventos, com as linhas
 * entrando uma a uma. Uma linha por `\n`.
 */
const PEAK_SEALS = new Set<string>(['victory', 'stage', 'cycle']);

export async function notice(title: string, text: string, scene: NoticeScene): Promise<void> {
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
      : U.runLost(stop ? stopName(stop) : '');
  const pct = next ? Math.round((cycleEnemyMult(next, data) - 1) * 100) : 0;
  const buttons = next
    ? `<button class="btn primary big" data-choice="continue"${tip(U.nextCycle(next.cycle + 1), U.nextCycleTip(pct))}>${icon('cycle')} ${U.nextCycle(next.cycle + 1)}</button>
       <button class="btn big" data-choice="ok"${tip(U.home, U.homeSavedTip(next.cycle + 1))}>${U.home}</button>`
    : `<button class="btn primary big" data-choice="ok">${U.home}</button>`;
  const root = show(
    h(
      sceneScreen({
        cls: `jreport jc-peak ${good ? 'win' : 'lose'}`,
        place: run.mode === 'generic' ? stageScene(run, data) : stopScene(run, data),
        arcArt: arcMedia(stageId(run, data)),
        ...heroFace(host, run),
        title,
        seal: { ...(won ? U.sceneSeals.victory! : infinite ? U.sceneSeals.infinite! : U.sceneSeals.defeat!), gold: good },
        body: `<p>${esc(text)}${record && (infinite || won) && run.mode === 'generic' ? ` <span class="chip jrecord">${icon('medal')} ${U.record}</span>` : ''}</p>${next ? `<p>${esc(U.continueAsk)}</p>` : ''}${missionReport(host, run, won)}`,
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
