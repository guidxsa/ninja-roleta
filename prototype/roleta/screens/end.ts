// Roleta: fim da run e Compartilhar.
import { canContinueRoleta, villainFor } from '../../../src/core/roleta/run';
import { buildShareText, replayUrl } from '../../../src/core/share';
import { type Origin } from '../../../src/core/types';
import { roletaData as rdata } from '../../../src/data/roleta/index';
import { roletaVillainsById as villainsById } from '../../../src/data/roleta/villains';
import { ptBR as S } from '../../../src/data/strings/ptBR';
import { icon, dangerArt } from '../../art';
import { victory, defeat } from '../../audio';
import { show, h, esc, choose, openDialog } from '../../dom';
import { tip } from '../../tooltip';
import { progressDots, getRun, foePortrait, VERSION, toast, originLabel, stepKey, villainName, avatar, pilotMeter, sheetAttributes, passiveTraitEntries, techniqueRows, roletaRelicBar, openSheet } from '../common';
import { villainCard } from './battle';
import { ses, type Campaign } from '../session';

// ---------------------------------------------------------------------------
// Fim de run: relatório de missão

type FrameState = 'win' | 'lost' | 'left' | 'todo';

/** Estado de cada luta do ciclo em que a run parou: vencida, a que parou a run (derrota ou abandono) e as que faltaram. */
function frameStates(won: boolean, abandoned: boolean): FrameState[] {
  const run = getRun();
  const done = won ? rdata.cycle.length : run.step;
  return rdata.cycle.map((_, i) => (i < done ? 'win' : i === done ? (abandoned ? 'left' : 'lost') : 'todo'));
}

/** O vilão da etapa: os vencidos ficam em `run.used`; o da etapa em que a run parou, em `run.villainId`. */
function frameVillain(i: number, state: FrameState): string | null {
  const run = getRun();
  if (state === 'win') return run.used[i] ?? null;
  if (state === 'todo') return null;
  return run.villainId;
}

/** Um quadro: retrato do vilão (ou o símbolo de perigo da categoria), a categoria e o que a etapa deu. */
function frameHtml(i: number, state: FrameState): string {
  const RR = S.roleta.run;
  const R = RR.report;
  const run = getRun();
  const cat = rdata.cycle[i]!;
  const id = frameVillain(i, state);
  const entry = ses.camp?.log[stepKey(run.cycle, i)];
  // A ficha usa a categoria do quadro aberto (step: i), não a da etapa em que a run parou (correções da v0.98.0).
  const art = id ? foePortrait(id, 'lg') : (dangerArt(cat) ?? icon(cat === 'boss' ? 'intent' : 'swords'));
  const line = state === 'win' ? (entry?.items.at(-1) ?? esc(RR.noRewards)) : esc(R.states[state]!);
  const label = R.frameLabel(i + 1, RR.categories[cat]!, id ? villainName(id) : null, R.states[state]!);
  return `<li class="rframe-cell">
    <button type="button" class="rframe ${state}${id ? '' : ' no-foe'}" data-frame="${i}" aria-label="${esc(label)}">
      <span class="rframe-art${id ? '' : ' rframe-danger'}" aria-hidden="true">${art}</span>
      <span class="rframe-txt"><b>${RR.categories[cat]}</b><small>${line}</small></span>
    </button></li>`;
}

/** O ninja como terminou a run, dentro do relatório (no celular, recolhido: a Ficha abre o resto). */
function reportNinja(): string {
  const c = ses.camp!;
  const p = c.player;
  const name = esc(ses.profile.playerName || originLabel(p.origin));
  // Sem nome registrado, o nome já é a origem: a linha de baixo não a repete.
  const sub = ses.profile.playerName ? `${originLabel(p.origin)} · ${S.ui.levelLabel(p.level)}` : S.ui.levelLabel(p.level);
  const traits = passiveTraitEntries(p);
  return `<section class="rreport-ninja" aria-label="${S.roleta.run.report.ninja}">
    <h3 class="rreport-sub">${S.roleta.run.report.ninja}</h3>
    <div class="rreport-id">${avatar(p, 'lg')}
      <div><b class="sheet-name">${name}</b><span>${sub}</span></div>
      <button class="btn rreport-sheet" data-sheet>${icon('dossier')} ${S.ui.openSheet}</button>
    </div>
    <div class="rreport-body">
      <div class="rreport-meters">${pilotMeter('hp', p.hp, p.maxHp)}${pilotMeter('ck', p.chakra, p.maxChakra)}</div>
      <div class="rreport-attrs">${sheetAttributes(p, true)}</div>
      <div class="rreport-kit">
        ${traits.length ? `<ul class="rpilot-lines">${traits.map((t) => `<li>${t.ico}<span><b>${esc(t.name)}</b></span></li>`).join('')}</ul>` : ''}
        <ul class="techs">${techniqueRows(p, true)}</ul>
        ${(p.relics ?? []).length ? roletaRelicBar(p) : ''}
      </div>
    </div>
  </section>`;
}

/** A janela da etapa: a ficha do vilão, o evento pré-luta, o confronto e o que a etapa deu. */
function openFrame(i: number, state: FrameState) {
  const RR = S.roleta.run;
  const R = RR.report;
  const run = getRun();
  const cat = rdata.cycle[i]!;
  const id = frameVillain(i, state);
  const entry = ses.camp?.log[stepKey(run.cycle, i)];
  const foe = id ? villainCard(id, villainFor({ ...run, step: i, villainId: id }, villainsById, rdata)) : `<div class="rframe-dialog-danger">${dangerArt(cat) ?? ''}</div>`;
  const items = state === 'win' ? (entry?.items.length ? entry.items.map((t) => `<li>${t}</li>`).join('') : `<li class="muted">${esc(RR.noRewards)}</li>`) : '';
  const body = state === 'todo'
    ? `<p class="muted">${esc(R.notReached)}</p>`
    : `<h4>${RR.eventPending}</h4><p>${entry?.event ? `${esc(entry.event)}${entry.eventResult ? `: ${entry.eventResult}` : ''}` : `<span class="muted">${esc(R.noEvent)}</span>`}</p>
       <h4>${R.fight}</h4><p class="rframe-result ${state}">${esc(R.states[state]!)}</p>
       ${items ? `<h4>${R.reward}</h4><ul class="rpilot-lines rframe-items">${items}</ul>` : ''}`;
  const overlay = h(`<div class="overlay rframe-overlay" aria-label="${esc(R.stepTitle(i + 1, RR.categories[cat]!))}">
    <div class="rframe-dialog ${state}">
      <h3>${R.stepTitle(i + 1, RR.categories[cat]!)}</h3>
      ${foe}
      <div class="rframe-log">${body}</div>
      <button class="btn primary" data-close>${S.ui.close}</button>
    </div></div>`);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay || (e.target as HTMLElement).closest('[data-close]')) overlay.remove();
  });
  openDialog(overlay);
}

/**
 * Fim da run como relatório de missão (docs/visual/run-arcade.md#fim-da-run). Vitória (o chefe do 1º ciclo caiu): no
 * Ninja Experiente, "Seguir para o ciclo 2" é a ação principal. Cair a partir do ciclo 2 não é uma derrota comum: a run
 * já foi vencida.
 */
export async function endScreen(won: boolean, stoppedAt: string | null, record = false, abandoned = false): Promise<'continue' | 'new'> {
  const c = ses.camp!;
  const RR = S.roleta.run;
  const R = RR.report;
  const infinite = c.run.cycle > 0;
  const good = won || infinite;
  progressDots(won ? rdata.cycle.length : c.run.step);
  (good ? victory : defeat)();
  const title = abandoned ? R.left : won ? R.won : infinite ? RR.infiniteOver : R.lost;
  const pct = Math.round(rdata.r.infinite.perCycle * (c.run.cycle + 1) * 100);
  // O modo infinito existe só no caminho de `r.infinite.difficulty`: nos outros, a vitória encerra a run.
  const canGo = won && canContinueRoleta(getRun(), rdata);
  const cont = canGo
    ? `<button class="btn primary big" data-choice="continue"${tip(RR.nextCycle(c.run.cycle + 2), RR.nextCycleTip(pct))}>${icon('cycle')} ${RR.nextCycle(c.run.cycle + 2)}</button>`
    : '';
  if (!canGo) ses.campLive = false;
  // Vitória 勝; queda no infinito e run abandonada 報 (o relatório do que se alcançou); derrota em luta 敗.
  const stamp = won ? '勝' : infinite || abandoned ? '報' : '敗';
  const tone = won ? 'win' : abandoned ? 'left' : infinite ? 'report' : 'lose';
  const states = frameStates(won, abandoned);
  const facts = [RR.reached(c.run.cycle + 1, c.run.wins), S.difficulty[c.difficulty].name].map(esc).join(' · ');
  const root = show(
    h(`<div class="screen arcade-stage arcade-pilot rreport ${good ? 'win' : 'lose'} is-${tone}">
      <article class="rreport-doc">
        <header class="rreport-head">
          <span class="rpilot-stamp kanji rreport-stamp" aria-hidden="true">${stamp}</span>
          <div class="rreport-title">
            <small>${R.kicker}</small>
            <h2>${title}</h2>
            <p>${facts}${record ? ` <span class="chip jrecord">${icon('medal')} ${RR.record}</span>` : ''}</p>
            ${stoppedAt ? `<p class="rreport-by">${S.ui.defeatBy(stoppedAt)}</p>` : ''}
            ${c.player.revivesUsed > 0 ? `<p class="muted">${S.ui.revivesUsed(c.player.revivesUsed)}</p>` : ''}
          </div>
        </header>
        <ol class="rreport-frames" aria-label="${R.frames}">${states.map((st, i) => frameHtml(i, st)).join('')}</ol>
        ${reportNinja()}
        ${won && !canGo ? `<p class="rreport-note muted">${icon('lock')} ${RR.infiniteExpertOnly}</p>` : ''}
        ${canGo ? `<p class="rreport-note rend-decision">${RR.continueAsk}</p>` : ''}
      </article>
      <div class="sticky-cta actions-row rreport-actions">
        <button class="btn big" data-share>${icon('share')} ${S.share.button}</button>
        ${cont}
        <button class="btn ${canGo ? '' : 'primary '}big" data-choice="new">${icon('dice')} ${S.ui.newRun}</button>
      </div>
    </div>`),
  );
  root.querySelector('[data-share]')!.addEventListener('click', () => void shareRun(c, good, stoppedAt));
  root.querySelector('.rreport-frames')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-frame]');
    if (!b) return;
    const i = Number(b.dataset.frame);
    openFrame(i, states[i]!);
  });
  root.querySelector('[data-sheet]')?.addEventListener('click', () => openSheet());
  const choice = await choose<'continue' | 'new'>(root);
  if (choice === 'new') ses.campLive = false;
  return choice;
}

/** Compartilha o resumo da run (menu do celular) ou copia para colar no grupo. */
export async function shareRun(c: Campaign, won: boolean, stoppedAt: string | null) {
  const text = buildShareText(
    {
      version: VERSION,
      difficulty: S.difficulty[c.difficulty].name,
      origin: originText(c.origin),
      level: c.player.level,
      trail: c.trail,
      won,
      fallenTo: stoppedAt,
      cycle: c.run.cycle + 1,
      revivesUsed: c.player.revivesUsed,
      seed: c.seed,
      replayUrl: replayUrl(window.location, c.seed),
    },
    S.share,
  );
  if (navigator.share) {
    try {
      await navigator.share({ text });
      return;
    } catch (e) {
      // Cancelado pelo jogador: não faz nada. Outro erro: cai para copiar.
      if ((e as Error).name === 'AbortError') return;
    }
  }
  toast((await copyText(text)) ? S.share.copied : S.share.failed);
}

/** Origem por extenso: linhagem, afinidade e jinchuuriki. */
export function originText(o: Origin): string {
  const kg = o.kekkeiGenkai ? ` · ${S.kekkeiGenkai[o.kekkeiGenkai]?.name}` : '';
  return `${originLabel(o)}${o.elements.length ? ` (${o.elements.map((e) => S.elements[e]).join(', ')})` : ''}${kg}${o.jinchuuriki ? ` · ${S.origin.jinchuuriki}` : ''}`;
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
