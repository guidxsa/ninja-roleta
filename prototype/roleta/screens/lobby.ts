// Arcade: o lobby entre o Portão e as roletas de origem (docs/roleta/run.md, "Caminhos e histórico"; docs/visual.md,
// "Lobby do Arcade"). Na casca das telas de modo da Jornada: embaixo do painel, os dois caminhos (Aventureiro, que gira a
// origem, e Ninja Experiente, o mesmo ciclo com vilões mais fortes), cada um com o seu desempenho. As últimas runs e as
// conquistas ficam no Registro (janela).
import { type Difficulty } from '../../../src/core/difficulty';
import { roletaCategories, roletaCycle } from '../../../src/data/roleta/villains';
import { ptBR as S } from '../../../src/data/strings/ptBR';
import { difficultyRecord } from '../../../src/state/arcadeLobby';
import { loadJornadaRuns } from '../../../src/state/jornadaRuns';
import { expertOpen, saveProfile, syncExpertUnlock } from '../../../src/state/profile';
import { loadRuns, type RunRecord } from '../../../src/state/runHistory';
import { ninjaPortrait, sceneFx, sceneMedia } from '../../art';
import { choose, h, show } from '../../dom';
import { modeCard, modeCoverBackground } from '../../modeCard';
import { openRegistry } from '../../registry';
import { data, foePortrait, syncSheetBtn } from '../common';
import { ses } from '../session';

/**
 * Lobby do Arcade, na casca das telas de modo da Jornada (`.gate.jgate.jhub`, a mesma da História e da Campanha): o painel
 * com a arte e o letreiro, os dois cards embaixo (`spin`, o Aventureiro, e `cycle`, o Ninja Experiente) e a coluna com o
 * Voltar. Devolve o caminho escolhido (também em `ses.path`) ou `back`.
 */
export async function arcadeLobby(): Promise<Difficulty | 'back'> {
  // Uma run anterior acabou (ou nunca houve): nada de Ficha nem de pontos do ciclo no cabeçalho.
  ses.camp = null;
  ses.campLive = false;
  syncSheetBtn();
  document.getElementById('dots')?.replaceChildren();

  const L = S.roleta.lobby;
  const runs = loadRuns(ses.storage);
  // O Ninja Experiente libera com uma vitória no Aventureiro do Arcade (decisoes.md, item 53); fica no perfil.
  const synced = syncExpertUnlock(ses.profile, runs, loadJornadaRuns(ses.storage));
  if (synced !== ses.profile) {
    ses.profile = synced;
    saveProfile(ses.storage, ses.profile);
  }
  const expertLock = expertOpen(ses.profile, 'roleta') ? undefined : { title: L.cycleCard.name, reason: L.expertLocked };
  const hero = sceneMedia('arcade');

  const root = show(
    h(`<div class="screen gate jgate jhub rlobby">
      <div class="gate-main">
        <div class="gate-banner">
          <header class="gate-head"><h1 class="logo jlogo"><span class="l1">${S.jornada.start.logoTop}</span><span class="l2">${L.logo}</span></h1>
            <p class="gate-subtitle">${S.jornada.modes.roleta.desc}</p></header>
          <div class="gate-hero" aria-hidden="true">${hero ?? ''}${hero ? sceneFx() : ''}</div>
        </div>
        <nav class="gate-modes" aria-label="${L.logo}">
          ${modeCard({ id: 'spin', form: 'arcade', art: modeCoverBackground('arcade'), name: L.spinCard.name,
            desc: L.spinCard.desc, cta: L.play, cover: { portraits: originFan(), note: pathLine(runs, 'adventurer'), history: pathHistory('spin') } })}
          ${modeCard({ id: 'cycle', form: 'arcade', art: modeCoverBackground('arcade', true), name: L.cycleCard.name,
            desc: L.cycleCard.desc, cta: L.play, cover: { portraits: cycleFan(), note: pathLine(runs, 'expert'), history: pathHistory('cycle') }, locked: expertLock })}
        </nav>
      </div>
      <aside class="gate-aside">
        <button type="button" class="btn small jstart-back" data-choice="back">${S.jornada.start.back}</button>
      </aside>
    </div>`),
  );

  // O desempenho de cada card abre o Histórico do Arcade filtrado pelo caminho dele (tarefa telas-modo).
  root.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-history]');
    if (btn) openRegistry('history', { mode: 'roleta', filter: 'general', path: btn.dataset.history as Difficulty });
  });

  const c = await choose<'spin' | 'cycle' | 'back'>(root);
  if (c === 'back') return c;
  // Os ids `spin` e `cycle` são contrato do visual e do UI Lab; o caminho de cada um vem dos dados.
  ses.path = data.balance.difficulty.cards.arcade[c];
  return ses.path;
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

/** Atalho do desempenho do card: o caminho do card (dos dados) e o nome para o leitor de tela. */
function pathHistory(card: 'spin' | 'cycle'): { id: Difficulty; label: string } {
  const path = data.balance.difficulty.cards.arcade[card];
  return { id: path, label: S.roleta.lobby.pathHistory(S.difficulty[path].name) };
}

/** O desempenho no caminho, no texto do card (vazio antes da primeira run nele). */
function pathLine(runs: readonly RunRecord[], d: Difficulty): string {
  const rec = difficultyRecord(runs, d);
  if (!rec.runs) return '';
  return S.roleta.lobby.pathRecord(rec.runs, rec.wins, rec.bestCycle);
}
