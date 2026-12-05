// Tema de cada protagonista da Jornada (árvore de talentos, moveset e Ficha): classe de cor e brasão de fundo.
import type { JRun } from '../../src/core/jornada/run';
import { crest } from '../lineageEmblems';
import { ELEMENT_COLORS } from '../tips';

export const THEMES: Record<string, { cls: string; crest: string }> = {
  naruto: { cls: 'jt-naruto', crest: 'uzumaki' },
  commonNinja: { cls: 'jt-common', crest: 'common' },
  prodigy: { cls: 'jt-prodigy', crest: 'taijutsuProdigy' },
  uchihaNinja: { cls: 'jt-uchiha', crest: 'uchiha' },
  hyuugaNinja: { cls: 'jt-hyuuga', crest: 'hyuuga' },
};

export const themeOf = (hero: string) => THEMES[hero] ?? THEMES.commonNinja!;

/**
 * Padrão de fundo da classe (variável `--tree-motif`): o símbolo da roleta do Arcade (`crest`, a mesma fonte), em branco,
 * num ladrilho de 92 px. Vazio se a classe não tem símbolo.
 */
export function themeMotif(id: string): string {
  const svg = crest(id);
  if (!svg) return '';
  const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '').replace(/currentColor/g, '#fff');
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 92"><g transform="translate(22 22) scale(2)">${inner}</g></svg>`;
  return `url('data:image/svg+xml,${encodeURIComponent(tile).replace(/'/g, '%27')}')`;
}

/** Atributo `style` do tema: o padrão de fundo da classe e, no Comum, a cor do elemento (`--tree`). */
export function themeStyle(run: JRun): string {
  const el = run.elements[run.hero];
  const vars = [run.hero === 'commonNinja' && el ? `--tree:${ELEMENT_COLORS[el]}` : '', themeMotif(themeOf(run.hero).crest) ? `--tree-motif:${themeMotif(themeOf(run.hero).crest)}` : ''].filter(Boolean);
  return vars.length ? ` style="${vars.join(';')}"` : '';
}
