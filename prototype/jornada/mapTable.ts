// Mesa do estrategista (docs/visual/run-campanha.md#mesa-do-estrategista; tarefa campanha-piloto): o mapa do estágio
// da Campanha. No PC, a Ficha da equipe fixa à esquerda e a carta do mapa sobre a mesa; o que vem pela frente (quem
// pode aparecer, o chefe, o que cada parada dá) mora na dica de cada nó. A legenda fica na carta ou abaixo dos destinos.
// No celular, a barra da run (retratos com o anel de vida, ryō e Ficha) fica no lugar da coluna.
import { genericStage, memberSheet, memberState, nextFightTeam, nodeChoices, type JRun } from '../../src/core/jornada/run';
import { reachableFrom, type MapNode } from '../../src/core/jornada/map';
import { jornadaData as data } from '../../src/data/jornada';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { fighterPortrait, icon } from '../art';
import { esc } from '../dom';
import { tip } from '../tooltip';
import type { JornadaHost } from './host';
import { memberLabel } from './battle';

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
  const foes =
    node.kind === 'fight'
      ? uniq(node.row < data.j.map.easyRows ? stage.easyFights : stage.fights)
      : node.kind === 'elite'
        ? uniq(stage.elites)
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
const nodeSymbol = (k: string) => (k === 'unknown' ? '<b class="jq" aria-hidden="true">?</b>' : icon(STOP_ICONS[k]!));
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
 * Grade da carta (tarefa campanha-mapa-trilhas): cada linha numa altura só e as colunas em passo fixo, sem desvio. O
 * passo entre colunas é `MAP_COL_STEP` vezes o passo entre linhas, para a diagonal e a vertical terem quase o mesmo
 * tamanho; o chefe fica `MAP_BOSS_GAP` linhas acima da penúltima. A carta lê `--map-wu` e `--map-hu` (largura e altura
 * da grade, em passos de linha) para dar ao campo essa proporção.
 */
const MAP_COL_STEP = 1.2;
const MAP_BOSS_GAP = 1.3;
const MAP_PAD = 0.5;

/** A carta do mapa sobre a mesa: de baixo para cima, chefe no topo, rota feita em pincelada e o herói na posição atual. */
function mapCard(run: JRun, destinations: MapNode[], numbers: Map<string, number>): string {
  const map = run.map!;
  const choices = new Set(destinations.map((node) => node.id));
  const done = new Set(run.path);
  const ahead = reachableFrom(map, [...choices]);
  const hu = MAP_PAD * 2 + MAP_BOSS_GAP + (map.rows - 2);
  const wu = map.cols * MAP_COL_STEP;
  const pos = (n: MapNode) => {
    const y = n.kind === 'boss' ? MAP_PAD : MAP_PAD + MAP_BOSS_GAP + (map.rows - 2 - n.row);
    return { x: n.kind === 'boss' ? 50 : ((n.col + 0.5) / map.cols) * 100, y: (y / hu) * 100 };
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
      return `<button class="jnode-map k-${n.kind} ${st}" style="left:${fmt(p.x)}%;top:${fmt(p.y)}%" data-node="${n.id}" aria-label="${label}${number ? ', rota ' + number : ''}" ${st === 'choice' ? '' : 'aria-disabled="true"'}${st === 'done' ? '' : nodeTip(run, n, st)}>${inner}${routeMark(number)}</button>`;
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
    .map((node, index) => {
      const label = nodeKindName(node.kind);
      const number = numbers.get(node.id);
      return `<button type="button" class="btn primary map-destination" data-node="${node.id}" aria-label="${label}, rota ${index + 1}"${nodeTip(run, node, 'choice')}>${nodeSymbol(node.kind)} <span>${label}</span>${routeMark(number)}</button>`;
    })
    .join('');
  return `<div class="jtable-dest"><nav class="map-destinations" aria-label="${M.choose}">${buttons}</nav></div>`;
}

function mapLegend(nodes: readonly MapNode[]): string {
  const kinds = new Set(nodes.map((node) => node.kind));
  const legend = [...kinds]
    .map((kind) => `<li class="jlegend-chip k-${kind}" tabindex="0"${tip(nodeKindName(kind), nodeKindDesc(kind))}><span class="jlegend-symbol">${nodeSymbol(kind)}</span>${nodeKindName(kind)}</li>`)
    .join('');
  return `<aside class="jtable-legend" aria-label="${U.legend}"><h3>${U.legend}</h3><ul class="jlegend-chips" role="list">${legend}</ul></aside>`;
}

/** Barra da run do celular: retratos com o anel de vida, ryō, a loja e a Ficha (com os pontos de talento). */
export function runBar(host: JornadaHost, run: JRun): string {
  const team = [run.hero, ...nextFightTeam(run, data).filter((id) => id !== run.hero)];
  const faces = team
    .map((id) => {
      const st = memberState(run, id, data);
      const max = memberSheet(run, id, data).maxHp;
      const hp = max ? Math.max(0, Math.min(100, Math.round((st.hp / max) * 100))) : 0;
      const name = esc(memberLabel(run, id, host.playerName()));
      return `<span class="jrunbar-face" style="--hp:${hp}%" role="img" aria-label="${name}: ${S.stats.hp} ${st.hp}/${max}">${fighterPortrait(id, portraitSpec(id, run), 'sm')}</span>`;
    })
    .join('');
  return `<section class="jrunbar" aria-label="${M.runBar}">
    <div class="jrunbar-team">${faces}</div>
    <span class="chip jrunbar-ryo">${icon('coin')} ${U.ryo(run.ryo)}</span>
    <button type="button" class="btn small jrunbar-shop" data-open="shop" aria-label="${U.shopBtn}"${tip(U.shopBtn, U.shopTip)}>${icon('tag')}</button>
    <button type="button" class="btn small jrunbar-sheet" data-open="sheet">${icon('book')} ${M.sheetBtn(run.talentPoints)}</button>
  </section>`;
}

/**
 * Barra de ações da coluna fixa (PC): sempre a árvore (com os pontos de talento), o moveset e a loja, nessa ordem e do
 * mesmo tamanho. A Ficha já está inteira na coluna: não há botão Ficha aqui.
 */
export const ACTIONS = ['talents', 'moveset', 'shop'] as const;
export function buildButtons(run: JRun): string {
  const n = run.talentPoints;
  const label: Record<(typeof ACTIONS)[number], string> = { talents: M.treeBtn, moveset: U.movesetBtn, shop: U.shopBtn };
  const ico: Record<(typeof ACTIONS)[number], string> = { talents: 'scroll', moveset: 'swords', shop: 'tag' };
  return `<nav class="jtable-build" aria-label="${M.actions}">${ACTIONS.map((k) => {
    const badge = k === 'talents' && n ? ` <span class="badge" aria-hidden="true">${n}</span>` : '';
    const aria = k === 'talents' && n ? ` aria-label="${M.talentsBtn(n)}"` : '';
    const hint = k === 'shop' ? tip(U.shopBtn, U.shopTip) : k === 'talents' && n ? tip(M.treeBtn, M.talentsBtn(n)) : '';
    return `<button type="button" class="btn small" data-open="${k}"${aria}${hint}>${icon(ico[k])} <span>${label[k]}</span>${badge}</button>`;
  }).join('')}</nav>`;
}

/**
 * A mesa inteira. `title` é o título do estágio (com Abandonar); `sheet`, a Ficha fixa da coluna (PC, sem os botões das páginas); a barra da run
 * aparece no celular. O CSS escolhe uma ou outra pela faixa de tela.
 */
export function tableView(host: JornadaHost, run: JRun, title: string, sheet: string): string {
  const destinations = nodeChoices(run).slice().sort((a, b) => a.col - b.col);
  const numbers = routeNumbers(destinations);
  return `<aside class="jtable-sheet" aria-label="${J.sheet.title}">${buildButtons(run)}<div data-team-slot>${sheet}</div></aside>
    <div class="jtable-main">
      ${title}
      <div data-runbar>${runBar(host, run)}</div>
      ${mapCard(run, destinations, numbers)}
      ${destStrip(run, destinations, numbers)}
      ${mapLegend(run.map!.nodes)}
    </div>`;
}
