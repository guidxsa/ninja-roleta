// Mesa do estrategista (docs/visual/run-campanha.md#mesa-do-estrategista; tarefa campanha-piloto): o mapa do estágio
// da Campanha. No PC, o resumo da equipe fica à esquerda e a carta do mapa sobre a mesa; o que vem pela frente (quem
// pode aparecer, o chefe, o que cada parada dá) mora na dica de cada nó. A legenda fica na carta ou abaixo dos destinos.
// No celular, a barra da run (retratos com o anel de vida, ryō e Ficha) fica no lugar da coluna.
import { canBuy, genericStage, memberSheet, memberState, membersSeen, nextFightTeam, nodeChoices, shopOffer, type JRun, type Purchase } from '../../src/core/jornada/run';
import { reachableFrom, type MapNode } from '../../src/core/jornada/map';
import { jornadaData as data } from '../../src/data/jornada';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { fighterPortrait, icon } from '../art';
import { esc } from '../dom';
import { tip } from '../tooltip';
import type { JornadaHost } from './host';
import { memberLabel } from './battle';
import { relicName, relicSlot } from './relics';

const J = S.jornada;
const U = J.ui;
const M = J.map;

/** Ícone de cada tipo de parada (trilha da História e nós do mapa). */
export const STOP_ICONS: Record<string, string> = {
  story: 'scroll',
  fight: 'swords',
  elite: 'warning',
  boss: 'intent',
  event: 'focus',
  rest: 'rest',
  treasure: 'chest',
};

export const nodeKindName = (k: string) => (k === 'unknown' ? M.unknown : (J.stopKinds[k] ?? k));
export const nodeKindDesc = (k: string) => (k === 'unknown' ? M.unknownDesc : (J.stopKindDesc[k] ?? ''));

type Recommendation = Exclude<Purchase, { kind: 'item' }>;

/** A mesma prateleira e os mesmos preços da janela, em ordem de recomendação. */
export function shopRecommendations(run: JRun): Recommendation[] {
  const offer = shopOffer(run, data);
  const relic = offer.relics
    .map((r) => ({ kind: 'relic' as const, ...r }))
    .filter((r) => canBuy(run, r, data))
    .sort((a, b) => b.price - a.price)[0];
  const treatment = { kind: 'treatment' as const, price: offer.treatment };
  const training = { kind: 'training' as const, price: offer.training };
  const injured = membersSeen(run, data).some((id) => memberState(run, id, data).hp < memberSheet(run, id, data).maxHp);
  return [
    ...(relic ? [relic] : []),
    ...(injured && canBuy(run, treatment, data) ? [treatment] : []),
    ...(!run.talentCut && canBuy(run, training, data) ? [training] : []),
  ];
}

// ---------------------------------------------------------------------------
// Modelo (sem DOM)

export interface NodePreview {
  kind: MapNode['kind'];
  title: string;
  /** Quem pode aparecer: o grupo de inimigos do tipo de luta, sem sortear (no chefe, quem espera). */
  foes: string[];
  boss: boolean;
  /** O que a parada dá (o texto do tipo de parada). */
  reward: string;
}

/**
 * O que a dica de um nó mostra, só com o que o jogador já pode saber antes de escolher: o grupo de inimigos possíveis
 * do tipo de luta naquele trecho do estágio (o sorteio continua acontecendo ao entrar), o chefe e a recompensa do tipo.
 * O Desconhecido não revela nada.
 */
export function nodePreview(run: JRun, node: MapNode): NodePreview {
  const stage = genericStage(run, data);
  const uniq = (groups: string[][]) => [...new Set(groups.flat())];
  // Assim como no sorteio, Itachi e Kisame não aparecem no primeiro ciclo do Aventureiro.
  const rare = stage.rareElite && !(run.difficulty === 'adventurer' && run.cycle === 0) ? [stage.rareElite.enemies] : [];
  const foes =
    node.kind === 'fight'
      ? uniq(node.row < data.j.map.easyRows ? stage.easyFights : stage.fights)
      : node.kind === 'elite'
        ? uniq([...stage.elites, ...rare])
        : node.kind === 'boss'
          ? [...stage.bosses[run.bossPlan[run.stageIndex] ?? 0]!]
          : [];
  return { kind: node.kind, title: nodeKindName(node.kind), foes, boss: node.kind === 'boss', reward: nodeKindDesc(node.kind) };
}

/** Rótulo de uma rota quando há dois destinos do mesmo tipo (o mesmo número no nó e no botão). */
export function routeNumbers(destinations: readonly MapNode[]): Map<string, number> {
  const out = new Map<string, number>();
  destinations.forEach((node, i) => {
    if (destinations.some((other) => other.kind === node.kind && other.id !== node.id)) out.set(node.id, i + 1);
  });
  return out;
}

// ---------------------------------------------------------------------------
// Peças

const portraitSpec = (id: string, run: JRun) => (run.skin && id === run.hero ? `ninja:${run.skin}` : (data.characters[id]?.portrait ?? 'ninja:common'));
const CHART_ICONS: Record<string, string> = { ...STOP_ICONS, elite: 'mapWarning', treasure: 'mapChest' };
const nodeSymbol = (k: string) => (k === 'unknown' ? '<b class="jq" aria-hidden="true">?</b>' : icon(CHART_ICONS[k]!));
const routeMark = (number: number | undefined) => number ? `<small class="route-number" aria-hidden="true">${number}</small>` : '';

/** Dica do nó: o tipo, quem pode aparecer (ou quem espera) e o que dá. */
function nodeTip(run: JRun, node: MapNode, state: string): string {
  const p = nodePreview(run, node);
  const names = p.foes.map((id) => esc(J.names[id] ?? id)).join(', ');
  const foes = names ? `<span class="tip-line"><b>${p.boss ? M.tipBoss : M.tipFoes}:</b> ${names}</span>` : '';
  const where = state === 'choice' ? `<span class="tip-line">${M.tipOpen}</span>` : state === 'ahead' ? `<span class="tip-line">${M.tipAhead}</span>` : '';
  return tip(p.title, `${foes}<span class="tip-line"><b>${M.tipReward}:</b> ${p.reward}</span>${where}`);
}

/**
 * Grade da carta (tarefas campanha-mapa-trilhas e campanha-mapa-espaco): as colunas em passo fixo, `MAP_COL_STEP` vezes
 * o passo entre linhas, e o chefe `MAP_BOSS_GAP` linhas acima da penúltima. Cada nó leva um desvio pequeno e fixo (pelo
 * id), de até `MAP_JITTER_X` do passo entre colunas e `MAP_JITTER_Y` do passo entre linhas: a linha continua lida como
 * uma linha e as trilhas quase do mesmo tamanho, mas a carta não parece colada numa grade. A carta lê `--map-wu` e
 * `--map-hu` (largura e altura da grade, em passos de linha) para dar ao campo essa proporção.
 */
const MAP_COL_STEP = 1.0;
const MAP_BOSS_GAP = 1.3;
const MAP_PAD = 0.5;
const MAP_JITTER_X = 0.1;
const MAP_JITTER_Y = 0.05;

/** Desvio fixo de um nó, de -1 a 1 em cada eixo (pelo id, sem sortear). */
function nodeNudge(id: string): { x: number; y: number } {
  // FNV-1a com mistura final: ids vizinhos (n3-1, n3-2) caem longe um do outro.
  let h = 0x811c9dc5;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b);
  h ^= h >>> 13;
  return { x: ((h & 0xff) / 255) * 2 - 1, y: (((h >>> 8) & 0xff) / 255) * 2 - 1 };
}

/** Centraliza a carta no herói, quando ela rola por dentro (PC com a carta mais alta que a mesa). */
export function centerHero(root: ParentNode): void {
  // Depois do primeiro quadro: a mesa só ganha a altura final quando a tela já está montada.
  requestAnimationFrame(() => {
    const card = root.querySelector<HTMLElement>('.jtable-card');
    const hero = root.querySelector<HTMLElement>('.jmap-hero');
    if (!card || !hero || card.scrollHeight <= card.clientHeight) return;
    const top = hero.getBoundingClientRect().top - card.getBoundingClientRect().top + card.scrollTop;
    card.scrollTop = Math.max(0, top - card.clientHeight / 2);
  });
}

/** A carta do mapa sobre a mesa: de baixo para cima, chefe no topo, rota feita em pincelada e o herói na posição atual. */
function mapCard(run: JRun, destinations: MapNode[], numbers: Map<string, number>): string {
  const map = run.map!;
  const choices = new Set(destinations.map((node) => node.id));
  const done = new Set(run.path);
  const ahead = reachableFrom(map, [...choices]);
  const hu = MAP_PAD * 2 + MAP_BOSS_GAP + (map.rows - 2);
  const wu = map.cols * MAP_COL_STEP;
  // O mapa centrado pelas colunas que ele usa: um mapa que não chega a uma borda não fica de lado na carta.
  const used = map.nodes.filter((n) => n.kind !== 'boss').map((n) => n.col);
  const shift = (map.cols - 1) / 2 - (Math.min(...used) + Math.max(...used)) / 2;
  const pos = (n: MapNode) => {
    if (n.kind === 'boss') return { x: 50, y: (MAP_PAD / hu) * 100 };
    const j = nodeNudge(n.id);
    const y = MAP_PAD + MAP_BOSS_GAP + (map.rows - 2 - n.row) + j.y * MAP_JITTER_Y;
    return { x: ((n.col + shift + 0.5 + j.x * MAP_JITTER_X) / map.cols) * 100, y: (y / hu) * 100 };
  };
  const fmt = (v: number) => v.toFixed(2);
  const byId = new Map(map.nodes.map((n) => [n.id, n]));
  const last = run.path.at(-1) ?? null;
  const walked = new Set(run.path.slice(1).map((id, i) => `${run.path[i]}>${id}`));
  const paths = map.nodes
    .flatMap((n) =>
      n.next.map((id) => {
        const a = pos(n);
        const b = pos(byId.get(id)!);
        const midY = (a.y + b.y) / 2;
        const cls = walked.has(`${n.id}>${id}`) ? 'walked' : n.id === last && choices.has(id) ? 'open' : ahead.has(n.id) && ahead.has(id) ? 'ahead' : 'dead';
        return `<path class="${cls}" d="M${fmt(a.x)} ${fmt(a.y)}C${fmt(a.x)} ${fmt(midY)} ${fmt(b.x)} ${fmt(midY)} ${fmt(b.x)} ${fmt(b.y)}"/>`;
      }),
    )
    .join('');
  const stage = genericStage(run, data);
  const boss = stage.bosses[run.bossPlan[run.stageIndex] ?? 0]!;
  const bossName = esc(boss.map((id) => J.names[id] ?? id).join(' e '));
  const nodes = map.nodes
    .map((n) => {
      const st = done.has(n.id) ? 'done' : choices.has(n.id) ? 'choice' : ahead.has(n.id) ? 'ahead' : 'dead';
      const inner = n.kind === 'boss'
        ? `<span class="jmap-boss-face">${fighterPortrait(boss[0]!, data.enemies[boss[0]!]!.portrait, 'sm')}</span><span class="jmap-boss-name" aria-hidden="true">${bossName}</span>${st === 'done' ? icon('check', 'jmap-boss-check') : ''}`
        : st === 'done'
          ? icon('check')
          : nodeSymbol(n.kind);
      const p = pos(n);
      const label = n.kind === 'boss' ? `${nodeKindName(n.kind)}: ${bossName}` : esc(nodeKindName(n.kind));
      const number = numbers.get(n.id);
      return `<button class="jnode-map k-${n.kind} ${st}" style="left:${fmt(p.x)}%;top:${fmt(p.y)}%" data-node="${n.id}" data-kind="${n.kind}" aria-label="${number ? M.routeLabel(label, number) : label}" ${st === 'choice' ? '' : 'aria-disabled="true"'}${st === 'done' ? '' : nodeTip(run, n, st)}>${inner}${routeMark(number)}</button>`;
    })
    .join('');
  const here = last ? pos(byId.get(last)!) : { x: 50, y: 100 };
  return `<div class="jtrail-map jtable-card"><div class="jmap" style="--rows:${map.rows};--map-wu:${fmt(wu)};--map-hu:${fmt(hu)}">
    <div class="jmap-pins" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    ${icon('compass', 'jmap-compass')}
    <span class="jmap-stamp" aria-hidden="true">${esc(J.stages[stage.id] ?? '')}</span>
    <div class="jmap-field">
      <svg class="jmap-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>${nodes}
      <span class="jmap-hero${last ? ' is-on-route' : ''}" style="left:${fmt(here.x)}%;top:${fmt(here.y)}%" aria-hidden="true">${fighterPortrait(run.hero, portraitSpec(run.hero, run), 'sm')}</span>
    </div>
  </div></div>`;
}

/** Faixa de baixo: os destinos abertos (o mesmo número no nó e no botão). */
function destStrip(run: JRun, destinations: MapNode[], numbers: Map<string, number>): string {
  const buttons = destinations
    .map((node) => {
      const label = nodeKindName(node.kind);
      const number = numbers.get(node.id);
      return `<button type="button" class="btn primary map-destination" data-node="${node.id}" aria-label="${number ? M.routeLabel(label, number) : label}"${nodeTip(run, node, 'choice')}><span class="map-destination-label">${nodeSymbol(node.kind)} <span>${label}</span>${routeMark(number)}</span></button>`;
    })
    .join('');
  return `<div class="jtable-dest"><nav class="map-destinations" aria-label="${M.choose}">${buttons}</nav></div>`;
}

function mapLegend(nodes: readonly MapNode[]): string {
  const kinds = new Set(nodes.map((node) => node.kind));
  const legend = [...kinds]
    .map((kind) => `<li><button type="button" class="jlegend-chip k-${kind}" data-map-filter="${kind}" aria-pressed="false"${tip(nodeKindName(kind), nodeKindDesc(kind))}><span class="jlegend-symbol">${nodeSymbol(kind)}</span>${nodeKindName(kind)}</button></li>`)
    .join('');
  return `<aside class="jtable-legend" aria-label="${U.legend}"><h3>${U.legend}</h3><ul class="jlegend-chips" role="list">${legend}</ul></aside>`;
}

/** Barra da run do celular: retratos com o anel de vida, ryō, a loja e a Ficha (com os pontos de talento). */
export function runBar(host: JornadaHost, run: JRun, actions = true): string {
  const team = [run.hero, ...nextFightTeam(run, data).filter((id) => id !== run.hero)];
  const faces = team
    .map((id) => {
      const st = memberState(run, id, data);
      const max = memberSheet(run, id, data).maxHp;
      const hp = max ? Math.max(0, Math.min(100, Math.round((st.hp / max) * 100))) : 0;
      const name = memberLabel(run, id, host.playerName());
      const label = esc(`${M.openMemberSheet(name)} · ${S.stats.hp} ${st.hp}/${max}`);
      return `<button type="button" class="jrunbar-face" data-open="sheet" data-member="${esc(id)}" aria-haspopup="dialog" aria-label="${label}" style="--hp:${hp}%">${fighterPortrait(id, portraitSpec(id, run), 'sm')}</button>`;
    })
    .join('');
  return `<section class="jrunbar" aria-label="${M.runBar}">
    <div class="jrunbar-team">${faces}</div>
    <span class="chip jrunbar-ryo">${icon('coin')} ${U.ryo(run.ryo)}</span>
    ${actions ? `<button type="button" class="btn small jrunbar-shop" data-open="shop" aria-label="${U.shopBtn}"${tip(U.shopBtn, U.shopTip)}>${icon('tag')}</button>` : ''}
    <button type="button" class="btn small jrunbar-sheet" data-open="sheet">${icon('book')} ${M.sheetBtn(run.talentPoints)}</button>
  </section>${actions ? buildButtons(run) : ''}`;
}

/**
 * Ações do líder, abaixo do retrato no desktop e da barra da run no celular.
 */
export const ACTIONS = ['talents', 'moveset'] as const;
export function buildButtons(run: JRun): string {
  const n = run.talentPoints;
  const label: Record<(typeof ACTIONS)[number], string> = { talents: M.treeBtn, moveset: U.movesetBtn };
  const ico: Record<(typeof ACTIONS)[number], string> = { talents: 'scroll', moveset: 'swords' };
  return `<nav class="jtable-build" aria-label="${M.actions}">${ACTIONS.map((k) => {
    const badge = k === 'talents' && n ? ` <span class="badge" aria-hidden="true">${n}</span>` : '';
    const aria = k === 'talents' && n ? ` aria-label="${M.talentsBtn(n)}"` : '';
    const hint = k === 'talents' && n ? tip(M.treeBtn, M.talentsBtn(n)) : '';
    return `<button type="button" class="btn small" data-open="${k}"${aria}${hint}>${icon(ico[k])} <span>${label[k]}</span>${badge}</button>`;
  }).join('')}</nav>`;
}

/**
 * Coluna da equipe no PC. Sem `actions` (fora do mapa e do descanso), só a consulta: sem árvore, moveset nem loja.
 * `notes`: uma linha por integrante (o que recuperou na luta).
 */
export function campaignSidebar(host: JornadaHost, run: JRun, actions = true, notes: Readonly<Record<string, string>> = {}): string {
  const team = [run.hero, ...nextFightTeam(run, data).filter((id) => id !== run.hero)];
  const meter = (kind: 'hp' | 'ck', label: string, current: number, max: number) =>
    `<span class="jtable-meter ${kind}"><span>${label}</span><b>${current}/${max}</b><meter min="0" max="${max}" value="${current}" aria-label="${label}">${current}/${max}</meter></span>`;
  const cards = team.map((id) => {
    const st = memberState(run, id, data);
    const stats = memberSheet(run, id, data);
    const leader = id === run.hero;
    const name = memberLabel(run, id, host.playerName());
    return `<section class="jtable-member${leader ? ' is-lead' : ''}">
      <button type="button" class="jtable-member-trigger" data-open="sheet" data-member="${esc(id)}" aria-haspopup="dialog" aria-label="${esc(M.openMemberSheet(name))}">
        ${fighterPortrait(id, portraitSpec(id, run), 'md')}
        <span class="jtable-member-info"><span class="jtable-member-id"><b>${esc(name)}</b><small>${leader ? `${J.sheet.protagonist} · ${U.level(run.level)}` : J.sheet.support}</small></span>
        ${meter('hp', S.stats.hp, st.hp, stats.maxHp)}${stats.maxChakra > 0 ? meter('ck', S.stats.chakra, st.chakra, stats.maxChakra) : ''}${notes[id] ? `<span class="jtable-note">${esc(notes[id])}</span>` : ''}</span>
        ${icon('chevron')}
      </button>
      ${leader && actions ? buildButtons(run) : ''}
    </section>`;
  }).join('');
  const head = `<header class="jtable-team-head"><h3>${M.teamTitle}</h3><button type="button" class="btn small" data-open="sheet">${M.fullSheet}</button></header>`;
  if (!actions) return `${head}${cards}`;
  const recommendations = shopRecommendations(run).map((p) => {
    const attrs = p.kind === 'relic' ? `data-open="shop" data-relic="${p.id}"` : `data-recommend="${p.kind}"`;
    const symbol = p.kind === 'relic' ? relicSlot(p.id, 'span') : icon(p.kind === 'treatment' ? 'medical' : 'scroll');
    const name = p.kind === 'relic' ? relicName(p.id) : p.kind === 'treatment' ? M.recommendedTreatment : M.recommendedTraining;
    const label = p.kind === 'relic' ? M.recommendedRelic : p.kind === 'treatment' ? M.injuredTeam : M.trainingBenefit;
    return `<li><button type="button" class="btn jtable-recommend" ${attrs}>${symbol}<span><b>${esc(name)}</b><small>${label}</small></span><b>${U.ryo(p.price)}</b></button></li>`;
  }).join('');
  return `${head}
    ${cards}
    <section class="jtable-shop"><button type="button" class="btn jtable-shop-open" data-open="shop">${icon('tag')} <b>${U.shopBtn}</b><span class="chip">${icon('coin')} ${U.ryo(run.ryo)}</span></button>
    ${recommendations ? `<div class="jtable-shop-recs"><h4>${M.recommendations}</h4><ul>${recommendations}</ul></div>` : ''}</section>`;
}

/**
 * A mesa inteira. A coluna da equipe aparece no PC, e a barra da run ocupa seu lugar no celular.
 */
export function tableView(host: JornadaHost, run: JRun, title: string): string {
  const destinations = nodeChoices(run).slice().sort((a, b) => a.col - b.col);
  const numbers = routeNumbers(destinations);
  return `<aside class="jtable-sheet" aria-label="${J.sheet.title}">${campaignSidebar(host, run)}</aside>
    <div class="jtable-main">
      ${title}
      <div data-runbar>${runBar(host, run)}</div>
      ${mapCard(run, destinations, numbers)}
      ${destStrip(run, destinations, numbers)}
      ${mapLegend(run.map!.nodes)}
    </div>`;
}
