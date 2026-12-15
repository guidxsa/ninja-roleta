// Tela compartilhada das árvores em raízes, docs/visual/componentes/arvore-talentos.md#árvore-em-raízes. Uma tela só:
// o mapa em círculo, fixo e inteiro no quadro; o recorte de um ramo (fileiras com alvos grandes); a legenda dos ramos e
// dos estados; a rota sugerida; e a ficha do talento embaixo. No PC, ramos, legenda e rota numa coluna à esquerda.
// Desenho do estudo do Codex (aprovado pelo usuário em 05/12/2026); as contas de posição ficam em rootTree.ts.
import type { JRun } from '../../src/core/jornada/run';
import { buyTalent, heroMods, talentContext, talentLearns, talentTreeComplete } from '../../src/core/jornada/run';
import { techPower } from '../../src/core/jornada/battle';
import {
  suggestedRoute,
  talentMaxRank,
  talentRank,
  talentRankCost,
  talentRequirements,
  talentState,
  type SuggestedRoute,
  type TalentNode,
  type TalentState,
} from '../../src/core/jornada/talents';
import { jornadaData as data } from '../../src/data/jornada';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { clanSymbol, fighterPortrait, icon } from '../art';
import { h, openDialog } from '../dom';
import { crest } from '../lineageEmblems';
import { tip } from '../tooltip';
import { techName } from './battle';
import type { JornadaHost } from './host';
import { branchIcon, branchMap, familyOf, fullMap, rootBranches, rootEdges, rootLook, tappableInFullMap, type Point, type RootLook } from './rootTree';
import { nodeText } from './talentTree';
import { themeOf, themeStyle } from './theme';

const T = S.jornada.talents;
const R = T.roots;
/** Celular e PC: a mesma lógica, composição própria (a quebra do estudo). */
const PHONE = '(max-width: 899px)';
const COARSE_POINTER = '(pointer: coarse)';
/** Rota sugerida ligada ou desligada: vale para a sessão inteira, entre aberturas da árvore. */
let showRoute = true;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
/** O efeito sem o prefixo que repete o tipo (a ficha já diz "Encontro · Elemento + Ferramentas"). */
const effectOnly = (desc: string) => {
  const s = desc.replace(/^(Avançado: |Talento final: |Encontro de [^:]+: |Confluência \([^)]+\): |Centro da árvore \([^)]+\): )/, '');
  return s.charAt(0).toUpperCase() + s.slice(1);
};

export function rootTreeScreen(host: JornadaHost, run0: JRun, heroTitle: string): Promise<JRun> {
  let run = run0;
  let just: string | null = null;
  /** Ramo aberto em recorte (null: o mapa inteiro). */
  let sector: string | null = null;
  let selected: string | null = null;
  /** Legenda tocada: realça só os talentos daquele estado (ou da rota). */
  let filter: string | null = null;
  const owner = run.hero;
  const nodes = data.talents.filter((n) => n.owner === owner);
  const hasCenter = nodes.some((n) => n.center);
  const hasStoryGrants = nodes.some((n) => n.grantedBy);
  const kinds = hasCenter ? R.kinds : R.signatureKinds;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const branches = rootBranches(owner, data.talents);
  const theme = themeOf(owner);
  const element = run.elements[owner] ?? null;
  const ctx = () => talentContext(run, host.unlocked());
  const state = (n: TalentNode): TalentState => talentState(n, data.talents, ctx());
  const look = (n: TalentNode): RootLook => rootLook(n, state(n), data.talents, (id) => (byId.has(id) ? state(byId.get(id)!) : 'hidden'));
  const phone = () => typeof matchMedia === 'function' && matchMedia(PHONE).matches;
  const name = (id: string) => nodeText(run, byId.get(id)!).name;
  let route: SuggestedRoute | null = null;
  const onRoute = (id: string) => showRoute && Boolean(route?.path.includes(id));
  const matches = (id: string) => !filter || (filter === 'route' ? onRoute(id) : filter === look(byId.get(id)!));
  const emblem = () => crest(theme.crest) || clanSymbol(theme.crest);
  const branchSymbol = (b: string) => icon(branchIcon(b, element), b === 'sharingan' ? 'jt-sharingan-icon' : '');

  /** Ícone do selo: o do ramo; nas combinações, os dos ramos que ela junta; no centro, o emblema da classe. */
  const symbols = (n: TalentNode) => {
    if (n.center) return emblem();
    if (state(n) === 'storyLocked') return icon('lock');
    const list = familyOf(n, data.talents).map(branchSymbol);
    return list.length === 1 ? list[0]! : `<span class="jt-ricons${list.length > 2 ? ' trio' : ''}">${list.join('')}</span>`;
  };
  // As classes com assinaturas têm uma etapa a mais em cada ramo. A forma do selo segue o tipo do talento.
  const sealTier = (n: TalentNode) => {
    if (hasCenter) return Math.min(n.tier, 7);
    if (n.requiresAll) return n.tier === 7 ? 6 : 5;
    return n.capstone ? 4 : Math.min(n.tier, 3);
  };
  const seal = (n: TalentNode | null, lk: string, body = '') =>
    `<span class="jt-rseal look-${lk}${n ? ` tier-${sealTier(n)}` : ''}" aria-hidden="true"><span>${body}</span></span>`;

  const root = h(`<div class="jtree-screen jt-rooted ${theme.cls}${hasCenter ? '' : ' jt-signature-tree'}" role="dialog" aria-label="${T.title}"${themeStyle(run)}><div class="jt-body">
    <div class="jt-headbox"></div>
    <div class="jt-rlayout">
      <section class="jt-rmap"><header class="jt-rmap-head"><div><h3 class="jt-rview-title"></h3><small class="jt-rview-help"></small></div>
        <button type="button" class="btn small" data-overview hidden>${icon('fortuneWheel')} ${R.overview}</button>
        <button type="button" class="btn small" data-route${tip(R.route, R.routeTip)}>${icon('navRoute')} ${R.route}</button></header>
        <div class="jt-plot" role="group" aria-label="${R.plot}"></div></section>
      <aside class="jt-rside">
        <section class="jt-rbox jt-rbranches-box"><h4>${R.branches}</h4><div class="jt-rbranches"></div></section>
        <div class="jt-rbox jt-rroute"></div>
        <section class="jt-rbox jt-rkey-box"><h4>${R.key}</h4><div class="jt-rkey"></div></section>
      </aside>
      <div class="jt-rdetail" hidden aria-live="polite"></div>
    </div></div></div>`);
  openDialog(root);
  const body = root.querySelector<HTMLElement>('.jt-body')!;
  const plot = body.querySelector<HTMLElement>('.jt-plot')!;
  const detail = body.querySelector<HTMLElement>('.jt-rdetail')!;
  const layoutBox = body.querySelector<HTMLElement>('.jt-rlayout')!;

  function headView(): string {
    const hero = fighterPortrait(owner, run.skin ? `ninja:${run.skin}` : (data.characters[owner]?.portrait ?? 'ninja:common'), 'sm');
    return `<header class="jt-head"><span class="jt-head-emblem" role="img" aria-label="${esc(heroTitle)}">${hero}</span><div class="jt-title"><h2>${T.title}</h2>${
      talentTreeComplete(run, data, host.unlocked())
        ? `<span class="chip jt-complete"${tip(T.complete, T.completeTip(data.j.talentTree.completeRyoPerPoint))}>${icon('check')} ${T.complete}</span>`
        : ''
    }</div>
      <span class="jt-points${run.talentPoints ? ' has' : ''}${just ? ' spent' : ''}"><b>${run.talentPoints}</b><small>${run.talentPoints === 1 ? T.pointOne : T.pointMany}</small></span>
      <button class="btn small close" data-close aria-label="${S.ui.close}" title="${S.ui.close}">${icon('close')}</button></header>`;
  }

  function controls() {
    body.querySelector('.jt-headbox')!.innerHTML = headView();
    body.querySelector('.jt-rview-title')!.textContent = sector ? (T.branches[sector] ?? sector) : R.map;
    body.querySelector('.jt-rview-help')!.textContent = phone() ? (sector ? R.branchHelpPhone : R.mapHelpPhone) : sector ? (hasCenter || hasStoryGrants ? R.branchHelpPc : R.signatureHelp) : R.mapHelpPc;
    body.querySelector<HTMLElement>('[data-overview]')!.hidden = !sector;
    body.querySelector('[data-route]')!.setAttribute('aria-pressed', String(showRoute));
    body.querySelector('.jt-rbranches')!.innerHTML = branches
      .map((b) => {
        // Conta uma etapa por fileira, incluindo o talento final quando ele tem fileira própria.
        const own = nodes.filter((n) => n.branch === b && !n.requiresAll);
        const tiers = [...new Set(own.map((n) => n.tier))];
        const got = tiers.filter((t) => own.some((n) => n.tier === t && look(n) === 'owned')).length;
        const can = own.some((n) => look(n) === 'available');
        return `<button type="button" class="jt-rbranch${can ? ' can' : ''}" data-goto="${b}" aria-pressed="${sector === b}">${branchSymbol(b)}<span>${T.branches[b] ?? b}</span><small aria-label="${R.stages(got, tiers.length)}">${got}/${tiers.length}</small></button>`;
      })
      .join('');
    body.querySelector('.jt-rkey')!.innerHTML = Object.entries(R.looks)
      .filter(([id]) => id !== 'storyLocked' || hasStoryGrants)
      .map(([id, [label, hint]]) => `<button type="button" data-filter="${id}" aria-pressed="${filter === id}" title="${hint}">${id === 'route' ? '<span class="jt-rdash" aria-hidden="true"></span>' : seal(null, id, id === 'storyLocked' ? icon('lock') : '')}${label}</button>`)
      .join('');
    body.querySelector('.jt-rroute')!.innerHTML =
      showRoute && route
        ? `<button type="button" class="jt-rroute-go" data-node="${route.target}">${icon('navRoute')}<span><small>${R.routeTitle}</small><b>${name(route.target)}</b><small>${R.routeCost(T.cost(route.cost))}</small></span>${icon('chevron')}</button>`
        : `<p><small>${R.routeTitle}</small>${showRoute ? R.routeNone : R.routeHidden}</p>`;
  }

  function paint() {
    const w = plot.clientWidth;
    const hgt = plot.clientHeight;
    if (!w || !hgt) return;
    const small = phone();
    const compactTargets = small || (!hasCenter && matchMedia(COARSE_POINTER).matches);
    const focused = plot.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.node : null;
    const full = sector ? null : fullMap(owner, data.talents, w, hgt, small);
    const part = sector ? branchMap(owner, data.talents, sector, w, hgt) : null;
    const pos: Map<string, Point> = full?.positions ?? part!.positions;
    const owned = (id: string) => look(byId.get(id)!) === 'owned';
    const line = (a: Point, b: Point, cls: string) => `<line class="${cls}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
    const deco = full
      ? full.rings.map((r, i) => `<circle class="${i === 0 ? 'ring rim' : 'ring'}" cx="${full.center.x}" cy="${full.center.y}" r="${r}"/>`).join('')
      : part!.rows.map((r) => `<path class="ring" d="M0 ${r.y + 22}Q${w / 2} ${r.y - 22} ${w} ${r.y + 22}"/>`).join('');
    const edges = rootEdges(owner, data.talents)
      .filter((e) => pos.has(e.from) && pos.has(e.to))
      .map((e) => {
        const cls = ['edge'];
        if (e.combo) cls.push('combo');
        if (!hasCenter && look(byId.get(e.from)!) === 'fog' && look(byId.get(e.to)!) === 'fog') cls.push('fog');
        if (owned(e.from) && owned(e.to)) cls.push('on');
        if (look(byId.get(e.from)!) === 'excluded' || look(byId.get(e.to)!) === 'excluded') cls.push('closed');
        if (onRoute(e.to) && (onRoute(e.from) || owned(e.from))) cls.push('is-route');
        if (filter && !matches(e.to) && !matches(e.from)) cls.push('dim');
        return line(pos.get(e.from)!, pos.get(e.to)!, cls.join(' '));
      })
      .join('');
    const xy = (p: Point) => `style="left:${p.x}px;top:${p.y}px"`;
    const labels = full
      ? full.labels.map((l) => `<span class="jt-rtag ${l.side}" aria-hidden="true" ${xy(l.at)}>${T.branches[l.branch] ?? l.branch}</span>`).join('')
      : nodes
          .filter((n) => pos.has(n.id) && look(n) !== 'fog')
          .map((n) => `<span class="jt-rname" aria-hidden="true" ${xy({ x: pos.get(n.id)!.x, y: pos.get(n.id)!.y + 26 })}>${name(n.id)}</span>`)
          .join('');
    const rowNames = part ? part.rows.map((r) => `<span class="jt-rrow" aria-hidden="true" ${xy({ x: small ? 36 : 84, y: r.y })}>${kinds[r.tier]}</span>`).join('') : '';
    const centerMark = full && !hasCenter
      ? `<span class="jt-rnode mark jt-rcrest" aria-hidden="true" ${xy(full.center)}>${emblem()}</span>`
      : '';
    const seals = nodes
      .filter((n) => pos.has(n.id))
      .map((n) => {
        const lk = look(n);
        const p = pos.get(n.id)!;
        const dim = matches(n.id) ? '' : ' dim';
        const tappable = lk !== 'fog' && (part !== null || tappableInFullMap(n, compactTargets));
        const marks = `${onRoute(n.id) ? ' is-route' : ''}${n.id === selected ? ' sel' : ''}${n.id === just ? ' just' : ''}${dim}`;
        if (!tappable) return `<span class="jt-rnode mark${marks}" ${xy(p)}>${seal(n, lk, lk === 'fog' && !n.center ? '' : symbols(n))}</span>`;
        return `<button type="button" class="jt-rnode${marks}" data-node="${n.id}" aria-pressed="${n.id === selected}" aria-label="${esc(name(n.id))} · ${R.looks[lk]![0]}" title="${esc(name(n.id))}" ${xy(p)}>${seal(n, lk, symbols(n))}</button>`;
      })
      .join('');
    plot.classList.toggle('is-sector', Boolean(sector));
    plot.innerHTML = `<svg class="jt-rchart" viewBox="0 0 ${w} ${hgt}" aria-hidden="true">${deco}${edges}</svg>${labels}${rowNames}${centerMark}${seals}`;
    if (focused) plot.querySelector<HTMLElement>(`[data-node="${focused}"]`)?.focus({ preventScroll: true });
  }

  /** Dano da técnica que o nó ensina, com os bônus da run: o nível atual e o próximo. */
  function powerLine(n: TalentNode): string {
    const learns = talentLearns(run, n.id, data);
    const tech = learns ? data.techniques[learns] : null;
    if (!tech || tech.baseDamage <= 0) return '';
    const rank = talentRank(n, ctx());
    const at = (r: number) => techPower(tech, heroMods({ ...run, talents: rank ? run.talents : [...run.talents, n.id], talentRanks: { ...run.talentRanks, [n.id]: r } }, data));
    const next = rank >= 1 && rank < talentMaxRank(n) ? at(rank + 1) : null;
    return `<p class="jt-power">${T.power(techName(tech.id), at(Math.max(1, rank)), next, tech.hits ?? 1)}</p>`;
  }

  function detailView() {
    layoutBox.classList.toggle('detail-on', Boolean(selected));
    detail.hidden = !selected;
    const n = selected ? byId.get(selected) : null;
    if (!n) return void (detail.innerHTML = '');
    const st = state(n);
    const lk = look(n);
    const txt = nodeText(run, n);
    const rank = talentRank(n, ctx());
    const max = talentMaxRank(n);
    const canLearn = st === 'available' || st === 'upgradable';
    const cost = rank ? talentRankCost(n) : n.cost;
    const reqs = talentRequirements(n, data.talents).filter((id) => byId.has(id));
    const asks = reqs.map((id) => (look(byId.get(id)!) === 'owned' ? `<span class="got">${icon('check')}${name(id)}</span>` : name(id)));
    const need = n.requiresCount ? R.someOf(n.requiresCount, reqs.length) + ' ' : !n.requiresAll && reqs.length > 1 ? R.oneOf + ' ' : '';
    const opens = nodes.filter((m) => talentRequirements(m, data.talents).includes(n.id)).map((m) => name(m.id));
    const excl = (n.excludes ?? []).filter((id) => byId.has(id)).map(name);
    const origin = n.center ? '' : ` · ${familyOf(n, data.talents).map((b) => T.branches[b] ?? b).join(' + ')}`;
    const action = canLearn
      ? `<button type="button" class="btn primary big" data-buy data-learn>${rank ? T.rankUp(rank + 1, T.cost(cost)) : T.learn(T.cost(cost))}</button>`
      : '';
    const status = `${onRoute(n.id) ? `${R.onRoute} · ` : ''}${rank >= max ? (max > 1 ? R.maxed : R.learned) : R.looks[lk]![0]}${rank && rank < max && !canLearn ? ` · ${R.noPointsUp}` : ''}`;
    detail.innerHTML = `<div class="jt-rdetail-head">${seal(n, lk, symbols(n))}<div class="jt-rdetail-name"><h3 tabindex="-1">${txt.name}</h3><small>${hasStoryGrants && n.capstone ? T.final : kinds[Math.min(n.tier, 7)]}${origin}</small></div>
        <button type="button" class="btn small" data-dismiss data-esc-close aria-label="${R.dismiss}" title="${R.dismiss}">${icon('close')}</button></div>
      <div class="jt-rdetail-copy"><p>${effectOnly(txt.desc)}</p>${max > 1 ? `<p class="jt-rank">${T.rank(rank, max)}${txt.rank ? ` · ${txt.rank}` : ''}</p>` : ''}${powerLine(n)}</div>
      <div class="jt-rdetail-links"><p><b>${R.asks}</b> ${asks.length ? need + asks.join(' · ') : R.none}</p><p><b>${R.opens}</b> ${opens.join(' · ') || R.end}</p>${
        excl.length ? `<p><b>${lk === 'excluded' ? R.closedBy : R.closes}</b> ${excl.join(' · ')}</p>` : ''
      }</div>
      <div class="jt-rdetail-action"><small class="jt-status${onRoute(n.id) ? ' on-route' : ''}">${status}</small>${action}</div>`;
  }

  const render = () => {
    route = suggestedRoute(owner, data.talents, ctx());
    if (filter === 'route' && !showRoute) filter = null;
    controls();
    detailView();
    paint();
    just = null;
  };
  render();
  const watch = typeof ResizeObserver === 'function' ? new ResizeObserver(() => paint()) : null;
  watch?.observe(plot);
  const onResize = () => render();
  window.addEventListener('resize', onResize);

  const open = (id: string, fromMap: boolean, fromRoute: boolean) => {
    const n = byId.get(id);
    if (!n || (look(n) === 'fog' && !fromRoute)) return;
    if (selected === id) return close();
    // A rota pode apontar para fora do ramo aberto: volta ao mapa inteiro.
    if (!fromMap && sector && !familyOf(n, data.talents).includes(sector)) sector = null;
    selected = id;
    render();
    detail.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
    if (phone() && detail.getBoundingClientRect().bottom > window.innerHeight) detail.scrollIntoView({ block: 'end' });
  };
  const close = () => {
    const back = selected;
    selected = null;
    render();
    body.querySelector<HTMLElement>(`.jt-plot [data-node="${back}"], .jt-rroute-go[data-node="${back}"]`)?.focus({ preventScroll: true });
  };

  return new Promise((resolve) => {
    root.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('button');
      if (!t) return;
      if (t.hasAttribute('data-close')) {
        watch?.disconnect();
        window.removeEventListener('resize', onResize);
        root.remove();
        return resolve(run);
      }
      if (t.dataset.node) return open(t.dataset.node, Boolean(t.closest('.jt-plot')), t.classList.contains('jt-rroute-go'));
      if (t.dataset.goto) {
        sector = sector === t.dataset.goto ? null : t.dataset.goto;
        selected = null;
        filter = null;
        render();
        return body.querySelector<HTMLElement>(`[data-goto="${t.dataset.goto}"]`)?.focus({ preventScroll: true });
      }
      if (t.dataset.filter) {
        filter = filter === t.dataset.filter ? null : t.dataset.filter;
        if (filter === 'route') showRoute = true;
        render();
        return body.querySelector<HTMLElement>(`[data-filter="${t.dataset.filter}"]`)?.focus({ preventScroll: true });
      }
      if (t.hasAttribute('data-route')) {
        showRoute = !showRoute;
        return render();
      }
      if (t.hasAttribute('data-overview')) {
        sector = selected = filter = null;
        return render();
      }
      if (t.hasAttribute('data-dismiss')) return close();
      if (t.hasAttribute('data-buy') && selected) {
        run = buyTalent(run, selected, host.unlocked(), data);
        just = selected;
        host.mood('good');
        render();
        detail.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
      }
    });
    // Setas: andam até o selo tocável mais perto naquela direção, no mapa ou no recorte.
    root.addEventListener('keydown', (e) => {
      const cur = (e.target as HTMLElement).closest?.<HTMLElement>('.jt-plot [data-node]');
      const dir = ({ ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] } as Record<string, [number, number]>)[e.key];
      if (!cur || !dir) return;
      const [dx, dy] = dir;
      const best = [...plot.querySelectorAll<HTMLElement>('[data-node]')]
        .map((el) => ({ el, vx: el.offsetLeft - cur.offsetLeft, vy: el.offsetTop - cur.offsetTop }))
        .filter((c) => c.vx * dx + c.vy * dy > 0)
        .sort((a, b) => Math.hypot(a.vx, a.vy) - Math.hypot(b.vx, b.vy))[0];
      if (!best) return;
      e.preventDefault();
      best.el.focus();
    });
  });
}
