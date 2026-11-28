// Arcade: o lobby entre o Portão e as roletas de origem (docs/roleta/run.md, "Dificuldade e histórico"; docs/visual.md,
// "Lobby do Arcade"). Na casca das telas de modo da Jornada: a dificuldade na coluna e, embaixo do painel, dois cards (Girar a
// origem e o ciclo de seis lutas, com o desempenho). As últimas runs e as conquistas ficam no Registro (janela).
import { type Difficulty } from '../../../src/core/difficulty';
import { roletaCategories, roletaCycle } from '../../../src/data/roleta/villains';
import { ptBR as S } from '../../../src/data/strings/ptBR';
import { arcadeLobbySummary, difficultyRecord } from '../../../src/state/arcadeLobby';
import { loadRuns, type RunRecord } from '../../../src/state/runHistory';
import { icon, ninjaPortrait, sceneFx, sceneMedia } from '../../art';
import { choose, h, show } from '../../dom';
import { modeCard } from '../../modeCard';
import { openRegistry } from '../../registry';
import { data, foePortrait, hardcoreUnlocked, syncSheetBtn } from '../common';
import { DEFAULT_DIFFICULTY, DIFFICULTIES, saveSettings, ses } from '../session';

/**
 * Lobby do Arcade, na casca das telas de modo da Jornada (`.gate.jgate.jhub`, a mesma da História e da Campanha): o painel
 * com a arte e o letreiro, os dois cards embaixo (`spin`, que gira a origem, e `cycle`, que abre o Livro Bingo do Arcade
 * no Registro) e a coluna com a dificuldade e o Voltar. Devolve `spin` ou `back`.
 */
export async function arcadeLobby(): Promise<'spin' | 'back'> {
  // Uma run anterior acabou (ou nunca houve): nada de Ficha nem de pontos do ciclo no cabeçalho.
  ses.camp = null;
  ses.campLive = false;
  syncSheetBtn();
  document.getElementById('dots')?.replaceChildren();

  const L = S.roleta.lobby;
  const hardcoreOk = hardcoreUnlocked();
  if (ses.settings.difficulty === 'hardcore' && !hardcoreOk) ses.settings.difficulty = DEFAULT_DIFFICULTY;
  const runs = loadRuns(ses.storage);
  const sum = arcadeLobbySummary(ses.profile, runs);
  const hero = sceneMedia('arcade');

  const cycleDesc = sum.runs
    ? `${L.cycleCard.desc} ${L.cycleCard.record(sum.runs, sum.wins, sum.bestCycle ?? S.ui.desk.none, L.originsValue(sum.originsWon, sum.originsPlayed))}`
    : L.cycleCard.desc;

  const root = show(
    h(`<div class="screen gate jgate jhub rlobby">
      <div class="gate-main">
        <div class="gate-banner">
          <header class="gate-head"><h1 class="logo jlogo"><span class="l1">${S.jornada.start.logoTop}</span><span class="l2">${L.logo}</span></h1></header>
          <div class="gate-hero" aria-hidden="true">${hero ?? ''}${hero ? sceneFx() : ''}</div>
          <p class="parchment gate-quote rlobby-tag">${S.jornada.modes.roleta.desc}</p>
        </div>
        <nav class="gate-modes" aria-label="${L.logo}">
          ${modeCard({ id: 'spin', art: originFan(), artVars: '--ratio:1.25', name: L.spinCard.name, desc: L.spinCard.desc, cta: L.spin })}
          ${modeCard({ id: 'cycle', art: cycleFan(), artVars: '--ratio:1.25', name: L.cycleCard.name, desc: cycleDesc, cta: L.cycleCard.cta })}
        </nav>
      </div>
      <aside class="gate-aside">
        <div class="difficulty-box parchment">
          <h3>${S.ui.difficulty}</h3>
          <div class="segmented">${DIFFICULTIES.map(
            (d) => `<button type="button" class="btn seg diff-${d}" data-diff="${d}" aria-pressed="${d === ses.settings.difficulty}" ${d === 'hardcore' && !hardcoreOk ? 'disabled' : ''}>${d === 'hardcore' && !hardcoreOk ? `${icon('lock')} ` : ''}${S.difficulty[d].name}</button>`,
          ).join('')}</div>
          <p class="muted center small" id="diff-desc">${S.difficulty[ses.settings.difficulty].desc}</p>
          <p class="center small" data-diff-stats>${diffLine(runs, ses.settings.difficulty)}</p>
          ${hardcoreOk ? '' : `<p class="muted center small">${icon('lock')} ${S.ui.hardcoreLocked}</p>`}
        </div>
        <button type="button" class="btn small jstart-back" data-choice="back">${S.jornada.start.back}</button>
      </aside>
    </div>`),
  );

  // A dificuldade vale para a próxima run e fica salva no aparelho (a mesma da Jornada: `ses.settings.difficulty`).
  root.querySelector('.difficulty-box .segmented')!.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-diff]');
    if (!btn || btn.disabled) return;
    const d = btn.dataset.diff as Difficulty;
    ses.settings.difficulty = d;
    saveSettings();
    root.querySelectorAll('[data-diff]').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    root.querySelector('#diff-desc')!.textContent = S.difficulty[d].desc;
    root.querySelector('[data-diff-stats]')!.textContent = diffLine(runs, d);
  });
  for (;;) {
    const c = await choose<'spin' | 'cycle' | 'back'>(root);
    if (c !== 'cycle') return c;
    // O ciclo abre o Livro Bingo do Arcade no Registro, por cima do lobby.
    openRegistry('bingo', { mode: 'roleta' });
  }
}

/** Arte do card Girar a origem: os retratos das origens que a roleta sorteia, em leque (como o leque de classes da Campanha). */
function originFan(): string {
  const ids = data.lineages.filter((l) => l.weight > 0).map((l) => l.id);
  return `<span class="jarc-fan jclass-fan">${ids.map((id, i) => `<span class="jarc-fan-i art-frame" style="--i:${i + 0.5}">${ninjaPortrait(id === 'common' ? null : id, 'lg')}</span>`).join('')}</span>`;
}

/** Arte do card do ciclo: um adversário de cada luta, na ordem do ciclo (dois genin, dois chunin, um jounin e o chefe). */
function cycleFan(): string {
  const seen: Record<string, number> = {};
  const foes = roletaCycle.map((cat) => {
    const i = seen[cat] ?? 0;
    seen[cat] = i + 1;
    const list = roletaCategories[cat];
    return list[i % list.length]!;
  });
  return `<span class="jarc-fan jclass-fan rlobby-cycle-fan">${foes.map((id, i) => `<span class="jarc-fan-i art-frame" style="--i:${i + 0.5}">${foePortrait(id, 'lg')}</span>`).join('')}</span>`;
}

/** A linha do desempenho na dificuldade escolhida, embaixo do seletor. */
function diffLine(runs: readonly RunRecord[], d: Difficulty): string {
  const D = S.ui.desk;
  const rec = difficultyRecord(runs, d);
  if (!rec.runs) return D.diffEmpty;
  const pct = S.profile.winRate(Math.round((rec.wins / rec.runs) * 100));
  return [D.diffLine(rec.runs, rec.wins), pct, rec.bestCycle !== null ? D.diffBest(rec.bestCycle) : ''].filter(Boolean).join(' · ');
}
