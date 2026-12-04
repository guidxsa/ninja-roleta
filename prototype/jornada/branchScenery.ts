import { icon } from '../art';
import { jornadaPtBR as words } from '../../src/data/strings/jornada';
import type { JRun } from '../../src/core/jornada/run';
const motifs: Record<string, string> = {
  clones: 'clones',
  pranks: 'trickster',
  bonds: 'willOfFire',
  toads: 'toad',
  kyuubi: 'beast',
  rasengan: 'wind',
  element: 'ninjutsu',
  tools: 'kit',
  leafStyle: 'taijutsu',
  team: 'clones',
  will: 'sprout',
  gates: 'gates',
  youth: 'fire',
  drunken: 'dodge',
  training: 'weights',
  rivalry: 'clash',
  mentor: 'shinobi',
  sharingan: 'sharingan',
  fire: 'fire',
  illusions: 'genjutsu',
  weapons: 'kunai',
  pride: 'willOfFire',
  police: 'stance',
  byakugan: 'byakugan',
  gentleFist: 'paper',
  rotation: 'cycle',
  trigrams: 'barrier',
  mainHouse: 'home',
  branchHouse: 'antlers',
};
const classArt: Record<string, [string, string]> = {
  naruto: ['img/shinobi/vale-esq.webp', 'img/shinobi/vale-dir.webp'],
  commonNinja: ['img/shinobi/pergaminho-caminho.webp', 'img/ninja/common.webp'],
  uchihaNinja: ['img/cenas/noite.jpg', 'img/ninja/uchiha.webp'],
  hyuugaNinja: ['img/shinobi/serra-rodape.webp', 'img/ninja/hyuuga.webp'],
  prodigy: ['img/shinobi/pergaminho-historia.webp', 'img/ninja/taijutsuProdigy.webp'],
};
const branchViews: Record<string, string> = {
  pranks: 'img/shinobi/telhado.webp',
  bonds: 'img/cenas/waves.webp',
  toads: 'img/cenas/sannin.webp',
  kyuubi: 'img/shinobi/vale-esq.webp',
  leafStyle: 'img/shinobi/pergaminho-caminho.webp',
  team: 'img/shinobi/telhado.webp',
  will: 'img/shinobi/serra-rodape.webp',
  youth: 'img/shinobi/vale-esq.webp',
  drunken: 'img/cenas/dia.webp',
  training: 'img/shinobi/serra.webp',
  rivalry: 'img/shinobi/vale-dir.webp',
  mentor: 'img/shinobi/pergaminho-caminho.webp',
  fire: 'img/shinobi/pergaminho-historia.webp',
  illusions: 'img/cenas/noite.jpg',
  weapons: 'img/shinobi/pergaminho-jornada.webp',
  pride: 'img/shinobi/serra-rodape.webp',
  police: 'img/shinobi/telhado.webp',
  rotation: 'img/shinobi/serra.webp',
  mainHouse: 'img/shinobi/telhado.webp',
  branchHouse: 'img/shinobi/pergaminho-caminho.webp',
};
const narutoScenes: Record<string, string> = { toads: 'img/ninja/jiraiya.webp', kyuubi: 'img/ninja/narutoKyuubi.webp' };
export function branchScenery(run: JRun, b: string) {
  const [first, second] = classArt[run.hero] ?? classArt.commonNinja!;
  const left = branchViews[b] ?? first,
    right = run.hero === 'naruto' ? (narutoScenes[b] ?? second) : second;
  const id = b === 'element' ? (run.elements[run.hero] ?? 'ninjutsu') : (motifs[b] ?? 'scroll');
  const theme = words.talents.branchKanji[b] ?? '';
  return `<div class="branch-scenery" data-school="${run.hero}" data-motif="${id}" data-branch-art="${b}" aria-hidden="true"><span class="school-l" style="background-image:url('${left}')"></span><span class="school-r" style="background-image:url('${right}')"></span><span class="branch-pattern"></span><span class="branch-mark">${icon(id)}</span><span class="branch-script kanji">${theme}</span></div>`;
}
