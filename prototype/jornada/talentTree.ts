// Árvore de talentos da Jornada (docs/jornada/talentos.md#na-tela): tela cheia com o tema da classe, selos ligados
// por traços de pincel e um cartão com o talento escolhido. No celular, um ramo por vez em abas; no PC, todos lado a lado.
// A árvore em raízes (o Comum) é um círculo só, com câmera, névoa e rota sugerida (rootTree.ts e treeCamera.ts).
import { branchScenery } from './branchScenery';
import type { JRun } from '../../src/core/jornada/run';
import { buyTalent, heroMods, talentContext, talentLearns, talentTreeComplete } from '../../src/core/jornada/run';
import { techPower } from '../../src/core/jornada/battle';
import {
  branchesOf,
  comboBranches,
  requiresAllMet,
  requiresAllNeeds,
  suggestedRoute,
  talentMaxRank,
  talentRank,
  talentRankCost,
  talentRequirements,
  talentState,
  type TalentNode,
  type TalentState,
} from '../../src/core/jornada/talents';
import { jornadaData as data } from '../../src/data/jornada';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { clanSymbol, fighterPortrait, icon } from '../art';
import { h, openDialog } from '../dom';
import { tip } from '../tooltip';
import { techName } from './battle';
import type { JornadaHost } from './host';
import { themeOf, themeStyle } from './theme';
import { branchAngle, branchFrontier, branchLabelAt, minSpacing, nearestNode, ROOT_EDGE, ROOT_STAGE, rootEdges, rootLayout, rootLook, type RootLook } from './rootTree';
import { treeCamera, type TreeCamera } from './treeCamera';

const J = S.jornada;
const T = J.talents;

const ROW = 112;
/** Rota sugerida ligada ou desligada: vale para a sessão inteira, entre aberturas da árvore. */
let showRoute = true;
/** Gaveta do detalhe aberta (celular): vale entre talentos e aberturas, como a rota. */
let sheetFull = false;
/** Coluna do nó no ramo, em % da largura. */
const colX = (n: TalentNode) => 50 + (n.col ?? 0) * 28;
const rowY = (n: TalentNode, tier = n.tier) => (tier - 1) * ROW + 44;

/** Ícone do selo: o da técnica ensinada, ou pelo tipo do bônus. */
export function nodeIcon(run: JRun, n: TalentNode): string {
  const learn = talentLearns(run, n.id, data);
  const tech = learn ? data.techniques[learn] : null;
  if (tech) return icon(tech.clones || tech.hitsPerClone ? 'clones' : tech.shieldPct ? 'barrier' : tech.healHp ? 'medical' : tech.boost ? 'sparkle' : (tech.element ?? tech.type));
  const m = { ...n.mods, ...n.teamMods };
  if (m.gateLevels || m.gateOpenDiscount || m.gateAutoUp || m.hpCostFreeAtGate) return icon('gates');
  if (m.fallenRally || m.shareBoost || m.boostTurnsBonus) return icon('sparkle');
  if (m.protectChance || m.guardProtect || m.protectCounter) return icon('stance');
  if (m.shieldReflectPct || m.shieldShare || m.shieldDrain || (m.techShieldOnHit && Object.keys(m.techShieldOnHit).length)) return icon('barrier');
  if (m.ignoreEvasion) return icon('byakugan');
  if (m.taiHitDrain || m.taiChakraBlockChance || m.chakraBlockedDamageMult || m.blockedAlwaysCrit || m.noChakraDamageMult) return icon('block');
  if (m.techStunNoChakra && Object.keys(m.techStunNoChakra).length) return icon('stun');
  if (m.readNullChance || m.readCounterDamage || m.vengeanceAccuracy) return icon('sharingan');
  if (m.burnMult || m.burningDamageMult) return icon('fire');
  if (m.genjutsuStunChance || m.illusionSureHit || m.fearOnHit) return icon('genjutsu');
  if (m.techSplash && Object.keys(m.techSplash).length) return icon('kunai');
  if (m.vengeanceMult) return icon('heartbreak');
  if (m.counterChance) return icon('stance');
  if (m.critMultBonus || m.critChakra || m.openingCrit) return icon('crit');
  if (m.techExtraHits && Object.keys(m.techExtraHits).length) return icon('taijutsu');
  if (m.surviveOnce) return icon('willOfFire');
  if (m.startClones || m.extraClones || m.maxClonesBonus || m.cloneCounter || m.damagePerClone || m.cloneStrikePct || m.cloneEnemyAccuracy || m.taijutsuHitsPerClone) return icon('clones');
  if (m.taijutsuExtraHits || m.comboStepPct || m.taijutsuHitChakra || m.typePen?.taijutsu) return icon('taijutsu');
  if (m.stunnedDamageMult || m.stunnedSplashPct) return icon('stun');
  if (m.typePen?.ninjutsu || m.effectTurnsBonus) return icon('ninjutsu');
  if (m.surviveTeamHealPct || m.healMult || m.kitBonusPct) return icon('medical');
  if (m.regenHp) return icon('heart');
  if (m.startShieldPct || m.reviveHpBonus) return icon('barrier');
  if (m.evasion) return icon('dodge');
  if (m.critBonus || m.effectChanceBonus) return icon('crit');
  if (m.chakraDiscount || n.xpMult) return icon('scroll');
  if (n.allyHpPct) return icon('heart');
  return icon('swords');
}

const nodeText = (run: JRun, n: TalentNode) => {
  const base = T.list[n.id] ?? { name: n.id, desc: '' };
  // Nós do ramo Elemento mostram a técnica do elemento sorteado.
  const learns = n.learnByElement ? talentLearns(run, n.id, data) : null;
  return learns ? { ...base, desc: `${base.desc} (${techName(learns)})` } : base;
};

export function talentTreeScreen(host: JornadaHost, run0: JRun, heroTitle: string): Promise<JRun> {
  let run = run0;
  let just: string | null = null;
  const nodes = data.talents.filter((n) => n.owner === run.hero);
  /** Árvore em raízes (o Comum): tem centro, e as combinações viram encontros e confluências. */
  const rooted = nodes.some((n) => n.center);
  const theme = themeOf(run.hero);
  const ctx = () => talentContext(run, host.unlocked());
  const state = (n: TalentNode): TalentState => talentState(n, data.talents, ctx());
  const visible = () => nodes.filter((n) => state(n) !== 'hidden');
  const branches = () => branchesOf(run.hero, data.talents).filter((b) => visible().some((n) => n.branch === b));
  const buyable = (n: TalentNode) => ['available', 'upgradable'].includes(state(n));
  const startNode = visible().find(buyable) ?? visible()[0];
  // Na árvore em raízes, abre sem talento escolhido: a câmera mostra onde o jogador está.
  let selected = rooted ? null : (startNode?.id ?? null);
  let tab = startNode?.branch ?? branches()[0]!;

  const root = h(`<div class="jtree-screen ${theme.cls}" role="dialog" aria-label="${T.title}"${themeStyle(run)}><div class="jt-body"></div></div>`);
  openDialog(root);
  const body = root.querySelector<HTMLElement>('.jt-body')!;

  const branchName = (b: string) => (nodes.filter((n) => n.branch === b).every((n) => state(n) === 'accountLocked') ? T.hiddenName : T.branches[b]!);

  /** Talento de combinação (v0.71.0) ou, na árvore em raízes, encontro, confluência e centro: liga ramos. */
  const isCombo = (n: TalentNode) => Boolean(n.requiresAll);
  /** Os outros ramos de uma combinação, vistos do ramo `b`. */
  const partners = (n: TalentNode, b: string) => comboBranches(n, data.talents).filter((x) => x !== b);

  function branchView(b: string): string {
    const own = visible().filter((n) => n.branch === b && !isCombo(n));
    // As combinações aparecem no pé dos dois ramos que ligam, lado a lado quando o ramo tem duas.
    const combos = visible().filter((n) => isCombo(n) && comboBranches(n, data.talents).includes(b));
    const list = [...own, ...combos];
    // Combinações em linhas de duas (o Comum tem até quatro por ramo, com as assinaturas, v0.84.0).
    const lastOwn = Math.max(...own.map((n) => n.tier));
    const rows = lastOwn + Math.ceil(combos.length / 2);
    // A linha das combinações tem o nome do ramo parceiro embaixo: um pouco mais de altura.
    const height = rows * ROW + (combos.length ? 24 : 4);
    const place = (n: TalentNode): [number, number] => {
      const i = combos.indexOf(n);
      if (i < 0) return [colX(n), rowY(n)];
      const alone = i === combos.length - 1 && i % 2 === 0;
      return [alone ? 50 : 50 + (i % 2 === 0 ? -28 : 28), rowY(n, lastOwn + 1 + Math.floor(i / 2))];
    };
    const byId = new Map(own.map((n) => [n.id, n]));
    const edges = list
      .flatMap((n) =>
        talentRequirements(n, data.talents)
          .filter((r) => byId.has(r))
          .map((r) => {
            const from = byId.get(r)!;
            const fromOwned = ctx().owned.includes(r);
            const toOwned = ctx().owned.includes(n.id);
            const cls = fromOwned && toOwned ? 'on' : fromOwned && state(n) !== 'excluded' ? 'open' : 'off';
            const [x1, y1] = place(from);
            const [x2, y2] = place(n);
            const midY = (y1 + y2) / 2;
            const ink = just === n.id && toOwned ? ' ink' : '';
            // A linha da combinação é tracejada: ela vem de fora da sequência do ramo.
            return `<path class="${cls}${ink}${isCombo(n) ? ' combo' : ''}" pathLength="1" d="M${x1} ${y1}C${x1} ${midY} ${x2} ${midY} ${x2} ${y2}"/>`;
          }),
      )
      .join('');
    const seals = list
      .map((n) => {
        const st = state(n);
        const rank = talentRank(n, ctx());
        const max = talentMaxRank(n);
        const hidden = st === 'accountLocked';
        const pips = max > 1 ? `<span class="jt-pips" aria-label="${T.rank(rank, max)}">${Array.from({ length: max }, (_, i) => `<i class="${i < rank ? 'on' : ''}"></i>`).join('')}</span>` : '';
        // Talento final do ramo (capstone) e nó dado pela história ganham marca própria.
        const marks = `${n.capstone ? ' capstone' : ''}${n.grantedBy ? ' story' : ''}${isCombo(n) ? ' combo' : ''}`;
        const [x, y] = place(n);
        // Talento final aprendido agora: o kanji do ramo acende atrás do selo.
        const kanji = n.capstone && n.id === just ? `<b class="jt-kanji kanji" aria-hidden="true">${T.branchKanji[n.branch] ?? ''}</b>` : '';
        const others = isCombo(n) ? partners(n, b) : [];
        const link = others.length ? `<small class="jt-link">+ ${n.center ? T.centerLink : others.map((x) => T.branches[x] ?? '').join(', ')}</small>` : '';
        return `<button type="button" class="jt-node st-${st}${marks}${n.id === selected ? ' sel' : ''}${n.id === just ? ' just' : ''}" data-node="${n.id}" style="left:${x}%;top:${y}px">
          ${kanji}<span class="jt-seal"><span>${hidden ? icon('lock') : nodeIcon(run, n)}</span></span>
          <span class="jt-name">${hidden ? T.hiddenName : nodeText(run, n).name}</span>${link}${pips}</button>`;
      })
      .join('');
    // A contagem do ramo é a dos nós dele; a combinação conta no ramo dono.
    const counted = list.filter((n) => n.branch === b);
    const got = counted.filter((n) => ctx().owned.includes(n.id)).length;
    return `<section class="jt-branch${b === tab ? ' on' : ''}" data-branch="${b}">${b === tab ? branchScenery(run, branchName(b) === T.hiddenName ? 'locked' : b) : ''}
      <h3>${branchName(b)} <small>${got}/${counted.length}</small></h3>
      <div class="jt-grid" style="height:${height}px"><svg class="jt-lines" viewBox="0 0 100 ${height}" preserveAspectRatio="none" aria-hidden="true">${edges}</svg>${seals}</div>
    </section>`;
  }

  /** Dano da técnica que o nó ensina, com os bônus da run: o nível atual e o próximo (o upar aparece no número). */
  function powerLine(n: TalentNode): string {
    const learns = talentLearns(run, n.id, data);
    const tech = learns ? data.techniques[learns] : null;
    if (!tech || tech.baseDamage <= 0) return '';
    const rank = talentRank(n, ctx());
    const at = (r: number) =>
      techPower(tech, heroMods({ ...run, talents: rank ? run.talents : [...run.talents, n.id], talentRanks: { ...run.talentRanks, [n.id]: r } }, data));
    const next = rank >= 1 && rank < talentMaxRank(n) ? at(rank + 1) : null;
    return `<small class="jt-power">${T.power(techName(tech.id), at(Math.max(1, rank)), next, tech.hits ?? 1)}</small>`;
  }

  function detailView(): string {
    const n = nodes.find((x) => x.id === selected);
    if (!n) return `<p class="muted center">${T.pick}</p>`;
    const st = state(n);
    if (st === 'accountLocked') return `<div class="jt-card"><b>${T.hiddenName}</b><small>${T.states.accountLocked}</small></div>`;
    const txt = nodeText(run, n);
    const rank = talentRank(n, ctx());
    const max = talentMaxRank(n);
    const canUp = st === 'upgradable';
    const action =
      st === 'available'
        ? `<button class="btn primary big" data-buy data-learn>${T.learn(T.cost(n.cost))}</button>`
        : canUp
          ? `<button class="btn primary big" data-buy data-learn>${T.rankUp(rank + 1, T.cost(talentRankCost(n)))}</button>`
          : '';
    // Combinação: de quais ramos é e, se fechada, o que falta aprender (o centro pede só parte dos nós).
    const names = comboBranches(n, data.talents).map((x) => T.branches[x] ?? '');
    const missing = (n.requiresAll ?? []).filter((id) => !ctx().owned.includes(id)).map((id) => nodeText(run, nodes.find((x) => x.id === id)!).name);
    const left = requiresAllNeeds(n) - requiresAllMet(n, ctx().owned);
    const needs = left > 0 ? (n.requiresCount ? T.comboNeedsSome(left, missing.join(', ')) : T.comboNeeds(missing.join(', '))) : '';
    const comboLine = isCombo(n) ? `<small class="jt-combo">${rooted ? T.linkOf(n.center ? 'center' : names.length > 2 ? 'confluence' : 'meeting', names) : T.comboOf(names[0] ?? '', names[1] ?? '')}${needs ? ` · ${needs}` : ''}</small>` : '';
    const status =
      (st === 'locked' && isCombo(n) ? '' : st === 'owned' && max > 1 && rank < max ? T.rankUp(rank + 1, T.cost(talentRankCost(n))) : st === 'owned' || st === 'maxed' ? (max > 1 ? T.states.maxed : T.states.owned) : st === 'noPoints' ? `${T.cost(n.cost)} · ${T.states.noPoints}` : st === 'available' || st === 'upgradable' ? (max > 1 ? '' : T.unique) : T.states[st]!);
    return `<div class="jt-card"><b>${txt.name}</b>
      ${max > 1 ? `<small class="jt-rank">${T.rank(rank, max)}${txt.rank ? ` · ${txt.rank}` : ''}</small>` : ''}
      ${comboLine}${n.capstone ? `<small class="jt-final">${T.final}</small>` : ''}
      <small>${txt.desc}</small>
      ${powerLine(n)}
      ${rooted ? linksView(n) : ''}
      ${n.excludes && st === 'available' ? `<small class="jt-choice">${T.choiceHint}</small>` : ''}
      ${status ? `<small class="jt-status st-${st}">${status}</small>` : ''}</div>${action}`;
  }

  /** Árvore em raízes: o que o talento pede (com o que já tem marcado) e o que ele abre. */
  function linksView(n: TalentNode): string {
    const name = (id: string) => {
      const x = nodes.find((m) => m.id === id);
      if (!x) return id;
      const got = ctx().owned.includes(id);
      return `<span class="${got ? 'got' : ''}">${got ? icon('check') : ''}${nodeText(run, x).name}</span>`;
    };
    const reqs = talentRequirements(n, data.talents);
    const list = reqs.map(name).join(', ');
    const asks = !reqs.length ? '' : n.requiresCount ? T.someOf(n.requiresCount, list) : !n.requiresAll && reqs.length > 1 ? T.anyOf(list) : list;
    const opens = nodes.filter((m) => talentRequirements(m, data.talents).includes(n.id) && state(m) !== 'hidden').map((m) => name(m.id));
    const route = showRoute && routeNow()?.path.includes(n.id) ? `<small class="jt-onroute">${icon('navRoute')} ${T.onRoute}</small>` : '';
    return `${asks ? `<small class="jt-asks"><b>${T.asks}</b> ${asks}</small>` : ''}${opens.length ? `<small class="jt-opens"><b>${T.opens}</b> ${opens.join(', ')}</small>` : ''}${route}`;
  }

  // ——— Árvore em raízes ———
  const layout = rooted ? rootLayout(run.hero, data.talents) : new Map();
  const half = ROOT_STAGE / 2;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const look = (n: TalentNode): RootLook => rootLook(n, state(n), data.talents, (id) => (byId.has(id) ? state(byId.get(id)!) : 'hidden'));
  const routeNow = () => suggestedRoute(run.hero, data.talents, ctx());
  let camera: TreeCamera | null = null;
  /** No celular, a câmera mira entre o talento e o centro: o resto do ramo cabe na tela, sem metade vazia fora da borda. */
  const inward = (p: { x: number; y: number }) => ({ x: Math.round(p.x * 0.6), y: Math.round(p.y * 0.6) });
  /** Ordem do Tab: ramo por ramo, da raiz para dentro; encontros, confluências e o centro no fim. */
  const order = branchesOf(run.hero, data.talents);
  const rootOrder = () =>
    visible().sort((a, b) => {
      const ca = Number(Boolean(a.requiresAll));
      const cb = Number(Boolean(b.requiresAll));
      return ca - cb || (ca ? a.tier - b.tier : order.indexOf(a.branch) - order.indexOf(b.branch) || a.tier - b.tier || (a.col ?? 0) - (b.col ?? 0));
    });

  function stageView(): string {
    const route = showRoute ? routeNow() : null;
    const onRoute = new Set(route?.path ?? []);
    const owned = new Set(ctx().owned);
    const lines = rootEdges(run.hero, data.talents)
      .filter((e) => layout.has(e.from) && layout.has(e.to) && state(byId.get(e.to)!) !== 'hidden')
      .map((e) => {
        const a = layout.get(e.from)!;
        const b = layout.get(e.to)!;
        const to = look(byId.get(e.to)!);
        const cls = owned.has(e.from) && owned.has(e.to) ? 'on' : owned.has(e.from) && (to === 'available' || to === 'next') ? 'open' : to === 'fog' || look(byId.get(e.from)!) === 'fog' ? 'fog' : 'off';
        const r = onRoute.has(e.to) && (onRoute.has(e.from) || owned.has(e.from)) ? ' is-route' : '';
        const ink = just === e.to && owned.has(e.to) ? ' ink' : '';
        return `<path class="${cls}${e.combo ? ' combo' : ''}${r}${ink}" pathLength="1" d="M${a.x} ${a.y}L${b.x} ${b.y}"/>`;
      })
      .join('');
    const labels = [...branchAngle(run.hero, data.talents)]
      .map(([b, deg]) => {
        const p = branchLabelAt(deg);
        return `<span class="jt-rlabel" style="left:${p.x + half}px;top:${p.y + half}px">${branchName(b)}</span>`;
      })
      .join('');
    const seals = rootOrder()
      .map((n) => {
        const p = layout.get(n.id);
        if (!p) return '';
        const st = state(n);
        const lk = look(n);
        const fog = lk === 'fog';
        const rank = talentRank(n, ctx());
        const max = talentMaxRank(n);
        const pips = max > 1 && !fog ? `<span class="jt-pips" aria-label="${T.rank(rank, max)}">${Array.from({ length: max }, (_, i) => `<i class="${i < rank ? 'on' : ''}"></i>`).join('')}</span>` : '';
        const marks = `${st === 'noPoints' ? ' no-points' : ''}${st === 'upgradable' ? ' can-up' : ''}${st === 'maxed' ? ' maxed' : ''}${onRoute.has(n.id) ? ' is-route' : ''}${n.id === selected ? ' sel' : ''}${n.id === just ? ' just' : ''}`;
        const kanji = n.capstone && n.id === just ? `<b class="jt-kanji kanji" aria-hidden="true">${T.branchKanji[n.branch] ?? ''}</b>` : '';
        const name = fog ? '' : `<span class="jt-name">${nodeText(run, n).name}</span>`;
        const a11y = fog ? ' tabindex="-1" aria-hidden="true"' : '';
        return `<button type="button" class="jt-node st-${lk} ring-${p.ring}${marks}" data-node="${n.id}"${a11y} style="left:${p.x + half}px;top:${p.y + half}px"${fog ? '' : ` aria-label="${nodeText(run, n).name}"`}>
          ${kanji}<span class="jt-seal"><span>${fog ? '' : nodeIcon(run, n)}</span></span>${name}${pips}</button>`;
      })
      .join('');
    return `<svg class="jt-rlines" viewBox="${-half} ${-half} ${ROOT_STAGE} ${ROOT_STAGE}" aria-hidden="true">${lines}</svg>${labels}${seals}`;
  }

  /** Mapa pequeno: os selos que não estão na névoa e o retângulo da vista. */
  function miniView(): string {
    const dots = visible()
      .map((n) => {
        const p = layout.get(n.id);
        const lk = look(n);
        return p && lk !== 'fog' ? `<circle class="${lk}" cx="${p.x}" cy="${p.y}" r="${p.ring === 'center' ? 26 : 18}"/>` : '';
      })
      .join('');
    const e = ROOT_EDGE + 40;
    return `<circle class="rim" cx="0" cy="0" r="${ROOT_EDGE}"/>${dots}<rect class="jt-mini-view" x="${-e}" y="${-e}" width="${2 * e}" height="${2 * e}"/>`;
  }

  /** Atalhos dos ramos (celular): levam a câmera ao ramo, com a marca de quem tem algo para comprar. */
  function chipsView(): string {
    return [...branchAngle(run.hero, data.talents).keys()]
      .map((b) => {
        const can = visible().some((n) => n.branch === b && !n.requiresAll && buyable(n));
        return `<button type="button" class="jt-rchip${can ? ' can' : ''}" data-goto="${b}">${branchName(b)}</button>`;
      })
      .join('');
  }

  function toolsView(): string {
    const route = showRoute ? routeNow() : null;
    const target = route ? byId.get(route.target) : null;
    const chip = !showRoute ? '' : `<small class="jt-route">${target ? T.routeTo(nodeText(run, target).name, T.cost(route!.cost)) : T.routeNone}</small>`;
    return `<button type="button" class="btn small" data-zoom="in" aria-label="${T.zoomIn}" title="${T.zoomIn}">+</button>
      <button type="button" class="btn small" data-zoom="out" aria-label="${T.zoomOut}" title="${T.zoomOut}">−</button>
      <button type="button" class="btn small" data-center aria-label="${T.center}" title="${T.center}">${icon('focus')}</button>
      <button type="button" class="btn small${showRoute ? ' on' : ''}" data-route aria-pressed="${showRoute}"${tip(T.route, T.routeTip)}>${icon('navRoute')} ${T.route}</button>${chip}`;
  }

  function headView(): string {
    const hero = fighterPortrait(run.hero, run.skin ? `ninja:${run.skin}` : (data.characters[run.hero]?.portrait ?? 'ninja:common'), 'sm');
    return `<header class="jt-head">${hero}<div class="jt-title"><h2>${T.title}</h2><small>${heroTitle}</small>${
      talentTreeComplete(run, data, host.unlocked())
        ? `<span class="chip jt-complete"${tip(T.complete, T.completeTip(data.j.talentTree.completeRyoPerPoint))}>${icon('check')} ${T.complete}</span>`
        : ''
    }</div>
        <span class="jt-points${run.talentPoints ? ' has' : ''}${just ? ' spent' : ''}"><b>${run.talentPoints}</b><small>${run.talentPoints === 1 ? T.pointOne : T.pointMany}</small></span>
        <button class="btn small close" data-close aria-label="${S.ui.close}" title="${S.ui.close}">${icon('close')}</button></header>`;
  }

  function renderRooted() {
    let view = body.querySelector<HTMLElement>('.jt-root');
    const hadFocus = (document.activeElement as HTMLElement | null)?.closest?.('.jt-stage') ? (document.activeElement as HTMLElement).dataset.node : null;
    if (!view) {
      body.innerHTML = `<span class="jt-crest" aria-hidden="true">${clanSymbol(theme.crest)}</span><div class="jt-headbox"></div>
        <div class="jt-root" data-tree="root"><div class="jt-stage" style="width:${ROOT_STAGE}px;height:${ROOT_STAGE}px"></div>
          <nav class="jt-rbranches" aria-label="${T.branchesNav}"></nav>
          <div class="jt-tools"></div><svg class="jt-mini" data-center viewBox="${-half} ${-half} ${ROOT_STAGE} ${ROOT_STAGE}" aria-hidden="true"></svg></div>
        <div class="jt-detail" aria-live="polite"></div>`;
      view = body.querySelector<HTMLElement>('.jt-root')!;
    }
    body.querySelector('.jt-headbox')!.innerHTML = headView();
    body.querySelector('.jt-stage')!.innerHTML = stageView();
    body.querySelector('.jt-tools')!.innerHTML = toolsView();
    body.querySelector('.jt-mini')!.innerHTML = miniView();
    body.querySelector('.jt-rbranches')!.innerHTML = chipsView();
    const detail = body.querySelector<HTMLElement>('.jt-detail')!;
    // Gaveta (celular): fechada, o nome e o Aprender; o puxador abre o resto. No desktop o puxador some pelo CSS.
    const handle = selected ? `<button type="button" class="jt-sheet" data-sheet aria-expanded="${sheetFull}" aria-label="${sheetFull ? T.sheetLess : T.sheetMore}"></button>` : '';
    detail.innerHTML = handle + detailView();
    detail.classList.toggle('open', Boolean(selected));
    detail.classList.toggle('full', sheetFull);
    if (!camera) {
      const mini = () => body.querySelector<SVGRectElement>('.jt-mini-view');
      camera = treeCamera(view, body.querySelector<HTMLElement>('.jt-stage')!, {
        size: ROOT_STAGE,
        edge: ROOT_EDGE,
        spacing: minSpacing(layout),
        ignore: '.jt-rbranches, .jt-tools',
        onChange: (v, box) => {
          const r = mini();
          if (!r) return;
          r.setAttribute('x', String(v.x - box.w / 2 / v.k));
          r.setAttribute('y', String(v.y - box.h / 2 / v.k));
          r.setAttribute('width', String(box.w / v.k));
          r.setAttribute('height', String(box.h / v.k));
        },
      });
      // Abre no último talento aprendido. No começo da run: no desktop, a árvore inteira; no celular, de perto, numa
      // raiz à venda (a árvore inteira é só mapa).
      const last = [...run.talents].reverse().find((id) => layout.has(id));
      const near = camera.near();
      const start = last ?? (near ? visible().find((n) => look(n) === 'available')?.id : undefined);
      const p = start ? layout.get(start) : null;
      if (p && near) camera.goTo(inward(p).x, inward(p).y, near, false);
      else if (p) camera.focus(p.x, p.y, false);
    } else camera.fit();
    if (hadFocus) body.querySelector<HTMLElement>(`.jt-stage [data-node="${hadFocus}"]`)?.focus({ preventScroll: true });
    just = null;
  }

  const select = (id: string | null) => {
    selected = id;
    const p = id ? layout.get(id) : null;
    if (p) camera?.focus(p.x, p.y);
    else camera?.release();
  };

  const render = () => {
    if (rooted) return renderRooted();
    const hero = fighterPortrait(run.hero, run.skin ? `ninja:${run.skin}` : (data.characters[run.hero]?.portrait ?? 'ninja:common'), 'sm');
    const scroll = root.scrollTop;
    body.innerHTML = `<span class="jt-crest" aria-hidden="true">${clanSymbol(theme.crest)}</span>
      <header class="jt-head">${hero}<div class="jt-title"><h2>${T.title}</h2><small>${heroTitle}</small>${
        talentTreeComplete(run, data, host.unlocked())
          ? `<span class="chip jt-complete"${tip(T.complete, T.completeTip(data.j.talentTree.completeRyoPerPoint))}>${icon('check')} ${T.complete}</span>`
          : ''
      }</div>
        <span class="jt-points${run.talentPoints ? ' has' : ''}${just ? ' spent' : ''}"><b>${run.talentPoints}</b><small>${run.talentPoints === 1 ? T.pointOne : T.pointMany}</small></span>
        <button class="btn small close" data-close aria-label="${S.ui.close}" title="${S.ui.close}">${icon('close')}</button></header>
      <nav class="jt-tabs">${branches()
        .map((b) => {
          const list = visible().filter((n) => n.branch === b);
          const got = list.filter((n) => ctx().owned.includes(n.id)).length;
          const canBuy = list.some(buyable);
          return `<button type="button" class="jt-tab${b === tab ? ' on' : ''}${canBuy ? ' can' : ''}" data-tab="${b}"${b === tab ? ' aria-current="true"' : ''}><b>${branchName(b)}</b><small>${got}/${list.length}</small></button>`;
        })
        .join('')}</nav>
      <div class="jt-branches">${branches().map(branchView).join('')}</div>
      <div class="jt-detail" aria-live="polite">${detailView()}</div>`;
    root.scrollTop = scroll;
    just = null;
  };
  render();

  return new Promise((resolve) => {
    // Teclado na árvore em raízes: as setas andam até o selo visível mais perto naquela direção; o foco traz o selo para a vista.
    root.addEventListener('keydown', (e) => {
      if (!rooted || !e.key.startsWith('Arrow')) return;
      const cur = (e.target as HTMLElement).closest?.<HTMLElement>('.jt-stage [data-node]');
      if (!cur) return;
      const from = layout.get(cur.dataset.node!)!;
      const [dx, dy] = ({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, [number, number]>)[e.key]!;
      let best: { id: string; score: number } | null = null;
      for (const b of body.querySelectorAll<HTMLElement>('.jt-stage [data-node]:not([tabindex="-1"])')) {
        const p = layout.get(b.dataset.node!)!;
        const along = (p.x - from.x) * dx + (p.y - from.y) * dy;
        if (along < 10) continue;
        const score = along + 2 * Math.abs((p.x - from.x) * dy - (p.y - from.y) * dx);
        if (!best || score < best.score) best = { id: b.dataset.node!, score };
      }
      if (!best) return;
      e.preventDefault();
      body.querySelector<HTMLElement>(`.jt-stage [data-node="${best.id}"]`)?.focus({ preventScroll: true });
    });
    // Puxar a gaveta: para cima abre, para baixo fecha (o clique que vem depois do gesto é ignorado).
    let pull: number | null = null;
    let swiped = false;
    root.addEventListener('pointerdown', (e) => {
      swiped = false;
      if ((e.target as HTMLElement).closest?.('[data-sheet]')) pull = e.clientY;
    });
    root.addEventListener('pointerup', (e) => {
      if (pull === null) return;
      const dy = e.clientY - pull;
      pull = null;
      if (Math.abs(dy) < 24) return;
      swiped = true;
      sheetFull = dy < 0;
      render();
    });
    root.addEventListener('focusin', (e) => {
      const b = (e.target as HTMLElement).closest?.<HTMLElement>('.jt-stage [data-node]');
      const p = b && layout.get(b.dataset.node!);
      if (p) camera?.reveal(p.x, p.y);
    });
    root.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-close]')) {
        camera?.destroy();
        root.remove();
        return resolve(run);
      }
      if (rooted) {
        const zoom = t.closest<HTMLElement>('[data-zoom]');
        if (zoom) return camera?.zoom(zoom.dataset.zoom === 'in' ? 1 : -1);
        if (t.closest('[data-center]')) {
          selected = null;
          camera?.overview();
          return render();
        }
        if (t.closest('[data-route]')) {
          showRoute = !showRoute;
          return render();
        }
        if (t.closest('[data-sheet]')) {
          if (swiped) return void (swiped = false);
          sheetFull = !sheetFull;
          return render();
        }
        const chip = t.closest<HTMLElement>('[data-goto]');
        if (chip) {
          const id = branchFrontier(chip.dataset.goto!, run.hero, data.talents, look);
          const p = id ? layout.get(id) : null;
          selected = null;
          if (p) camera?.goTo(inward(p).x, inward(p).y, Math.max(camera.view.k, camera.near() ?? 0));
          return render();
        }
        // Celular, longe do zoom de escolher: o toque só aproxima, no selo à vista mais perto do dedo (o clique do
        // teclado, sem coordenada, escolhe como sempre).
        const ev = e as MouseEvent;
        if (camera?.isFar() && ev.detail > 0 && t.closest('.jt-root') && !t.closest('.jt-tools, .jt-rbranches, .jt-mini')) {
          const w = camera.toWorld(ev.clientX, ev.clientY);
          const ids = visible().filter((n) => look(n) !== 'fog').map((n) => n.id);
          const id = nearestNode(layout, ids, w.x, w.y, 160);
          const p = id ? layout.get(id)! : w;
          camera.goTo(p.x, p.y, camera.near()!);
          return;
        }
        const seal = t.closest<HTMLElement>('.jt-stage [data-node]');
        if (seal) {
          const id = seal.dataset.node!;
          if (look(byId.get(id)!) === 'fog') return;
          // Tocar no talento aproxima nele; tocar de novo solta e volta à vista de antes.
          select(selected === id ? null : id);
          return render();
        }
        if (t.closest('.jt-stage') || t === body.querySelector('.jt-root')) {
          if (selected) {
            select(null);
            render();
          }
          return;
        }
      }
      const tabBtn = t.closest<HTMLElement>('[data-tab]');
      if (tabBtn) {
        tab = tabBtn.dataset.tab!;
        const first = visible().filter((n) => n.branch === tab);
        selected = (first.find(buyable) ?? first[0])?.id ?? null;
        const restoreFocus = tabBtn === document.activeElement;
        render();
        if (restoreFocus) body.querySelector<HTMLButtonElement>('.jt-tab.on')?.focus({ preventScroll: true });
        return;
      }
      const nodeBtn = t.closest<HTMLElement>('[data-node]');
      if (nodeBtn) {
        selected = nodeBtn.dataset.node!;
        // A combinação mora em dois ramos: tocar nela não troca a aba em que o jogador está.
        tab = nodeBtn.closest<HTMLElement>('[data-branch]')?.dataset.branch ?? nodes.find((n) => n.id === selected)!.branch;
        return render();
      }
      if (t.closest('[data-buy]') && selected) {
        run = buyTalent(run, selected, host.unlocked(), data);
        just = selected;
        host.mood('good');
        render();
      }
    });
  });
}
