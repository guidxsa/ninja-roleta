// Páginas do Registro ninja: Histórico, Livro Bingo, Relíquias e Conquistas.
import { type AchievementCategory } from '../src/core/achievements';
import { type Difficulty } from '../src/core/difficulty';
import { achievements } from '../src/data/achievements';
import { campaign } from '../src/data/campaign';
import { jornadaAchievements } from '../src/data/jornada/achievements';
import { lineages as allLineages } from '../src/data/lineages';
import { ptBR as S } from '../src/data/strings/ptBR';
import { loadJornada } from '../src/state/jornadaSave';
import { originRecords } from '../src/state/profile';
import { storyStages } from '../src/core/jornada/run';
import { lastPlayedMode, type RegistryMode } from '../src/core/registro';
import { jornadaData } from '../src/data/jornada';
import { loadJornadaRuns, type JornadaRunRecord } from '../src/state/jornadaRuns';
import { loadRuns, type RunRecord } from '../src/state/runHistory';
import { achievementIcon } from './achievementIcons';
import { bingoPage } from './bingoSheet';
import { clanSymbol, icon } from './art';
import { esc, h, openDialog } from './dom';
import { navigateGate, difficultyStats } from './gate';
import { relicCollection, relicName } from './jornada/relics';
import { data, foePortrait, villainName, stageName, originLabel, diffChip } from './roleta/common';
import { ses } from './roleta/session';
import { tip } from './tooltip';

export type ProfileTab = 'history' | 'achievements' | 'bingo' | 'origins' | 'relics';
export type RegistryPage = 'history' | 'bingo' | 'relics' | 'achievements';
export const registryPages: readonly RegistryPage[] = ['history', 'bingo', 'relics', 'achievements'];
export type HistoryMode = RegistryMode;
/** Etiqueta da run que passou do fim original (modo infinito do Ninja Experiente), com o ciclo alcançado. */
const infiniteChip = (cycle: number | undefined) => ((cycle ?? 0) > 0 ? ` <span class="chip jcycle">${icon('cycle')} ${S.ui.infiniteTag((cycle ?? 0) + 1)}</span>` : '');

export type HistoryFilter = 'general' | 'origins' | 'difficulty';
/** Filtro das Conquistas: todas, só as do Arcade ou só as da Jornada. */
export type AchievementFilter = 'all' | 'roleta' | 'jornada';
/** Selo de cada seção do Registro: 歴 histórico, 功 conquistas, 手配 Livro Bingo (procurados), 宝 relíquias. */
export const REGISTRY_KANJI: Record<RegistryPage, string> = { history: '歴', achievements: '功', bingo: '手配', relics: '宝' };

/** Modo em jogo (o Portão marca ao entrar num modo e limpa ao voltar). Sem modo, a janela abre no último jogado. */
let playing: HistoryMode | null = null;
export function setRegistryContext(mode: HistoryMode | null): void {
  playing = mode;
}
const contextMode = (): HistoryMode =>
  playing ?? ses.settings.lastMode ?? lastPlayedMode(loadRuns(ses.storage), loadJornadaRuns(ses.storage));

/** Os atalhos (cabeçalho, lateral, barra de baixo, "Ver todas") abrem a janela; Origens é o filtro do Histórico do Arcade. */
export function openProfile(tab: ProfileTab = 'history') {
  openRegistry(tab === 'origins' ? 'history' : tab, tab === 'origins' ? { filter: 'origins', mode: 'roleta' } : {});
}

/**
 * Registro ninja em janela, por cima de qualquer tela (docs/base/perfil.md): não interrompe a partida.
 * Abre no modo do contexto (`contextMode`); as abas trocam a seção dentro da mesma janela, sem empilhar no voltar.
 * Cada seção começa no modo do contexto e guarda o próprio filtro (o do Histórico não muda o das outras).
 */
export function openRegistry(
  page: RegistryPage = 'history',
  opts: { filter?: HistoryFilter; mode?: HistoryMode; path?: Difficulty } = {},
): HTMLElement {
  const D = S.ui.desk;
  const P = S.profile;
  document.querySelector('.registry-window')?.remove();
  const ctx = opts.mode ?? contextMode();
  let mode = ctx;
  let filter = opts.filter ?? 'general';
  // Caminho do card do lobby do Arcade (tarefa telas-modo): filtra a lista Geral até o jogador limpar ou trocar de filtro.
  let path = opts.path;
  let achMode: AchievementFilter = ctx === 'roleta' ? 'roleta' : 'jornada';
  // Os filtros das seções que se montam sozinhas também duram enquanto a janela está aberta.
  let relicMode: Parameters<typeof relicCollection>[2] = ctx === 'roleta' ? 'roleta' : 'jornada';
  let bingoMode = ctx;
  const root = h(`<div class="modal registry-window" aria-label="${D.nav.registry}"><section class="modal-body registry profile">
    <header class="registry-head"><div class="modal-tab"><span class="seal modal-seal" aria-hidden="true"></span><h1></h1>
      <button type="button" class="btn small close" data-close aria-label="${S.ui.close}" title="${S.ui.close}">${icon('close')}</button></div></header>
    <nav class="registry-tabs" aria-label="${D.nav.registry}">${registryPages.map(id =>
      `<button type="button" class="btn" data-page="${id}">${D.nav[id]}</button>`).join('')}</nav>
    <div class="registry-filters"></div>
    <div class="profile-body"></div></section></div>`);
  const seal = root.querySelector<HTMLElement>('.registry-head .seal')!;
  const title = root.querySelector<HTMLElement>('.registry-head h1')!;
  const filters = root.querySelector<HTMLElement>('.registry-filters')!;
  let body = root.querySelector<HTMLElement>('.profile-body')!;
  const segment = (label: string, attr: string, ids: readonly string[], names: Record<string, string>, on: string, cls: string) =>
    `<div class="segmented ${cls}" role="group" aria-label="${label}">${ids.map(id =>
      `<button type="button" class="btn seg" data-${attr}="${id}" aria-pressed="${id === on}">${names[id]}</button>`).join('')}</div>`;
  /** Seletores da seção: montados só ao trocar de seção, para o foco do teclado ficar no botão escolhido. */
  const mountFilters = () => {
    filters.innerHTML = page === 'history'
      ? segment(S.jornada.modes.title, 'mode', ['roleta', 'story', 'path'], D.nav, mode, 'history-modes')
        + segment(D.nav.roleta, 'filter', ['general', 'origins', 'difficulty'], D.filters, filter, 'desk-filters')
      : page === 'achievements' ? segment(D.nav.achievements, 'ach-mode', ['all', 'roleta', 'jornada'], P.achModes, achMode, 'ach-modes') : '';
    filters.hidden = !filters.innerHTML;
  };
  const syncFilters = () => {
    filters.querySelectorAll<HTMLElement>('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    filters.querySelectorAll<HTMLElement>('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    filters.querySelectorAll<HTMLElement>('[data-ach-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.achMode === achMode)));
    const desk = filters.querySelector<HTMLElement>('.desk-filters');
    if (desk) desk.hidden = mode !== 'roleta';
  };
  const fill = () => {
    syncFilters();
    // Um corpo novo a cada troca: os ouvintes da seção anterior (Livro Bingo, Relíquias) não ficam presos nele.
    const fresh = h(`<div class="profile-body"></div>`);
    body.replaceWith(fresh);
    body = fresh;
    if (page === 'relics') return relicCollection(body, ses.profile.relics, relicMode, (m) => (relicMode = m));
    if (page === 'bingo') return bingoPage(body, bingoMode, (m) => (bingoMode = m));
    if (page === 'achievements') {
      body.innerHTML = achievementsTab(achMode);
      return;
    }
    if (mode === 'roleta') {
      if (filter === 'general') {
        historyTab(body, path);
        body.querySelector('[data-clear-path]')?.addEventListener('click', () => {
          path = undefined;
          fill();
        });
      }
      else body.innerHTML = filter === 'origins' ? originsTab() : difficultyStats();
      return;
    }
    const saves = mode === 'story' ? [loadJornada(ses.storage, 'canon')]
      : (['adventurer', 'expert'] as const).map(difficulty => loadJornada(ses.storage, 'generic', difficulty));
    const saveCards = saves.filter(saved => saved !== null).map(saved => `
      <div class="registry-save">
        <strong>${saved.mode === 'generic' ? `${S.difficulty[saved.difficulty].name} · ` : ''}${D.savedStop(saved.stageIndex + 1, saved.stopIndex + 1)}</strong>
        <button type="button" class="btn primary" data-choice="continue"${saved.mode === 'generic' ? ` data-difficulty="${saved.difficulty}"` : ''}>${S.ui.continue}</button>
      </div>`).join('');
    const best = mode === 'path' && ses.profile.jornada?.generic;
    const record = mode === 'path' ? `<p><b>${D.campaignRecord}</b> · ${best ? D.campaignResult(best.cycle, best.stage, best.won) : D.none}</p>` : '';
    body.innerHTML = `${record}${saveCards || `<p class="muted">${D.historyEmpty[mode]}</p>`}${jornadaHistory(mode)}${jornadaAchievementsSection(new Set(Object.keys(ses.profile.achievements)), mode)}`;
    const list = body.querySelector<HTMLElement>('.history');
    if (list) bindRunRows(list);
  };
  const showPage = () => {
    const k = REGISTRY_KANJI[page];
    seal.textContent = k;
    seal.classList.toggle('two', k.length > 1);
    title.textContent = D.nav[page];
    root.querySelectorAll<HTMLElement>('[data-page]').forEach(b =>
      b.dataset.page === page ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    mountFilters();
    fill();
  };
  root.addEventListener('click', event => {
    const target = event.target as HTMLElement;
    // Fundo da janela ou o X do cabeçalho fecham (o X da ficha do Livro Bingo fecha só a ficha).
    if (target === root || target.closest('.registry-head [data-close]')) return root.remove();
    const button = target.closest<HTMLButtonElement>('button');
    if (!button) return;
    // Retomar a Jornada salva sai da tela atual: fecha a janela e segue pela confirmação de sair da partida, como antes.
    if (button.dataset.choice === 'continue') {
      root.remove();
      const difficulty = button.dataset.difficulty;
      navigateGate({ mode, resume: difficulty === 'adventurer' || difficulty === 'expert' ? difficulty : true });
      return;
    }
    if (button.dataset.page) {
      page = button.dataset.page as RegistryPage;
      return showPage();
    }
    if (button.dataset.mode && button.closest('.registry-filters')) {
      mode = button.dataset.mode as HistoryMode;
      path = undefined;
    } else if (button.dataset.filter) {
      filter = button.dataset.filter as HistoryFilter;
      path = undefined;
    }
    else if (button.dataset.achMode) achMode = button.dataset.achMode as AchievementFilter;
    else return;
    fill();
  });
  showPage();
  openDialog(root);
  return root;
}

/** Selo da conquista: o ícone dela num selo dourado quando liberada; contorno com cadeado quando não. */
export const achSeal = (on: boolean, id: string) =>
  on ? `<span class="ach-ico seal gold" aria-hidden="true">${achievementIcon(id)}</span>` : `<span class="ach-ico seal ghost" aria-hidden="true">${icon('lock')}</span>`;

export function achievementsTab(only: AchievementFilter = 'all'): string {
  const A = S.achievements;
  const unlocked = new Set(Object.keys(ses.profile.achievements));
  if (only === 'jornada') {
    const n = jornadaAchievements.filter((a) => unlocked.has(a.id)).length;
    return `<p class="muted small center">${A.count(n, jornadaAchievements.length)}</p>${jornadaAchievementsSection(unlocked)}`;
  }
  const cats: AchievementCategory[] = ['milestone', 'luck', 'style', 'secret'];
  // Clássicas (mecânica que saiu do Roleta) só aparecem para quem já tem, e não contam no total.
  const shown = achievements.filter((a) => !a.legacy || unlocked.has(a.id));
  // O total soma as da Jornada (seção no fim da página), como a ficha do Início: antes aqui dava 0 de 45 e lá 0/64.
  const counted = [...achievements.filter((a) => !a.legacy), ...(only === 'all' ? jornadaAchievements : [])];
  const got = counted.filter((a) => unlocked.has(a.id)).length;
  return `<p class="muted small center">${A.count(got, counted.length)}</p>${cats
    .map((cat) => {
      const list = shown.filter((a) => a.category === cat);
      const n = list.filter((a) => unlocked.has(a.id)).length;
      return `<h3 class="ach-cat">${A.categories[cat]} <small class="muted">${A.progress(n, list.length)}</small></h3><ul class="ach-list">${list
        .map((a) => {
          const on = unlocked.has(a.id);
          const txt = !on && a.hidden ? { name: A.hiddenName, desc: A.hiddenDesc } : A.list[a.id] ?? { name: a.id, desc: '' };
          const prog = !on && a.progress ? ` <small class="muted">${A.progress(...a.progress(unlocked))}</small>` : '';
          return `<li class="ach ${on ? 'on' : 'off'}">${achSeal(on, a.id)}<span><b>${txt.name}</b>${prog}<small>${txt.desc}</small></span></li>`;
        })
        .join('')}</ul>`;
    })
    .join('')}${only === 'all' ? jornadaAchievementsSection(unlocked) : ''}`;
}

/** Conquistas da Jornada: mesma aba, categoria própria (docs/base/perfil.md#categorias). */
/** As conquistas da História e da Campanha; com `mode`, só as do modo e as comuns aos dois. */
export function jornadaAchievementsSection(unlocked: ReadonlySet<string>, mode?: 'story' | 'path'): string {
  const A = S.achievements;
  const JA = S.jornada.achievements;
  const list = jornadaAchievements.filter((a) => !mode || !a.mode || a.mode === mode);
  const n = list.filter((a) => unlocked.has(a.id)).length;
  return `<h3 class="ach-cat">${mode ? S.ui.desk.nav[mode] : JA.category} <small class="muted">${A.progress(n, list.length)}</small></h3><ul class="ach-list">${list
    .map((a) => {
      const on = unlocked.has(a.id);
      const txt = !on && a.hidden ? { name: A.hiddenName, desc: A.hiddenDesc } : JA.list[a.id] ?? { name: a.id, desc: '' };
      return `<li class="ach ${on ? 'on' : 'off'}">${achSeal(on, a.id)}<span><b>${txt.name}</b><small>${txt.desc}</small></span></li>`;
    })
    .join('')}</ul>`;
}

export function originsTab(): string {
  const P = S.profile;
  const rec = originRecords(loadRuns(ses.storage));
  // Linhagem fora do sorteio só aparece para quem jogou com ela.
  const lineages = allLineages.filter((l) => data.lineages.some((x) => x.id === l.id) || rec[l.id]);
  return `<p class="muted small">${P.originsIntro}</p><ul class="history">${lineages
    .map((l) => {
      const r = rec[l.id];
      const name = l.id === 'common' ? S.origin.common : S.lineages[l.id] ?? l.id;
      if (!r) return `<li><div class="row between"><b>${name}</b><small class="muted">${P.neverPlayed}</small></div></li>`;
      const pct = Math.round((r.wins / r.runs) * 100);
      const stage = campaign[r.furthestStage];
      const far = r.wins > 0 ? S.ui.runStatus.victory : r.bestFights >= 0 ? S.roleta.run.reached(1, r.bestFights) : stage ? P.furthest(stageName(stage)) : '';
      return `<li><div class="row between"><b>${name}</b><b>${P.winRate(pct)}</b></div>
        <small class="muted">${P.originLine(r.runs, r.wins)} · ${far}</small></li>`;
    })
    .join('')}</ul>`;
}

/** Histórico do Arcade. Com `path`, só as runs daquele caminho, e um botão para ver todas. */
export function historyTab(container: HTMLElement, path?: Difficulty) {
  const runs = loadRuns(ses.storage).filter((r) => !path || r.difficulty === path);
  const pathBar = path
    ? `<p class="history-path">${diffChip(path)} <button type="button" class="btn small" data-clear-path>${icon('close')} ${S.ui.desk.clearPath}</button></p>`
    : '';
  container.innerHTML = `${pathBar}<label class="toggle"><input type="checkbox" id="show-rerolls"> ${S.ui.showRerolls}</label>
    <ul class="history"></ul>`;
  const list = container.querySelector<HTMLElement>('.history')!;
  bindRunRows(list);

  const render = (withRerolls: boolean) => {
    const shown = runs.filter((r) => withRerolls || r.status !== 'reroll');
    list.innerHTML = shown.length
      ? shown
          .map((r, i) => {
            const o = r.origin;
            const origin = `${originLabel(o)}${o.elements.map((e) => ` · ${S.elements[e]}`).join('')}${o.jinchuuriki ? ` · ${S.origin.jinchuuriki}` : ''}`;
            const stage = campaign[r.furthestStage];
            // Roleta enxuto: ciclo e lutas; registros antigos: a etapa da campanha.
            const reached =
              r.status === 'reroll'
                ? ''
                : r.fights !== undefined
                  ? S.roleta.run.reached((r.cycle ?? 0) + 1, r.fights)
                  : r.status !== 'victory' && stage
                    ? S.ui.reachedStage(stageName(stage))
                    : '';
            const line = [runDate(r.startedAt), reached, r.revivesUsed > 0 ? S.ui.revivesUsed(r.revivesUsed) : ''].filter(Boolean).join(' · ');
            const tags = `${r.difficulty ? diffChip(r.difficulty) : ''} <span class="chip st-${r.status}">${S.ui.runStatus[r.status]}</span>${infiniteChip(r.cycle)}`;
            return runRow(`r${i}`, clanSymbol(o.lineageId), 'roleta', origin, line, tags, roletaDetails(r, origin, reached));
          })
          .join('')
      : `<li class="muted">${S.ui.historyEmpty}</li>`;
  };
  render(false);
  container.querySelector<HTMLInputElement>('#show-rerolls')!.addEventListener('change', (e) => {
    render((e.target as HTMLInputElement).checked);
  });
}

const runDate = (iso: string) => (iso ? new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '');

/** Ícone de cada modo na linha do Histórico (os mesmos da navegação). */
const MODE_ICONS: Record<HistoryMode, string> = { roleta: 'fortuneWheel', story: 'navScroll', path: 'navRoute' };

/**
 * Linha do Histórico: o cabeçalho é um botão que abre os detalhes (`aria-expanded`), com o símbolo da origem ou da
 * classe, o ícone do modo, o nome, a linha curta e os chips de dificuldade e resultado.
 */
function runRow(id: string, symbol: string, mode: HistoryMode, title: string, line: string, tags: string, details: string): string {
  return `<li class="run-row"><button type="button" class="run-head" aria-expanded="false" aria-controls="run-${id}">
      <span class="run-sym" aria-hidden="true">${symbol}<span class="run-mode">${icon(MODE_ICONS[mode])}</span></span>
      <span class="run-main"><b>${title}</b><small class="muted">${line}</small></span>
      <span class="run-tags">${tags}</span><span class="run-caret" aria-hidden="true">${icon('chevron')}</span></button>
    <div class="run-details" id="run-${id}" role="region" aria-label="${S.profile.run.details}" hidden>${details}</div></li>`;
}

/** Abre e fecha a linha tocada (mais de uma pode ficar aberta, para comparar runs). */
function bindRunRows(list: HTMLElement) {
  list.addEventListener('click', (event) => {
    const head = (event.target as HTMLElement).closest<HTMLButtonElement>('.run-head');
    if (!head) return;
    const open = head.getAttribute('aria-expanded') !== 'true';
    head.setAttribute('aria-expanded', String(open));
    head.closest('.run-row')!.classList.toggle('open', open);
    list.querySelector<HTMLElement>(`#${head.getAttribute('aria-controls')}`)!.hidden = !open;
  });
}

const fact = (label: string, value: string) => (value ? `<dt>${label}</dt><dd>${value}</dd>` : '');
const relicList = (ids: readonly string[] | undefined) => (ids?.length ? ids.map((id) => esc(relicName(id))).join(', ') : S.profile.run.none);

function roletaDetails(r: RunRecord, origin: string, reached: string): string {
  const R = S.profile.run;
  if (r.status === 'reroll') return `<p class="muted small">${R.oldRecord}</p>`;
  const old = r.foes === undefined;
  const foes = r.foes?.length
    ? `<ol class="run-foes">${r.foes
        .map(
          (f) =>
            `<li class="${f.won ? 'won' : 'lost'}"${tip(villainName(f.id), f.won ? R.won : R.lost)}>${foePortrait(f.id, 'sm')}<span class="run-foe-mark" aria-hidden="true">${icon(f.won ? 'check' : 'close')}</span><span class="sr-only">${villainName(f.id)}: ${f.won ? R.won : R.lost}</span></li>`,
        )
        .join('')}</ol>`
    : '';
  const events =
    r.events && Object.keys(r.events).length
      ? Object.entries(r.events)
          .map(([id, n]) => `${S.events[id]?.name ?? id}${n > 1 ? ` ×${n}` : ''}`)
          .join(', ')
      : R.none;
  const facts = [
    fact(R.origin, origin),
    fact(R.difficulty, r.difficulty ? S.difficulty[r.difficulty].name : ''),
    fact(R.reached, reached),
    old ? '' : fact(R.fallenTo, r.fallenTo ? villainName(r.fallenTo) : ''),
    old ? '' : fact(R.relics, relicList(r.relics)),
    old ? '' : fact(R.events, events),
    old ? '' : fact(R.bestHit, String(r.bestHit ?? 0)),
    fact(R.revives, String(r.revivesUsed)),
    fact(R.date, runDate(r.startedAt)),
    fact(R.seed, r.seed !== undefined ? String(r.seed) : ''),
  ].join('');
  return `<dl class="run-facts">${facts}</dl>${foes ? `<h4 class="run-sub">${R.foes}</h4>${foes}` : ''}${old ? `<p class="muted small">${R.oldRecord}</p>` : ''}`;
}

/** Clã do protagonista da Jornada: o Naruto é Uzumaki, o Sasuke é Uchiha; no Caminho Ninja, a classe. */
const jornadaClan = (r: JornadaRunRecord) => (r.hero === 'naruto' ? 'uzumaki' : r.hero === 'sasuke' ? 'uchiha' : r.classId === 'common' ? null : r.classId);

function jornadaStageName(r: JornadaRunRecord): string {
  const stages = r.mode === 'generic' ? jornadaData.generic.stages : storyStages({ campaign: r.campaign }, jornadaData);
  const id = stages[r.stageIndex]?.id;
  return id ? S.jornada.stages[id] ?? id : '';
}

/** As runs terminadas da História ou da Campanha (`jornada_runs_v1`), mais recente primeiro. */
export function jornadaHistory(mode: 'story' | 'path'): string {
  const R = S.profile.run;
  const J = S.jornada;
  const runs = loadJornadaRuns(ses.storage).filter((r) => r.mode === (mode === 'story' ? 'canon' : 'generic'));
  if (!runs.length) return `<p class="muted">${R.empty[mode]}</p>`;
  return `<h3 class="run-sub">${R.finished}</h3><ul class="history">${runs
    .map((r, i) => {
      const hero = J.names[r.hero] ?? r.hero;
      const klass = r.mode === 'generic' ? J.genericStart.classes[r.classId]?.name ?? r.classId : '';
      const element = [r.element, r.secondElement]
        .filter((e): e is NonNullable<typeof e> => Boolean(e))
        .map((e) => S.elements[e])
        .join(' · ');
      const title = [r.mode === 'generic' ? klass : hero, element].filter(Boolean).join(' · ');
      const reached = R.stage(r.cycle + 1, r.stageIndex + 1, r.stopIndex + 1, jornadaStageName(r));
      const line = [runDate(r.updatedAt), reached].filter(Boolean).join(' · ');
      const tags = `${diffChip(r.difficulty)} <span class="chip st-${r.status}">${S.ui.runStatus[r.status]}</span>${infiniteChip(r.cycle)}`;
      const facts = [
        fact(R.hero, hero),
        fact(R.klass, klass),
        fact(R.element, element),
        fact(R.difficulty, S.difficulty[r.difficulty].name),
        fact(R.reached, reached),
        fact(R.level, String(r.level)),
        fact(R.foes, R.fights(r.fights, r.wins)),
        fact(R.alliesLost, String(r.alliesLost)),
        fact(R.bestHit, String(r.bestHit)),
        fact(R.relics, relicList(r.relics)),
        fact(R.date, runDate(r.startedAt)),
      ].join('');
      return runRow(`${mode}${i}`, clanSymbol(jornadaClan(r)), mode, title, line, tags, `<dl class="run-facts">${facts}</dl>`);
    })
    .join('')}</ul>`;
}
