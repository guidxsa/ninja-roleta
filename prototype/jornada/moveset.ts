// Editor de moveset da Jornada: janela na Campanha e tela cheia na História. As regras são as de
// setMoveset/heroMovable/heroActives.
import { heroActives, heroMods, heroMovable, MOVESET_SIZE, setMoveset, type JRun } from '../../src/core/jornada/run';
import type { JTechnique } from '../../src/core/jornada/types';
import { jornadaData as data } from '../../src/data/jornada';
import { ptBR as S } from '../../src/data/strings/ptBR';
import { clanSymbol, fighterPortrait, icon } from '../art';
import { h, openDialog } from '../dom';
import { techName, techTip } from './battle';
import { techBits, techCard, techColor, techIcon } from './cards';
import { themeOf, themeStyle } from './theme';

const J = S.jornada;
const U = J.ui;

/** De onde a técnica veio: kit da ficha, elemento ou talentos/eventos. */
function groupOf(run: JRun, id: string): 'kit' | 'element' | 'talents' {
  if (run.learned.includes(id)) return 'talents';
  const def = data.characters[run.hero]!;
  if (def.techniques.includes(id) || def.spareTechniques?.includes(id)) return 'kit';
  return 'element';
}

export function movesetScreen(run: JRun): Promise<JRun> {
  const campaign = run.mode === 'generic';
  const known = heroMovable(run, data);
  const actives = heroActives(run, data).map((id) => data.techniques[id]!).filter(Boolean);
  const mods = heroMods(run, data);
  const theme = themeOf(run.hero);
  const el = run.elements[run.hero];
  const subtitle = (U.movesetThemes[run.hero] ?? U.movesetThemes.commonNinja!)(el ? S.elements[el] : '');
  const picked: string[] = run.moveset.filter((id) => known.includes(id));
  let fullFlash = false;

  const surface = campaign ? 'sheet-wrap jcampaign-moves' : 'jtree-screen';
  const root = h(`<div class="${surface} jmoves-screen ${theme.cls}" role="dialog" aria-label="${U.movesetName}"${themeStyle(run)}><div class="jt-body"></div></div>`);
  const body = root.querySelector<HTMLElement>('.jt-body')!;
  const hero = fighterPortrait(run.hero, run.skin ? `ninja:${run.skin}` : (data.characters[run.hero]?.portrait ?? 'ninja:common'), 'sm');

  const slot = (i: number) => {
    const id = picked[i];
    const t = id ? data.techniques[id] : undefined;
    if (!t) return `<div class="jm-slot empty"><span class="jm-seal"><span>${i + 1}</span></span><b>${U.movesetEmpty}</b></div>`;
    return `<button type="button" class="jm-slot" data-move="${t.id}" style="--c:${techColor(t)}"${techTip(t, undefined, mods)}>
      <span class="jm-seal"><span>${techIcon(t)}</span></span><b>${techName(t.id)}</b><small>${techBits(t, mods)}</small></button>`;
  };
  const card = (t: JTechnique) => {
    const at = picked.indexOf(t.id);
    return techCard(t, mods, { tag: 'button', ...(at >= 0 ? { slot: at } : {}), attrs: `data-move="${t.id}" aria-pressed="${at >= 0}"` });
  };

  const render = () => {
    const groups = (['kit', 'element', 'talents'] as const)
      .map((g) => ({ g, list: known.filter((id) => groupOf(run, id) === g).map((id) => data.techniques[id]!) }))
      .filter((x) => x.list.length);
    const scroll = (body.querySelector('.jm-scroll') ?? root).scrollTop;
    const content = `<h3 class="jm-title">${U.movesetSlots}</h3>
      <div class="jm-slots${fullFlash ? ' full' : ''}">${Array.from({ length: MOVESET_SIZE }, (_, i) => slot(i)).join('')}</div>
      ${fullFlash ? `<p class="jm-warn" role="status">${U.movesetFull}</p>` : ''}
      ${actives.length ? `<h3 class="jm-title">${U.actives}</h3><div class="jm-actives">${actives.map((t) => `<span class="jm-active" style="--c:${techColor(t)}"${techTip(t, undefined, mods)}><span class="jm-seal"><span>${techIcon(t)}</span></span><b>${techName(t.id)}</b><small>${techBits(t, mods)}</small></span>`).join('')}</div>` : ''}
      <h3 class="jm-title">${U.movesetKnown}</h3>
      ${groups.map(({ g, list }) => `<section class="jm-group"><h4>${U.movesetGroups[g]}</h4><div class="jm-list">${list.map(card).join('')}</div></section>`).join('')}`;
    body.innerHTML = `${campaign ? '' : `<span class="jt-crest" aria-hidden="true">${clanSymbol(theme.crest)}</span>`}
      <header class="jt-head">${hero}<div class="jt-title"><h2>${U.movesetName}</h2><small>${subtitle}</small></div>
        <span class="jt-points${picked.length === MOVESET_SIZE ? ' has' : ''}"><b>${picked.length}/${MOVESET_SIZE}</b><small>${U.movesetEquipped}</small></span>
        <button class="btn small close" data-close aria-label="${S.ui.close}" title="${S.ui.close}">${icon('close')}</button></header>
      ${campaign ? `<div class="jm-scroll">${content}</div>` : content}
      <div class="${campaign ? '' : 'jt-detail '}jm-foot"><small class="muted">${U.movesetHelp}</small><button class="btn primary${campaign ? '' : ' big'}" data-save ${picked.length ? '' : 'disabled'}>${U.save}</button></div>`;
    (body.querySelector('.jm-scroll') ?? root).scrollTop = scroll;
    fullFlash = false;
  };
  render();
  openDialog(root);

  return new Promise((resolve) => {
    root.addEventListener('click', (e) => {
      const t = e.target as HTMLElement;
      if (t.closest('[data-close]') || (campaign && t === root)) {
        root.remove();
        return resolve(run);
      }
      if (t.closest('[data-save]') && picked.length) {
        root.remove();
        return resolve(setMoveset(run, picked, data));
      }
      const b = t.closest<HTMLElement>('[data-move]');
      if (!b) return;
      const id = b.dataset.move!;
      const at = picked.indexOf(id);
      if (at >= 0) picked.splice(at, 1);
      else if (picked.length < MOVESET_SIZE) picked.push(id);
      else fullFlash = true;
      render();
      if (campaign && e.detail === 0) {
        const selector = `[data-move="${id}"]`;
        const nextSlot = b.classList.contains('jm-slot') ? body.querySelector<HTMLElement>(`.jm-slot${selector}`) : null;
        (nextSlot ?? body.querySelector<HTMLElement>(`.jm-list ${selector}`))?.focus();
      }
    });
  });
}
