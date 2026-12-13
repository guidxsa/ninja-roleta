// Cenários da Jornada com run em andamento. A run chega à parada jogando pelas regras reais (fixtures/jornada.ts);
// as paradas do fim da História usam a seed 2 porque o bot da fixture não gasta talentos e cai antes com a 7.
import { canContinueCycle, continueCycle, currentStop, finishFight, memberState, newGenericRun, choosingNode, resolveEvent, stopEvents, stopScene, type JRun } from '../../../src/core/jornada/run';
import { isFight } from '../../../src/core/jornada/trail';
import { jornadaData as data } from '../../../src/data/jornada/index';
import { ptBR as S } from '../../../src/data/strings/ptBR';
import { show, h } from '../../dom';
import {
  bossChoiceScreen,
  chapterOpening,
  extraScene,
  campaignVictory,
  endScreen,
  eventStop,
  fightStop,
  heroName,
  notice,
  playStop,
  stageOpening,
  relicReveal,
  restStop,
  revealScreen,
  setPendingGains,
  shopScreen,
  stopName,
  storyRelicScene,
  storyVictory,
  treasureStop,
} from '../../jornada';
import { jornadaBattle } from '../../jornada/battle';
import { playMinigame } from '../../jornada/minigames';
import { NO_BONUS } from '../../../src/core/jornada/minigames';
import type { Minigame, MinigameSkin } from '../../../src/core/jornada/events';
import { movesetScreen } from '../../jornada/moveset';
import { relicsModal } from '../../jornada/relics';
import { sceneScreen } from '../../jornada/scene';
import { openJornadaSheet } from '../../jornada/sheet';
import { talentTreeScreen } from '../../jornada/talentTree';
import { battleSetup } from '../../../src/core/jornada/run';
import { profiles } from '../fixtures/profiles';
import { battleAt, downAllies, hpAt, pathRun, playToEnd, playUntil, storyRun, type Until } from '../fixtures/jornada';
import type { LabContext, Scenario } from '../types';

const J = S.jornada;
const U = J.ui;

/** Corpo no modo Jornada e a Ficha do cabeçalho ligada à run (como o laço da Jornada deixa). */
const withRun = (ctx: LabContext, run: JRun): JRun => {
  document.body.classList.add('mode-jornada');
  ctx.jornadaHost.setSheet(() => openJornadaSheet(ctx.jornadaHost, run));
  return run;
};

/** História jogada até a parada `until` (id da parada ou teste). */
// A seed 2: com a força por estágio da História (v0.82.0), a run de seed 7 do bot da fixture cai no 2º estágio.
const EASY_SEED = 1;
const story = (until: Until, seed = 7) => playUntil(storyRun(seed, 'adventurer'), until);
/** Caminho Ninja jogado até a condição. */
const path = (until: Until) => playUntil(pathRun(7), until);
const campaignShopping = (): JRun => {
  const run = pathRun(7);
  const hero = memberState(run, run.hero, data);
  return { ...run, ryo: 500, members: { ...run.members, [run.hero]: { ...hero, hp: Math.ceil(hero.hp / 2) } } };
};

/** Campanha parada num nó do tipo `kind` (a parada aberta, antes de resolver). */
const atKind = (kind: string) => () => path((r) => !r.bossChoice && !choosingNode(r) && currentStop(r, data)?.kind === kind);
const ELITE_RELIC = () => data.relics.find((r) => r.tier === 'rare')!.id;

/** Vitória da Campanha com ganhos fixos (a conta é do core; aqui só a placa). */
const campaignWin = (kind: 'fight' | 'elite', extra: { levelUps?: number; relic?: boolean } = {}) => (ctx: LabContext) => {
  const run = withRun(ctx, atKind(kind)());
  const s = currentStop(run, data)!;
  const levelUps = extra.levelUps ?? 0;
  const next = { ...run, level: run.level + levelUps };
  const summary = { rounds: 6, talent: levelUps, healed: Object.fromEntries([run.hero, ...run.supports].map((id) => [id, { hp: 25, chakra: 8 }])) };
  return campaignVictory(ctx.jornadaHost, next, { won: true, ryo: kind === 'elite' ? 40 : 15, xp: kind === 'elite' ? 90 : 44, talent: levelUps, talentRyo: 0, levelUps, retry: false, relic: extra.relic ? ELITE_RELIC() : null }, s, summary);
};

/** Chefe da Campanha vencido: os ganhos e as três relíquias na mesma tela. */
const campaignBossWin = (ctx: LabContext) => {
  const run = withRun(ctx, path((r) => Boolean(r.bossChoice)));
  return campaignVictory(ctx.jornadaHost, run, { won: true, ryo: 60, xp: 150, talent: 1, talentRyo: 0, levelUps: 1, retry: false, relic: null }, currentStop(run, data)!, { rounds: 9, healed: {} });
};

/** Resultado de uma luta já vencida, com os ganhos reais e a trilha jogável na parada seguinte. */
const storyWin = (id: string) => async (ctx: LabContext) => {
  const run = story(id, EASY_SEED);
  const before = withRun(ctx, id === 'invasion' ? { ...run, bag: { hpKit: 0, chakraKit: 0, reviveKit: 0 } } : run);
  const fight = currentStop(before, data)!;
  const battle = battleAt(before, (b) => ({ ...b, status: 'won' }));
  const { run: next, outcome } = finishFight(before, battle, data);
  await storyVictory(before, next, outcome, fight);
  return playStop(ctx.jornadaHost, withRun(ctx, next));
};

/** Aviso da Campanha na placa de chumbo. */
const campaignNotice = (seal: 'stage' | 'cycle' | 'retry' | 'unknown', title: string, text: string, kicker?: string) => (ctx: LabContext) => {
  const run = withRun(ctx, atKind('fight')());
  return notice(title, text, { place: 'forest', seal, face: seal === 'unknown' ? null : run.hero, campaign: { host: ctx.jornadaHost, run }, ...(kicker ? { kicker } : {}) });
};

/** Parada atual pela tela real do jogo (trilha da História ou mapa do Caminho). */
const stop = (make: () => JRun) => (ctx: LabContext) => playStop(ctx.jornadaHost, withRun(ctx, make()));

/** Luta da parada atual pela tela real (com aviso de vitória ou de nova tentativa no fim). */
const fight = (make: () => JRun) => (ctx: LabContext) => {
  const run = withRun(ctx, make());
  const s = currentStop(run, data)!;
  if (!isFight(s)) throw new Error('cenário: a parada não é uma luta');
  return fightStop(ctx.jornadaHost, run, s);
};

/** Luta aberta já no meio (estado ajustado), pela mesma tela de luta. */
const fightFrom = (make: () => JRun, patch: Parameters<typeof battleAt>[1]) => (ctx: LabContext) => {
  const run = withRun(ctx, make());
  const s = currentStop(run, data)!;
  return jornadaBattle(ctx.jornadaHost, data, run, battleSetup(run, data), ctx.rng, stopName(s), stopScene(run, data), null, { from: battleAt(run, patch) });
};

/** Minijogo dentro da cena, como o evento abre. */
const minigame = (kind: Minigame, title: string, extra: { skin?: MinigameSkin; calm?: boolean } = {}) => (ctx: LabContext) => {
  document.body.classList.add('mode-jornada');
  const root = show(h(sceneScreen({ place: 'forest', title, seal: U.sceneSeals.training!, body: '', footer: '<div data-slot></div>' })));
  return playMinigame(kind, root.querySelector<HTMLElement>('[data-slot]')!, data, ctx.rng, {
    instant: ctx.prefs.instant,
    difficulty: 'adventurer',
    bonus: NO_BONUS,
    ...(extra.skin ? { skin: extra.skin } : {}),
    calm: extra.calm ?? false,
  });
};

/** Fim da run: a tela de relatório com o próximo ciclo quando a run permite. */
const end = (make: () => JRun) => (ctx: LabContext) => {
  const run = withRun(ctx, make());
  const next = canContinueCycle(run, data) ? continueCycle(run, data) : null;
  return endScreen(ctx.jornadaHost, run, next, run.mode === 'generic');
};

// A run da seed 7 cai antes do exame (v0.77.0): o 2º estágio vem da seed 2.
const WRITTEN = () => story('writtenTest', EASY_SEED);

/** Árvore de talentos da run, pela tela real. */
const tree = (make: () => JRun) => (ctx: LabContext) => {
  const run = withRun(ctx, make());
  return talentTreeScreen(ctx.jornadaHost, run, heroName(ctx.jornadaHost, run));
};

/** Editor da Campanha aberto com a mesa real ao fundo. */
const campaignMoveset = (make: () => JRun) => (ctx: LabContext) => {
  const run = withRun(ctx, make());
  void playStop(ctx.jornadaHost, run);
  return movesetScreen(run);
};

/** Caminho Ninja do Prodígio: o Comum que escolhe ficar sem elemento. */
const prodigyRun = (): JRun => newGenericRun(7, 'adventurer', 'common', data, new Set(), null, null);

/** Run de classe jogada até a escolha do 1º nó do 2º estágio. */
const classMid = (run: JRun): JRun => playUntil(run, (r) => choosingNode(r) && r.stageIndex === 1);

/**
 * Caminho Ninja vencido como Ninja Experiente. O bot da fixture não vence o Ninja Experiente; a vitória é a do
 * Aventureiro com o caminho marcado como Ninja Experiente.
 */
const expertWin = (): JRun => ({ ...playToEnd(pathRun(7)), difficulty: 'expert' });

/**
 * Queda no modo infinito: segue os ciclos da vitória acima até o bot cair. Com os pontos gastos pelo plano de build
 * (desde a árvore em raízes), ele passa de alguns ciclos antes da queda.
 */
export function infiniteFall(): JRun {
  let run = expertWin();
  for (let i = 0; i < 8 && run.status === 'victory'; i++) run = playToEnd(continueCycle(run, data));
  if (run.status !== 'defeat') throw new Error('fixture: o bot não caiu no modo infinito');
  return run;
}

/** Árvore em raízes do Comum: Elemento e Ferramentas até o avançado (o encontro deles abre). */
const TWO_BRANCHES = ['tElement2', 'tElementPower', 'tElement3', 'tElementMaster', 'tKunaiPro', 'tExplosiveTag', 'tCNinjaPouch', 'tCTrapMaster'];
/** Os seis ramos até o avançado. */
const ALL_BRANCHES = [
  ...TWO_BRANCHES,
  ...['tCBasicTraining', 'tCHurricane', 'tCFightRhythm', 'tCLeafCombo', 'tCCloneBasics', 'tSubstitution', 'tCMultiClones', 'tCPerfectIllusion'],
  ...['tCTeamwork', 'tCCommand', 'tFieldMedic', 'tCBornLeader', 'tDetermination', 'tGrit', 'tHardWork', 'tWillOfFire'],
];
/** Os seis encontros. */
const MEETINGS = ['tCElementalSeal', 'tCKunaiFist', 'tCLeafShadow', 'tCCover', 'tCSteelBond', 'tCInnerFlame'];

/** Toca num botão da tela já montada (para os cenários de um passo adiante). */
const tapIn = (sel: string) => document.querySelector<HTMLElement>(sel)?.click();
/** Passos depois de montar: um a cada 900 ms, o tempo do baú abrir; no Instantâneo, quase juntos (antes da foto). */
function afterMount(...steps: (() => void)[]): void {
  const gap = 'instant' in document.documentElement.dataset ? 80 : 900;
  steps.forEach((step, i) => setTimeout(step, 50 + i * gap));
}

/** Abre cada cena com elenco na própria parada, inclusive as etapas e os quadros extras. */
const storyCast = data.campaigns.naruto!.stages.flatMap((stage, stageIndex) =>
  stage.stops.flatMap((stop, stopIndex) => {
    const panels = stop.kind === 'event' ? stopEvents(stop).map((id, beat) => ({ id, beat, extra: false })) : [];
    if (stop.extra) panels.push({ id: stop.extra, beat: 0, extra: true });
    return panels.flatMap(({ id, beat, extra }): Scenario[] => {
      const event = data.events[id];
      if (!event || (!event.face && !event.panels?.some((panel) => panel.face))) return [];
      return [{
        id: `jornada.event:retrato-${id.toLowerCase()}`,
        title: `Retrato em cena · ${J.events[id]?.title ?? id}`,
        group: 'Narrativa',
        mount: (ctx) => {
          const run = withRun(ctx, { ...storyRun(EASY_SEED), stageIndex, stopIndex, beat });
          return extra ? extraScene(ctx.jornadaHost, run, id) : eventStop(ctx.jornadaHost, run);
        },
      }];
    });
  }),
);

export const jornadaRun: Scenario[] = [
  ...storyCast,
  // Início do Caminho Ninja
  { id: 'jornada.path.reveal', title: 'Revelação: elemento sorteado', group: 'Jornada', mount: (ctx) => revealScreen(ctx.jornadaHost, withRun(ctx, pathRun(7))) },
  { id: 'jornada.path.reveal:uchiha', title: 'Revelação: Uchiha com Fogo fixo', group: 'Jornada', mount: (ctx) => revealScreen(ctx.jornadaHost, withRun(ctx, pathRun(7, 'adventurer', 'uchiha'))) },
  {
    id: 'jornada.path.reveal:prodigy',
    title: 'Revelação: prodígio sem elemento',
    group: 'Jornada',
    mount: (ctx) => revealScreen(ctx.jornadaHost, withRun(ctx, newGenericRun(7, 'adventurer', 'common', data, new Set(), null, null))),
  },

  // Trilha e mapa
  { id: 'jornada.trail', title: 'Trilha da História: próxima parada é evento', group: 'Jornada', mount: stop(() => story('team7')) },
  {
    id: 'jornada.trail:animado',
    title: 'Trilha da História no modo Animado (cena viva na arte do arco)',
    group: 'Jornada',
    mount: (ctx) => {
      document.documentElement.toggleAttribute('data-animated', true);
      return stop(() => story('team7'))(ctx);
    },
  },
  { id: 'jornada.trail:fight', title: 'Trilha: próxima parada é luta de elite (inimigos e equipe)', group: 'Jornada', mount: stop(() => story('demonBrothers')) },
  { id: 'jornada.trail:mizuki', title: 'Trilha: Naruto × Mizuki', group: 'Jornada', mount: stop(() => story('mizuki')) },
  { id: 'jornada.trail:boss', title: 'Trilha: chefe do estágio', group: 'Jornada', mount: stop(() => story('haku')) },
  {
    id: 'jornada.trail:gains',
    title: 'Trilha com a faixa "O que mudou"',
    group: 'Jornada',
    mount: (ctx) => {
      setPendingGains([
        { icon: 'sparkle', text: U.storyRules.level(3) },
        { icon: 'scroll', text: U.gains.talent(1) },
        { icon: 'heart', text: U.gains.healFull },
      ]);
      return stop(() => story('bells'))(ctx);
    },
  },
  { id: 'jornada.trail:exam', title: 'Trilha no 2º estágio (Exame Chunin)', group: 'Jornada', mount: stop(() => story('orochimaruForest', EASY_SEED)) },
  { id: 'jornada.trail:finais', title: 'Prancha das finais, com os quadros extras do Exame', group: 'Jornada', mount: stop(() => story('invasion', EASY_SEED)) },
  { id: 'jornada.trail:sannin', title: 'Trilha no 3º estágio (Sannin)', group: 'Jornada', mount: stop(() => story('tsunade', EASY_SEED)) },
  { id: 'jornada.trail:prancha', title: 'Prancha do capítulo, com a faixa de quadros extras', group: 'Jornada', mount: stop(() => story('rest1')) },
  { id: 'jornada.trail:meio', title: 'Prancha no meio do capítulo: vividos, o atual e os próximos', group: 'Jornada', mount: stop(() => story('zabuza')) },
  {
    id: 'jornada.trail:marco-arvore', title: 'História: avanço depois do treino na árvore', group: 'Jornada',
    mount: (ctx) => {
      const before = story('treeClimbing');
      const { run } = resolveEvent(before, 'rest', true, data);
      setPendingGains([
        { icon: 'sparkle', text: U.storyRules.level(run.level) },
        { icon: 'scroll', text: U.gains.talent(run.talentPoints - before.talentPoints) },
      ]);
      return stop(() => run)(ctx);
    },
  },
  { id: 'jornada.trail:cinco-vividos', title: 'Prancha com cinco quadros vividos', group: 'Jornada', mount: stop(() => story('thugs')) },
  { id: 'jornada.chapter', title: 'Abertura do capítulo (Na estrada das Ondas)', group: 'Narrativa', mount: (ctx) => chapterOpening(withRun(ctx, story('demonBrothers'))) },
  { id: 'jornada.chapter:bandana', title: 'Abertura do capítulo (A bandana)', group: 'Narrativa', mount: (ctx) => chapterOpening(withRun(ctx, story('sealScroll'))) },
  { id: 'jornada.event:panels', title: 'Cena em quadros: o quadro de abertura antes da escolha', group: 'Narrativa', mount: (ctx) => eventStop(ctx.jornadaHost, withRun(ctx, story('hakuForest'))) },
  { id: 'jornada.event:ponte', title: 'Abertura ilustrada: Adeus ao Haku e ao Zabuza', group: 'Narrativa', mount: (ctx) => eventStop(ctx.jornadaHost, withRun(ctx, story('hakuFarewell', EASY_SEED))) },
  { id: 'jornada.event:itachi', title: 'Abertura ilustrada: Itachi e Sasuke na pousada', group: 'Narrativa', mount: (ctx) => eventStop(ctx.jornadaHost, withRun(ctx, { ...story('itachiKisame', EASY_SEED), beat: 1 })) },
  { id: 'jornada.event:tsunade', title: 'Abertura ilustrada: Tsunade na taverna', group: 'Narrativa', mount: (ctx) => eventStop(ctx.jornadaHost, withRun(ctx, story('tsunade', EASY_SEED))) },
  { id: 'jornada.passage', title: 'Passagem: o funeral do Terceiro (sem escolha)', group: 'Narrativa', mount: (ctx) => eventStop(ctx.jornadaHost, withRun(ctx, story('funeral', EASY_SEED))) },
  { id: 'jornada.extra', title: 'Quadro extra: o Inari', group: 'Narrativa', mount: (ctx) => extraScene(ctx.jornadaHost, withRun(ctx, story('rest1')), 'inari') },
  { id: 'jornada.trail:late', title: 'Trilha no último estágio', group: 'Jornada', mount: stop(() => story('valley', EASY_SEED)) },
  ...[0, 1, 2].map((i): Scenario => ({ id: `jornada.opening:g${i + 1}`, title: `Campanha: abertura do estágio ${i + 1}`, group: 'Jornada', mount: (ctx) => stageOpening(withRun(ctx, { ...pathRun(7), stageIndex: i })) })),
  { id: 'jornada.map', title: 'Mapa do Caminho Ninja (começo)', group: 'Jornada', mount: stop(() => pathRun(7)) },
  { id: 'jornada.map:mid', title: 'Mapa com rota feita', group: 'Jornada', mount: stop(() => path((r) => choosingNode(r) && r.path.length >= 4)) },
  { id: 'jornada.map:stage2', title: 'Mapa do 2º estágio', group: 'Jornada', mount: stop(() => path((r) => choosingNode(r) && r.stageIndex === 1)) },
  { id: 'jornada.map:shopping', title: 'Mapa da Campanha com recomendações de compra', group: 'Jornada', mount: stop(campaignShopping) },

  // Avisos
  { id: 'jornada.notice:victory', title: 'História: fecho de Naruto × Mizuki', group: 'Recompensas', mount: storyWin('mizuki') },
  { id: 'jornada.victory:story-brothers', title: 'História: vitória sobre os Irmãos Demônio', group: 'Recompensas', mount: storyWin('demonBrothers') },
  { id: 'jornada.victory:story-haku', title: 'História: fecho da luta contra Haku', group: 'Recompensas', mount: storyWin('haku') },
  { id: 'jornada.victory:story-invasion', title: 'História: provisão na Invasão de Konoha', group: 'Recompensas', mount: storyWin('invasion') },
  { id: 'jornada.victory:story-valley', title: 'História: confronto encerrado no Vale do Fim', group: 'Recompensas', mount: storyWin('valley') },
  ...(
    [
      ['stage', U.stageClear(J.stages.waves ?? ''), J.stages.exam ?? ''],
      ['cycle', U.cycle(2), U.cycleStartText(12)],
      ['lesson', U.lessonTitle, U.inevitableLoss],
      ['retry', J.battle.lost, U.retry],
      ['unknown', J.map.unknown, J.map.became(J.stopKinds.treasure ?? '')],
    ] as const
  ).map(
    ([seal, title, text]): Scenario => ({
      id: `jornada.notice:${seal}`,
      title: `Aviso: ${U.sceneSeals[seal]!.label}`,
      group: 'Jornada',
      mount: (ctx) => {
        const run = withRun(ctx, storyRun());
        return notice(title, text, { place: 'konoha', seal, face: run.hero });
      },
    }),
  ),

  // Narrativa
  { id: 'jornada.event', title: 'Evento da História (opções)', group: 'Narrativa', mount: (ctx) => eventStop(ctx.jornadaHost, withRun(ctx, story('team7'))) },
  { id: 'jornada.event:minigame', title: 'Evento com minijogo (opção com carta)', group: 'Narrativa', mount: (ctx) => eventStop(ctx.jornadaHost, withRun(ctx, story('treeClimbing'))) },
  { id: 'jornada.event:first', title: 'Primeiro evento da História', group: 'Narrativa', mount: (ctx) => eventStop(ctx.jornadaHost, withRun(ctx, storyRun())) },
  { id: 'jornada.minigame.memory', title: 'Minijogo da memória', group: 'Narrativa', mount: minigame('memory', 'Memória') },
  { id: 'jornada.minigame.seals', title: 'Minijogo dos selos', group: 'Narrativa', mount: minigame('seals', 'Selos') },
  { id: 'jornada.minigame.rps', title: 'Jokenpô da Jornada', group: 'Narrativa', mount: minigame('jokenpo', 'Jokenpô') },
  { id: 'jornada.minigame.kunai', title: 'Minijogo: kunai no alvo', group: 'Narrativa', mount: minigame('kunai', 'Treino de arremesso') },
  { id: 'jornada.minigame.kunai:power', title: 'Minijogo: força no ápice (bola de borracha)', group: 'Narrativa', mount: minigame('kunai', 'Bola de borracha', { skin: 'power' }) },
  { id: 'jornada.minigame.water', title: 'Minijogo: andar sobre a água (árvore)', group: 'Narrativa', mount: minigame('water', 'Subir na árvore', { skin: 'tree' }) },
  { id: 'jornada.minigame.clone', title: 'Minijogo: o clone verdadeiro', group: 'Narrativa', mount: minigame('clone', 'As cópias do Itachi') },
  { id: 'jornada.minigame.bell', title: 'Minijogo: pegar o sino', group: 'Narrativa', mount: minigame('bell', 'O teste do mestre') },
  { id: 'jornada.minigame.water:calm', title: 'Minijogo sem pressa (água)', group: 'Narrativa', mount: minigame('water', 'Lago do santuário', { calm: true }) },
  {
    id: 'jornada.story-relic',
    title: 'Relíquia de história com troca (bandana)',
    group: 'Narrativa',
    mount: (ctx) => {
      const run = withRun(ctx, story('graduation'));
      return storyRelicScene(ctx.jornadaHost, run, 'irukaHeadband', run.relics[0]);
    },
  },
  {
    id: 'jornada.story-relic:new',
    title: 'Relíquia de história sem troca (colar)',
    group: 'Narrativa',
    mount: (ctx) => storyRelicScene(ctx.jornadaHost, withRun(ctx, story('tsunade', EASY_SEED)), 'firstHokageNecklace'),
  },

  // Combate
  { id: 'jornada.battle', title: 'Luta comum da História', group: 'Combate', mount: fight(() => story('thugs')) },
  { id: 'jornada.battle:mizuki', title: 'Mizuki: perto do quadro em que Iruka protege Naruto', group: 'Combate', mount: fightFrom(() => story('mizuki'), hpAt(1, 0.65)) },
  { id: 'jornada.battle:elite', title: 'Luta de elite (equipe de 3)', group: 'Combate', mount: fight(() => story('demonBrothers')) },
  { id: 'jornada.battle:boss', title: 'Chefe com falas (Haku)', group: 'Combate', mount: fight(() => story('haku')) },
  { id: 'jornada.battle:lesson', title: 'Teste do sino (derrota vira lição)', group: 'Combate', mount: fight(() => story('bells')) },
  { id: 'jornada.battle:path', title: 'Luta do Caminho Ninja', group: 'Combate', mount: fight(() => path((r) => !choosingNode(r) && !r.bossChoice && currentStop(r, data)?.kind === 'fight')) },
  // v0.94.0: o Hyuuga no cânone (Byakugan como postura, Palmas que pedem o Byakugan) numa luta do 2º estágio.
  { id: 'jornada.battle:hyuuga', title: 'Luta do Hyuuga (Byakugan em postura)', group: 'Combate', mount: fight(() => playUntil(pathRun(1, 'adventurer', 'hyuuga'), (r) => r.stageIndex === 1 && !choosingNode(r) && !r.bossChoice && currentStop(r, data)?.kind === 'fight')) },
  { id: 'jornada.battle:downed', title: 'Luta com aliados caídos (aba Reerguer)', group: 'Combate', mount: fightFrom(() => story('demonBrothers'), downAllies) },
  { id: 'jornada.battle:low-hp', title: 'Luta com os dois lados feridos', group: 'Combate', mount: fightFrom(() => story('zabuza'), hpAt(0.3, 0.25)) },
  { id: 'jornada.battle:late', title: 'Chefe do último estágio', group: 'Combate', mount: fight(() => story('valley', EASY_SEED)) },

  // Progressão
  { id: 'jornada.talents', title: 'Árvore de talentos com pontos', group: 'Progressão', mount: (ctx) => { const run = withRun(ctx, WRITTEN()); return talentTreeScreen(ctx.jornadaHost, run, heroName(ctx.jornadaHost, run)); } },
  { id: 'jornada.talents:start', title: 'Árvore no começo (sem pontos)', group: 'Progressão', mount: (ctx) => { const run = withRun(ctx, storyRun()); return talentTreeScreen(ctx.jornadaHost, run, heroName(ctx.jornadaHost, run)); } },
  {
    id: 'jornada.talents:late',
    title: 'Árvore no fim da História (muitos pontos)',
    group: 'Progressão',
    profile: profiles.full,
    mount: (ctx) => { const run = withRun(ctx, story('valley', EASY_SEED)); return talentTreeScreen(ctx.jornadaHost, run, heroName(ctx.jornadaHost, run)); },
  },
  { id: 'jornada.talents:path', title: 'Árvore do Comum (cor do elemento)', group: 'Progressão', mount: tree(() => pathRun(7)) },
  { id: 'jornada.talents:raizes-inicio', title: 'Árvore em raízes: começo da run, a árvore inteira na névoa', group: 'Progressão', mount: tree(() => ({ ...pathRun(7), talents: [], talentRanks: {}, talentPoints: 1 })) },
  { id: 'jornada.talents:raizes', title: 'Árvore em raízes: dois ramos fechados e o encontro aberto', group: 'Progressão', mount: tree(() => ({ ...pathRun(7), talents: [...TWO_BRANCHES], talentPoints: 3 })) },
  { id: 'jornada.talents:raizes-rota', title: 'Árvore em raízes: rota para o encontro na névoa', group: 'Progressão', mount: tree(() => ({ ...pathRun(7), talents: ['tElement2', 'tKunaiPro'], talentPoints: 3 })) },
  { id: 'jornada.talents:raizes-centro', title: 'Árvore em raízes: duas confluências e o centro aberto', group: 'Progressão', mount: tree(() => ({ ...pathRun(7), talents: [...ALL_BRANCHES, ...MEETINGS, 'tCChainBlast', 'tCNeverAlone'], talentPoints: 5 })) },
  // Classes do Caminho Ninja: cada uma tem árvore e tema próprios. Jogadas até o 2º estágio, para ter pontos e nós comprados.
  { id: 'jornada.talents:uchiha', title: 'Árvore do Uchiha (2º estágio)', group: 'Progressão', profile: profiles.full, mount: tree(() => classMid(pathRun(7, 'adventurer', 'uchiha'))) },
  { id: 'jornada.talents:hyuuga', title: 'Árvore do Hyuuga (2º estágio)', group: 'Progressão', profile: profiles.full, mount: tree(() => classMid(pathRun(7, 'adventurer', 'hyuuga'))) },
  { id: 'jornada.talents:prodigy', title: 'Árvore do Prodígio (2º estágio)', group: 'Progressão', profile: profiles.full, mount: tree(() => classMid(prodigyRun())) },
  { id: 'jornada.moveset:uchiha', title: 'Moveset do Uchiha (2º estágio)', group: 'Progressão', profile: profiles.full, mount: campaignMoveset(() => classMid(pathRun(7, 'adventurer', 'uchiha'))) },
  { id: 'jornada.moveset:hyuuga', title: 'Moveset do Hyuuga (2º estágio)', group: 'Progressão', profile: profiles.full, mount: campaignMoveset(() => classMid(pathRun(7, 'adventurer', 'hyuuga'))) },
  { id: 'jornada.moveset:prodigy', title: 'Moveset do Prodígio (2º estágio)', group: 'Progressão', profile: profiles.full, mount: campaignMoveset(() => classMid(prodigyRun())) },
  { id: 'jornada.moveset', title: 'Moveset', group: 'Progressão', mount: (ctx) => movesetScreen(withRun(ctx, WRITTEN())) },
  { id: 'jornada.moveset:path', title: 'Moveset em janela na Campanha', group: 'Progressão', mount: campaignMoveset(() => pathRun(7)) },

  // Recompensas
  { id: 'jornada.treasure', title: 'História: provisões no Pergaminho do Céu', group: 'Recompensas', mount: (ctx) => treasureStop(ctx.jornadaHost, withRun(ctx, story('treasure2', EASY_SEED))) },
  { id: 'jornada.rest', title: 'História: provisões na casa do Tazuna', group: 'Recompensas', mount: (ctx) => {
    const run = story('rest1');
    return restStop(ctx.jornadaHost, withRun(ctx, { ...run, bag: { hpKit: 1, chakraKit: 1, reviveKit: 0 } }));
  } },
  {
    id: 'jornada.relic-reveal',
    title: 'Relíquia de elite revelada',
    group: 'Recompensas',
    mount: (ctx) => (withRun(ctx, storyRun()), relicReveal(U.eliteRelic, data.relics.find((r) => r.tier === 'rare')!.id, 'forest')),
  },
  { id: 'jornada.boss-choice', title: 'Escolha do chefe (3 relíquias)', group: 'Recompensas', mount: (ctx) => bossChoiceScreen(ctx.jornadaHost, withRun(ctx, path((r) => Boolean(r.bossChoice)))) },
  {
    id: 'jornada.boss-choice:picked',
    title: 'Baú do chefe aberto, com um medalhão escolhido',
    group: 'Recompensas',
    mount: (ctx) => {
      const screen = bossChoiceScreen(ctx.jornadaHost, withRun(ctx, path((r) => Boolean(r.bossChoice))));
      afterMount(() => tapIn('.jchest [data-choice="open"]'), () => tapIn('.jchest-medal'));
      return screen;
    },
  },
  {
    id: 'jornada.treasure:open',
    title: 'Tesouro aberto (um medalhão na placa)',
    group: 'Recompensas',
    mount: (ctx) => {
      const screen = treasureStop(ctx.jornadaHost, withRun(ctx, atKind('treasure')()));
      afterMount(() => tapIn('.jchest [data-choice="open"]'));
      return screen;
    },
  },

  // Loja
  { id: 'jornada.shop', title: 'Loja', group: 'Loja', mount: (ctx) => shopScreen(ctx.jornadaHost, withRun(ctx, campaignShopping())) },
  { id: 'jornada.shop:path', title: 'Loja em janela na Campanha', group: 'Loja', mount: (ctx) => shopScreen(ctx.jornadaHost, withRun(ctx, campaignShopping())) },
  { id: 'jornada.shop:rich', title: 'Loja com ryō de sobra', group: 'Loja', mount: (ctx) => shopScreen(ctx.jornadaHost, withRun(ctx, { ...campaignShopping(), ryo: 5000 })) },
  {
    id: 'jornada.shop:cursed',
    title: 'Loja amaldiçoada com inflação (Purificar)',
    group: 'Loja',
    mount: (ctx) => {
      const run = campaignShopping();
      return shopScreen(ctx.jornadaHost, withRun(ctx, { ...run, ryo: 900, flags: [...run.flags, 'shopCurse'], shopPurchases: 4 }));
    },
  },

  // Campanha: telas fora da luta na placa de chumbo (docs/visual/run-campanha.md, "Paradas")
  { id: 'jornada.victory:path', title: 'Campanha: vitória com subida de nível', group: 'Recompensas', mount: campaignWin('fight', { levelUps: 1 }) },
  { id: 'jornada.victory:path-plain', title: 'Campanha: vitória simples', group: 'Recompensas', mount: campaignWin('fight') },
  { id: 'jornada.victory:path-elite', title: 'Campanha: elite vencida com o baú', group: 'Recompensas', mount: campaignWin('elite', { relic: true }) },
  { id: 'jornada.victory:path-boss', title: 'Campanha: chefe vencido com as três relíquias', group: 'Recompensas', mount: campaignBossWin },
  {
    id: 'jornada.victory:path-boss-picked',
    title: 'Campanha: chefe vencido, com a relíquia escolhida',
    group: 'Recompensas',
    mount: (ctx) => {
      const screen = campaignBossWin(ctx);
      afterMount(() => tapIn('.jchest [data-choice="open"]'), () => tapIn('.jchest-medal'));
      return screen;
    },
  },
  {
    id: 'jornada.victory:path-elite-open',
    title: 'Campanha: elite vencida, baú aberto',
    group: 'Recompensas',
    mount: (ctx) => {
      const screen = campaignWin('elite', { relic: true })(ctx);
      afterMount(() => tapIn('.jchest [data-choice="open"]'));
      return screen;
    },
  },
  { id: 'jornada.retry:path', title: 'Campanha: nova tentativa', group: 'Recompensas', mount: campaignNotice('retry', J.battle.lost, U.retry, J.stopKinds.fight) },
  { id: 'jornada.notice:path-stage', title: 'Campanha: estágio concluído', group: 'Jornada', mount: campaignNotice('stage', U.stageClear(J.stages.g1 ?? ''), J.stages.g2 ?? '') },
  { id: 'jornada.notice:path-cycle', title: 'Campanha: novo ciclo', group: 'Jornada', mount: campaignNotice('cycle', U.cycle(2), U.cycleStartText(12), U.plate.cycleKicker(2)) },
  { id: 'jornada.notice:path-unknown', title: 'Campanha: o desconhecido revelado', group: 'Jornada', mount: campaignNotice('unknown', J.map.unknown, J.map.became(J.stopKinds.treasure ?? '')) },
  { id: 'jornada.rest:path', title: 'Campanha: descanso', group: 'Recompensas', mount: stop(atKind('rest')) },
  { id: 'jornada.event:path', title: 'Campanha: evento do desconhecido', group: 'Narrativa', mount: stop(atKind('event')) },
  { id: 'jornada.end:path-defeat', title: 'Fim: derrota na Campanha', group: 'Fim da run', mount: end(() => playToEnd(pathRun(5, 'expert'))) },

  // Fim da run
  { id: 'jornada.end:story-victory', title: 'Fim: História vencida', group: 'Fim da run', mount: end(() => playToEnd(storyRun(EASY_SEED, 'adventurer'))) },
  { id: 'jornada.end:story-defeat', title: 'Fim: derrota na História', group: 'Fim da run', mount: end(() => playToEnd(storyRun(2))) },
  { id: 'jornada.end:path-victory', title: 'Fim: Caminho Ninja vencido como Aventureiro', group: 'Fim da run', mount: end(() => playToEnd(pathRun(7))) },
  { id: 'jornada.end:path-victory-expert', title: 'Fim: Caminho Ninja vencido como Ninja Experiente', group: 'Fim da run', mount: end(expertWin) },
  { id: 'jornada.end:infinite', title: 'Fim: queda no modo infinito', group: 'Fim da run', mount: end(infiniteFall) },

  // Sistemas
  {
    id: 'meta.sheet.jornada:support',
    title: 'Ficha do apoio pelo cartão da Campanha',
    group: 'Sistemas',
    mount: (ctx) => {
      const screen = stop(campaignShopping)(ctx);
      const cards = [...document.querySelectorAll<HTMLButtonElement>('.jtable [data-open="sheet"][data-member]')];
      cards.filter((card) => card.offsetParent !== null)[1]?.click();
      return screen;
    },
  },
  {
    id: 'meta.sheet.jornada',
    title: 'Ficha da Jornada (abas da equipe)',
    group: 'Sistemas',
    mount: (ctx) => {
      const run = withRun(ctx, story('demonBrothers'));
      const screen = playStop(ctx.jornadaHost, run);
      openJornadaSheet(ctx.jornadaHost, run);
      tapIn('.jteam-window [data-page-tab="1"]');
      return screen;
    },
  },
  {
    id: 'meta.sheet.jornada:talents',
    title: 'Ficha da equipe na página Talentos (Campanha)',
    group: 'Sistemas',
    profile: profiles.full,
    mount: (ctx) => {
      const run = withRun(ctx, classMid(pathRun(7)));
      const screen = playStop(ctx.jornadaHost, run);
      openJornadaSheet(ctx.jornadaHost, run, () => {});
      tapIn('.jteam-window [data-page-tab="2"]');
      return screen;
    },
  },
  {
    id: 'meta.sheet.jornada:bag',
    title: 'Ficha da equipe na página Bolsa (Campanha)',
    group: 'Sistemas',
    mount: (ctx) => {
      const run = withRun(ctx, path((r) => choosingNode(r) && r.stageIndex === 1));
      const screen = playStop(ctx.jornadaHost, run);
      openJornadaSheet(ctx.jornadaHost, run, () => {});
      tapIn('.jteam-window [data-page-tab="3"]');
      return screen;
    },
  },
  {
    id: 'meta.relics-modal',
    title: 'Relíquias da run',
    group: 'Sistemas',
    mount: (ctx) => {
      const run = withRun(ctx, story('valley', EASY_SEED));
      const screen = playStop(ctx.jornadaHost, run);
      relicsModal(run);
      return screen;
    },
  },
];
