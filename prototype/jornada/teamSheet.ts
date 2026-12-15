// Ficha da equipe da Campanha e da História (docs/visual/run-campanha.md#ficha-da-equipe; tarefa campanha-piloto).
// Uma aba por membro (líder e os apoios da próxima luta), o alto fixo (retrato, classe e elemento, nível, vida, chakra,
// XP e atributos) e as páginas: Técnicas, Talentos e Bolsa no líder; Técnicas no apoio. A mesma Ficha abre em janela
// (botão Ficha, inclusive no meio da luta). A mesa da Campanha mostra um resumo independente.
import type { FighterMods, JTechnique } from '../../src/core/jornada/types';
import {
  afterWinRecovery,
  allyTechniques,
  CONSUMABLES,
  elementOf,
  heroActives,
  heroMods,
  memberSheet,
  memberState,
  nextFightTeam,
  supportClass,
  talentContext,
  teamMods,
  xpToNext,
  type JRun,
} from '../../src/core/jornada/run';
import { talentState, type TalentNode, type TalentState } from '../../src/core/jornada/talents';
import { jornadaData as data } from '../../src/data/jornada';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { clanSymbol, fighterPortrait, icon } from '../art';
import { esc, h, openDialog } from '../dom';
import { pagesHtml, type PageSpec } from '../pager';
import { elementChip } from '../tips';
import { tip } from '../tooltip';
import { liveBattle, liveBattleRun, memberLabel, techName } from './battle';
import { techCard } from './cards';
import type { JornadaHost } from './host';
import { relicDesc, relicName, relicSlot } from './relics';
import { branchIcon, familyOf, rootBranches } from './rootTree';
import { nodeText } from './talentTree';
import { themeOf } from './theme';

const J = S.jornada;
const F = J.sheet;
const M = J.map;
const T = J.talents;
const pct = (n: number) => Math.round(n * 100);
const fmtMult = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');
const PAGE_KEY = 'jteam_page_v1';

// ---------------------------------------------------------------------------
// Modelo (sem DOM)

export type SheetPage = 'techs' | 'talents' | 'bag';

/** Páginas de cada membro: o líder tem as três; o apoio, só Técnicas (talentos, relíquias e bolsa são da run). */
export const memberPages = (run: Pick<JRun, 'hero'>, id: string): SheetPage[] => (id === run.hero ? ['techs', 'talents', 'bag'] : ['techs']);

/** A equipe da Ficha, na ordem das abas: o líder e os apoios da próxima luta. */
export const sheetTeam = (run: JRun): string[] => [run.hero, ...nextFightTeam(run, data).filter((id) => id !== run.hero)];

export interface BranchProgress {
  branch: string;
  /** Etapas do ramo com um talento aprendido, inclusive a do talento final da História. */
  got: number;
  total: number;
  /** Há um talento do ramo à venda agora. */
  can: boolean;
}

const OWNED: TalentState[] = ['owned', 'upgradable', 'maxed'];

/**
 * Progresso da árvore do líder na página Talentos: cada ramo em etapas (um tier por etapa, até o avançado) e os
 * encontros e confluências já aprendidos.
 */
export function talentProgress(run: JRun, unlocked: ReadonlySet<string>): { branches: BranchProgress[]; combos: TalentNode[]; points: number } {
  const ctx = talentContext(run, unlocked);
  const mine = data.talents.filter((n) => n.owner === run.hero);
  const state = (n: TalentNode) => talentState(n, data.talents, ctx);
  const branches = rootBranches(run.hero, data.talents).map((branch) => {
    const own = mine.filter((n) => n.branch === branch && !n.requiresAll && !n.center);
    const tiers = [...new Set(own.map((n) => n.tier))];
    const got = tiers.filter((t) => own.some((n) => n.tier === t && OWNED.includes(state(n)))).length;
    return { branch, got, total: tiers.length, can: own.some((n) => state(n) === 'available') };
  });
  const combos = mine.filter((n) => (n.requiresAll || n.center) && OWNED.includes(state(n)));
  return { branches, combos, points: run.talentPoints };
}

// ---------------------------------------------------------------------------
// Peças

const portraitSpec = (run: JRun, id: string) => (run.skin && id === run.hero ? `ninja:${run.skin}` : (data.characters[id]?.portrait ?? 'ninja:common'));

/** Brasão do membro: o tema da classe do protagonista; nos suportes, o da classe ou o da ficha. */
function crestOf(run: JRun, id: string): string {
  if (id === run.hero) return themeOf(run.hero).crest;
  const cls = supportClass(id, data);
  if (cls) return cls.id;
  const key = (data.characters[id]?.portrait ?? '').split(':')[1] ?? '';
  return ['uchiha', 'hyuuga', 'nara', 'akimichi', 'inuzuka', 'uzumaki', 'taijutsuProdigy'].includes(key) ? key : 'common';
}

/** Classe por extenso: a do Caminho Ninja (prodígio à parte); na História, o próprio personagem. */
function className(run: JRun, id: string): string {
  if (id === run.hero) {
    if (run.mode !== 'generic') return J.names[id] ?? id;
    return id === 'prodigy' ? (J.names.prodigy ?? id) : (J.genericStart.classes[run.classId]?.name ?? run.classId);
  }
  const cls = supportClass(id, data);
  return cls ? `${J.genericStart.classes[cls.id]?.name ?? cls.id} · ${F.support}` : F.support;
}

/** Bônus resumidos em chips (só o que não é neutro). */
function modChips(m: FighterMods): string[] {
  const X = F.mods;
  const out: string[] = [];
  if (m.damageMult !== 1) out.push(X.damageMult(fmtMult(m.damageMult)));
  for (const [t, x] of Object.entries(m.typeDamageMult)) if (x !== 1) out.push(X.typeDamageMult(J.types[t] ?? t, fmtMult(x)));
  if (m.taijutsuFlat) out.push(X.taijutsuFlat(m.taijutsuFlat));
  if (m.critBonus) out.push(X.critBonus(pct(m.critBonus)));
  if (m.accuracyBonus) out.push(X.accuracyBonus(pct(m.accuracyBonus)));
  if (m.evasion) out.push(X.evasion(pct(m.evasion)));
  if (m.regenHp) out.push(X.regenHp(m.regenHp));
  if (m.lowHpDamageMult !== 1) out.push(X.lowHpDamageMult(fmtMult(m.lowHpDamageMult)));
  if (m.startClones) out.push(X.startClones(m.startClones));
  if (m.extraClones) out.push(X.extraClones(m.extraClones));
  if (m.startShieldPct) out.push(X.startShieldPct(pct(m.startShieldPct)));
  if (m.chakraDiscount) out.push(X.chakraDiscount(m.chakraDiscount));
  if (m.surviveOnce) out.push(X.surviveOnce);
  if (m.reviveHpBonus) out.push(X.reviveHpBonus(pct(m.reviveHpBonus)));
  if (m.startChakra) out.push(X.startChakra(m.startChakra));
  if (m.gateLevels) out.push(X.gateLevels(1 + m.gateLevels));
  if (m.cloneCounter) out.push(X.cloneCounter(m.cloneCounter));
  if (m.damagePerClone) out.push(X.damagePerClone(pct(m.damagePerClone)));
  if (m.stunnedDamageMult !== 1) out.push(X.stunnedDamageMult(fmtMult(m.stunnedDamageMult)));
  if (m.effectChanceBonus) out.push(X.effectChanceBonus(pct(m.effectChanceBonus)));
  for (const [id, x] of Object.entries(m.techDamageMult)) if (x !== 1) out.push(X.techDamageMult(techName(id), fmtMult(x)));
  for (const [id, n] of Object.entries(m.techChakraDiscount)) if (n) out.push(X.techChakraDiscount(techName(id), n));
  return out;
}

const techRow = (t: JTechnique, mods: FighterMods): string => techCard(t, mods, { showType: true });

function bar(kind: 'hp' | 'ck' | 'xp', cur: number, max: number, label: string): string {
  return `<div class="bar bar-${kind}"><div class="fill" style="width:${max ? Math.max(0, Math.min(100, (cur / max) * 100)) : 0}%"></div><span>${label} ${Math.max(0, cur)}/${max}</span></div>`;
}

function attrRow(key: 'taijutsu' | 'ninjutsu' | 'genjutsu' | 'speed' | 'physical' | 'mental', value: number, top: number): string {
  const w = top > 0 ? Math.max(6, Math.min(100, (value / top) * 100)) : 0;
  return `<li${tip(S.stats[key], S.tips.stats[key])}><span>${S.stats[key]}</span><b>${value}</b><i style="width:${w}%"></i></li>`;
}

/** O que a Ficha oferece abrir (árvore e moveset). Sem isso (no meio da luta), os botões não aparecem. */
export type SheetOpen = 'talents' | 'moveset';

interface MemberOpts {
  /** Os botões de abrir a árvore e o moveset aparecem. */
  actions: boolean;
}

function techsPage(run: JRun, id: string, mods: FighterMods, o: MemberOpts): string {
  const hero = id === run.hero;
  const techs = (hero ? run.moveset : allyTechniques(run, id, data)).map((t) => data.techniques[t]).filter((t) => t !== undefined);
  const actives = hero ? heroActives(run, data).map((t) => data.techniques[t]!).filter(Boolean) : [];
  const chips = modChips(mods);
  return `<h4>${hero ? F.moveset : F.techniques}</h4><ul class="techs">${techs.map((t) => techRow(t, mods)).join('')}</ul>
    ${actives.length ? `<h4>${F.actives}</h4><ul class="techs">${actives.map((t) => techRow(t, mods)).join('')}</ul>` : ''}
    <h4>${hero ? F.bonuses : F.teamBonuses}</h4>
    ${chips.length ? `<div class="mods">${chips.map((c) => `<span class="chip">${c}</span>`).join('')}</div>` : `<p class="muted small">${F.noBonus}</p>`}
    ${hero && o.actions ? `<button type="button" class="btn small jteam-go" data-open="moveset">${icon('swords')} ${F.openMoveset}</button>` : ''}`;
}

function talentsPage(host: JornadaHost, run: JRun, o: MemberOpts): string {
  const { branches, combos, points } = talentProgress(run, host.unlocked());
  const element = run.elements[run.hero] ?? null;
  const rows = branches
    .map((b) => {
      const name = T.branches[b.branch] ?? b.branch;
      return `<li class="jteam-branch${b.can ? ' can' : ''}${b.got === b.total ? ' full' : ''}">${icon(branchIcon(b.branch, element))}<span>${esc(name)}</span>
        <small aria-label="${F.branchStages(b.got, b.total)}">${b.got}/${b.total}</small><i style="--p:${b.total ? (b.got / b.total) * 100 : 0}%" aria-hidden="true"></i></li>`;
    })
    .join('');
  const combo = combos
    .map((n) => `<li>${familyOf(n, data.talents).map((b) => icon(branchIcon(b, element))).join('')}<span>${esc(nodeText(run, n).name)}</span></li>`)
    .join('');
  return `${rows ? `<h4>${F.branches}</h4><ul class="jteam-branches">${rows}</ul>` : `<p class="muted small">${F.noTalents}</p>`}
    <h4>${F.combos}</h4>${combo ? `<ul class="jteam-combos">${combo}</ul>` : `<p class="muted small">${F.noCombos}</p>`}
    ${o.actions ? `<button type="button" class="btn small jteam-go" data-open="talents">${icon('scroll')} ${M.talentsBtn(points)}</button>` : ''}`;
}

/** Quadros da aba Meu Ninja, com os mesmos valores e editores da ficha. */
export function storyNinjaHtml(host: JornadaHost, run: JRun): string {
  const def = data.characters[run.hero]!;
  const name = memberLabel(run, run.hero, host.playerName());
  return `<header class="jstory-ninja-profile">
    ${fighterPortrait(run.hero, def.portrait, 'md')}
    <div><h3>${esc(name)}</h3><span class="chip lvl-chip">${J.ui.level(run.level)}</span></div>
  </header>
  <div class="jstory-ninja-panels">
    <section class="jstory-ninja-card" aria-labelledby="jstory-ninja-talents">
      <h4 id="jstory-ninja-talents">${F.pageTalents}</h4>${talentsPage(host, run, { actions: true })}
    </section>
    <section class="jstory-ninja-card" aria-label="${F.moveset}">
      ${techsPage(run, run.hero, heroMods(run, data), { actions: true })}
    </section>
  </div>`;
}

function bagPage(run: JRun): string {
  const relics = run.relics
    .map((id) => `<li>${relicSlot(id, 'span')}<span><b>${esc(relicName(id))}</b> <small>${relicDesc(id)}</small></span></li>`)
    .join('');
  const bag = CONSUMABLES.filter((k) => run.bag[k] > 0).map((k) => `<span class="chip"${tip(J.items[k]!.name, J.items[k]!.desc)}>${icon('kit')} ${J.items[k]!.name} ×${run.bag[k]}</span>`);
  const rec = afterWinRecovery(run, data);
  return `<h4>${F.relics}</h4>${relics ? `<ul class="jteam-relics">${relics}</ul>` : `<p class="muted small">${F.noRelics}</p>`}
    <h4>${F.bag}</h4>${bag.length ? `<div class="mods">${bag.join('')}</div>` : `<p class="muted small">${F.bagEmpty}</p>`}
    <dl class="jteam-run"><div><dt>${F.fields.difficulty}</dt><dd><span class="chip diff-${run.difficulty}">${S.difficulty[run.difficulty].name}</span></dd></div>
      <div><dt>${F.fields.recovery}</dt><dd>${run.mode === 'canon' ? J.ui.storyRules.recoveryRule : F.recovery(rec.hp, rec.chakra)}</dd></div></dl>`;
}

/** Uma aba da Ficha: o alto fixo e as páginas. */
function memberView(host: JornadaHost, run: JRun, id: string, o: MemberOpts): string {
  const hero = id === run.hero;
  const sheet = memberSheet(run, id, data);
  const now = liveBattle?.().fighters.find((f) => f.side === 'ally' && f.defId === id);
  const st = now ? { hp: now.hp, chakra: now.chakra } : memberState(run, id, data);
  const maxHp = now?.maxHp ?? sheet.maxHp;
  const maxChakra = now?.maxChakra ?? sheet.maxChakra;
  const def = data.characters[id]!;
  const el = elementOf(run, id, data);
  const els = [el, hero ? run.secondElement : null].filter((e): e is NonNullable<typeof e> => Boolean(e));
  const mods = hero ? heroMods(run, data) : teamMods(run, data);
  const of = sheet.offense;
  const r = sheet.resistance;
  const top = Math.max(of.taijutsu, of.ninjutsu, of.genjutsu, sheet.speed, r.physical, r.mental);
  const need = xpToNext(run.level, data);
  const elChips = els.length ? els.map((e) => elementChip(e, true, Boolean(def.noElement))).join('') : `<span class="chip">${F.noElement}</span>`;
  const pages: PageSpec[] = memberPages(run, id).map((p) =>
    p === 'techs'
      ? { label: F.pageTechs, html: techsPage(run, id, mods, o) }
      : p === 'talents'
        ? { label: F.pageTalents, html: talentsPage(host, run, o) }
        : { label: F.pageBag, html: bagPage(run) },
  );
  return `<section class="jteam-member" data-member="${id}">
    <header class="jteam-head">
      <span class="jteam-crest" aria-hidden="true">${clanSymbol(crestOf(run, id))}</span>
      ${fighterPortrait(id, portraitSpec(run, id), 'lg')}
      <div class="jteam-id">
        <h2 class="sheet-name">${esc(memberLabel(run, id, host.playerName()))}</h2>
        <p class="jteam-class">${esc(className(run, id))}</p>
        <p class="jteam-chips"><span class="chip lvl-chip">${J.ui.level(run.level)}</span>${elChips}${hero ? '' : `<small>${J.ai[def.ai] ?? ''}</small>`}</p>
      </div>
    </header>
    ${now ? `<p class="jsheet-live">${icon('swords')} ${F.live}</p>` : ''}
    <div class="jteam-bars">${bar('hp', st.hp, maxHp, S.stats.hp)}${maxChakra > 0 ? bar('ck', st.chakra, maxChakra, S.stats.chakra) : ''}${hero && run.mode === 'generic' ? bar('xp', run.xp, need, F.xp) : ''}</div>
    <ul class="attr-list jteam-attrs">
      ${attrRow('taijutsu', of.taijutsu, top)}${attrRow('ninjutsu', of.ninjutsu, top)}${attrRow('genjutsu', of.genjutsu, top)}
      ${attrRow('speed', sheet.speed, top)}${attrRow('physical', r.physical, top)}${attrRow('mental', r.mental, top)}
    </ul>
    ${pagesHtml(pages, { key: PAGE_KEY, store: safeStorage(), label: F.pages, turnLabel: F.pageTurn, cls: 'jteam-pages' })}
  </section>`;
}

function safeStorage() {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

/** A Ficha inteira (abas da equipe e a aba aberta). `tab` é o membro aberto. */
export function teamSheetHtml(host: JornadaHost, run: JRun, tab: string, actions: boolean): string {
  const team = sheetTeam(run);
  const tabs =
    team.length > 1
      ? `<nav class="jsheet-tabs jteam-tabs" role="tablist" aria-label="${F.title}">${team
          .map(
            (id) =>
              `<button type="button" class="jsheet-tab" role="tab" data-tab="${id}" aria-selected="${id === tab}">${fighterPortrait(id, portraitSpec(run, id), 'sm')}<span>${esc(memberLabel(run, id, host.playerName()))}<small>${id === run.hero ? F.protagonist : F.support}</small></span></button>`,
          )
          .join('')}</nav>`
      : '';
  return `<div class="jteam-sheet" data-tab-open="${tab}">${tabs}${memberView(host, run, team.includes(tab) ? tab : run.hero, { actions })}</div>`;
}

/**
 * Liga as abas de uma Ficha já na tela (a fixa da mesa ou a da janela): tocar num membro redesenha a Ficha nesse
 * membro. `slot` é o elemento que recebe o HTML.
 */
export function wireTeamTabs(slot: HTMLElement, host: JornadaHost, get: () => JRun, actions: boolean): void {
  slot.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-tab]');
    if (!b || !slot.contains(b)) return;
    slot.innerHTML = teamSheetHtml(host, get(), b.dataset.tab!, actions);
    slot.querySelector<HTMLElement>(`[data-tab="${b.dataset.tab}"]`)?.focus();
  });
}

/**
 * Abre a Ficha da equipe em janela, sobre qualquer tela (inclusive no meio da luta). `onOpen` abre a árvore ou o
 * moveset: a janela fecha antes. Sem ele, os botões não aparecem.
 */
export function openJornadaSheet(host: JornadaHost, run0: JRun, onOpen?: (kind: SheetOpen) => void, member?: string): void {
  if (document.querySelector('.sheet-wrap')) return;
  // Na luta, a run dela (com a bolsa já descontada).
  const battleRun = liveBattleRun?.();
  const run = battleRun ?? run0;
  const campaign = run.mode === 'generic' && !battleRun;
  const actions = Boolean(onOpen) && !battleRun && !campaign;
  const tab = member && sheetTeam(run).includes(member) ? member : run.hero;
  const heading = campaign
    ? `<header class="jcampaign-team-head"><h2>${F.title}</h2><button class="btn small" data-close aria-label="${S.ui.close}">${icon('close')}</button></header>`
    : `<p class="sheet-kicker"><span class="kanji" aria-hidden="true">忍</span>${F.kicker}</p>`;
  const overlay = h(`<div class="sheet-wrap jteam-window${campaign ? ' jcampaign-team' : ''}" role="dialog" aria-label="${F.title}">
    <div class="jteam-frame">
      ${heading}
      <div data-team-slot>${teamSheetHtml(host, run, tab, actions)}</div>
      ${campaign ? '' : `<button class="btn primary sheet-close" data-close>${S.ui.close}</button>`}
    </div></div>`);
  const slot = overlay.querySelector<HTMLElement>('[data-team-slot]')!;
  wireTeamTabs(slot, host, () => run, actions);
  overlay.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t === overlay || t.closest('[data-close]')) return overlay.remove();
    const go = t.closest<HTMLElement>('[data-open]');
    if (go && onOpen) {
      overlay.remove();
      onOpen(go.dataset.open as SheetOpen);
    }
  });
  openDialog(overlay);
}
