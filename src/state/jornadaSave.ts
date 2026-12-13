import { grantStorySupply, heroMovable, MOVESET_SIZE, silentNatures, STORY_ARCS, storyStages, syncGrantedTalents, type JRun } from '../core/jornada/run';
import type { Difficulty } from '../core/difficulty';
import { jornadaData } from '../data/jornada';
import { RELIC_RENAMES } from '../data/jornada/relics';
import { jTechniquesById } from '../data/jornada/techniques';
import { knownDifficulty, type KeyValueStorage } from './runHistory';

// Run da Jornada salva no aparelho a cada parada (docs/jornada/run.md#salvamento). É a exceção ao
// "F5 reseta": uma Jornada dura mais que uma sessão. Uma luta em andamento não é salva: volta para o
// começo da parada. A História tem um save e a Campanha tem um por dificuldade.

/** Chave da História e do save único da Campanha em versões anteriores. */
export const JORNADA_SAVE_KEYS: Readonly<Record<JRun['mode'], string>> = { canon: 'jornada_story_v1', generic: 'jornada_path_v1' };
const CAMPAIGN_SAVE_KEYS: Readonly<Record<Difficulty, string>> = {
  adventurer: 'jornada_path_adventurer_v1',
  expert: 'jornada_path_expert_v1',
};
const STARTER_RELICS = ['aviatorGoggles', 'irukaHeadband'];
const STARTER_EVOLVED = 'firstHokageNecklace';
/** História: em que parada de cada estágio ficava o mercador, antes de a loja ficar sempre aberta (v0.50.0). */
const OLD_SHOP_STOPS = [6, 6, 3];
/** História: as paradas do antigo 3º estágio ("Busca e resgate"), que virou os arcos Sannin e Vale do Fim (v0.58.0). */
const OLD_RETRIEVAL_STOPS = ['rasenganTraining', 'tanzaku', 'kabuto', 'hospital', 'sasukeLeft', 'soundAmbush', 'jirobo', 'treasure3', 'kidomaruTayuya', 'sakon', 'kimimaro', 'rest3', 'valley'];

/**
 * História canônica (v0.67.0): o que custava cada nó que virou "dado pela história" ou saiu, para devolver os pontos.
 * O Contrato com os sapos mudou de lugar e de efeito, então também volta para ser escolhido de novo.
 */
const OLD_TREE_COSTS: Record<string, { cost: number; rankCost?: number }> = {
  tRasengan: { cost: 1 },
  tKyuubiRegen: { cost: 1 },
  tToadContract: { cost: 1 },
  tGamabunta: { cost: 3, rankCost: 2 },
  tOdama: { cost: 3 },
};
/** Técnicas que viraram variantes do Kuchiyose ou saíram (a Ōdama fica guardada para o Shippuden). */
const OLD_TREE_TECHNIQUES = ['jGamakichi', 'jGamatatsu', 'jGamabunta', 'jOdama'];
/** Índice da parada nova do Exame (Orochimaru na Floresta da Morte), para deslocar quem estava depois dela. */
const OROCHIMARU_STOP = 2;

/**
 * Save de antes da História canônica (v0.67.0): desloca o Exame pela parada nova, dá a marca da Kyuubi a quem já passou
 * do Haku, devolve os pontos dos nós que mudaram e carimba os nós dados pela história.
 */
export function withCanonStory(run: JRun): JRun {
  if (run.canonTree === 1) return run;
  const next: JRun = { ...run, canonTree: 1, talents: [...run.talents], talentRanks: { ...run.talentRanks }, flags: [...run.flags] };
  if (next.mode === 'canon') {
    if (next.stageIndex === 1 && next.stopIndex >= OROCHIMARU_STOP) next.stopIndex++;
    if (next.hero === 'naruto' && next.stageIndex >= 1 && !next.flags.includes('kyuubiAwakened')) next.flags.push('kyuubiAwakened');
  }
  for (const [id, old] of Object.entries(OLD_TREE_COSTS)) {
    if (!next.talents.includes(id)) continue;
    const rank = next.talentRanks[id] ?? 1;
    next.talentPoints += old.cost + (old.rankCost ? old.rankCost * (rank - 1) : 0);
    next.talents = next.talents.filter((t) => t !== id);
    // O Rasengan guarda os níveis comprados: o nó volta carimbado com eles.
    if (id !== 'tRasengan') delete next.talentRanks[id];
  }
  next.learned = next.learned.filter((id) => !OLD_TREE_TECHNIQUES.includes(id));
  next.moveset = next.moveset.filter((id) => !OLD_TREE_TECHNIQUES.includes(id));
  syncGrantedTalents(next, jornadaData);
  if (!next.moveset.length) next.moveset = heroMovable(next, jornadaData).slice(0, MOVESET_SIZE);
  return next;
}

/** As paradas da História na v0.67.0, por arco: a migração da v0.68.0 lê a posição antiga pelo id. */
const V067_STOPS: string[][] = [
  ['mizuki', 'graduation', 'bells', 'thugs', 'tazuna', 'demonBrothers', 'zabuza', 'treeClimbing', 'mistRogues', 'treasure1', 'rest1', 'haku'],
  ['writtenTest', 'grass', 'orochimaruForest', 'forest', 'rainTrio', 'preliminaries', 'kiba', 'toadSummon', 'treasure2', 'neji', 'kabutoSpy', 'invasion', 'rest2', 'gaara'],
  ['itachiKisame', 'rasenganTraining', 'rest4', 'tanzaku', 'kabuto'],
  ['hospital', 'sasukeLeft', 'soundAmbush', 'jirobo', 'treasure3', 'kidomaruTayuya', 'sakon', 'kimimaro', 'rest3', 'valley'],
];

/**
 * Save de antes da cronologia da v0.68.0: a História foi reordenada e ganhou cenas. A run volta na primeira parada nova
 * que ainda não tinha feito (a menor posição nova entre as paradas antigas que faltavam). Quem já passou do teste do
 * sino ganha a lição (a raiz do ramo Laços); se tinha comprado o nó, recebe o ponto de volta.
 */
export function withJourney(run: JRun): JRun {
  if (run.journey === 1) return run;
  const next: JRun = { ...run, journey: 1, talents: [...run.talents], flags: [...run.flags] };
  if (next.mode === 'canon') {
    const old = V067_STOPS[next.stageIndex];
    // Cada migração dá um passo: aqui, para a ordem da v0.69.0; a da v0.70.0 (`withMergedStops`) leva para a de hoje.
    const stops = V069_STOPS[next.stageIndex] ?? [];
    if (old) {
      const positions = old
        .slice(next.stopIndex)
        .map((id) => stops.indexOf(id))
        .filter((i) => i >= 0);
      next.stopIndex = positions.length ? Math.min(...positions) : Math.max(0, stops.length - 1);
    }
    const pastBells = next.stageIndex > 0 || V067_STOPS[0]!.indexOf('bells') < run.stopIndex;
    if (next.hero === 'naruto' && pastBells && !next.flags.includes('bellsLesson')) next.flags.push('bellsLesson');
  }
  if (next.talents.includes('tNeverGiveUp')) {
    next.talentPoints += 1;
    next.talents = next.talents.filter((t) => t !== 'tNeverGiveUp');
  }
  syncGrantedTalents(next, jornadaData);
  // A posição agora está na ordem da v0.69.0: o passo seguinte (paradas juntadas) ainda tem de rodar.
  delete next.merged;
  return next;
}

/** As paradas da História na v0.69.0, por arco: a migração da v0.70.0 lê a posição antiga pelo id. */
const V069_STOPS: string[][] = [
  ['sealScroll', 'mizuki', 'graduation', 'team7', 'bells', 'demonBrothers', 'tazuna', 'zabuza', 'treeClimbing', 'hakuForest', 'thugs', 'treasure1', 'rest1', 'haku', 'hakuFarewell'],
  ['writtenTest', 'grass', 'orochimaruForest', 'forest', 'rainTrio', 'leeGaara', 'kiba', 'hinataOintment', 'hinataNeji', 'preliminaries', 'toadSummon', 'treasure2', 'neji', 'invasion', 'rest2', 'gaara'],
  ['jiraiyaJourney', 'itachiKisame', 'rasengan1', 'rasengan2', 'tsunade', 'rest4', 'rasenganTraining', 'kabuto', 'sannin'],
  ['hospital', 'sasukeLeft', 'soundAmbush', 'jirobo', 'chojiStays', 'treasure3', 'nejiStays', 'shikamaruStays', 'kibaStays', 'kimimaro', 'rest3', 'valleyTalk', 'valley', 'returnKonoha'],
];
// Ordem em uso entre a junção das paradas e a revisão narrativa. Inclui as passagens com parada própria.
const PRE_REVIEW_STOPS: readonly string[][] = [
  ['sealScroll', 'mizuki', 'graduation', 'team7', 'bells', 'demonBrothers', 'tazuna', 'zabuza', 'treeClimbing', 'hakuForest', 'thugs', 'treasure1', 'rest1', 'haku', 'hakuFarewell'],
  ['writtenTest', 'grass', 'orochimaruForest', 'forest', 'rainTrio', 'leeGaara', 'kiba', 'hinataNeji', 'toadSummon', 'treasure2', 'neji', 'invasion', 'rest2', 'gaara', 'funeral'],
  ['itachiKisame', 'rasengan2', 'tsunade', 'rest4', 'rasenganTraining', 'kabuto', 'sannin', 'sasukeWakes'],
  ['hospital', 'sasukeLeft', 'soundAmbush', 'jirobo', 'chojiStays', 'treasure3', 'kibaStays', 'kimimaro', 'rest3', 'valleyTalk', 'valley', 'returnKonoha'],
];

/** Paradas que viraram etapa de outra na v0.70.0 (eventos em sequência na mesma parada): id antigo → parada e etapa. */
const MERGED_STOPS: Record<string, { stop: string; beat: number }> = {
  hinataOintment: { stop: 'hinataNeji', beat: 0 },
  hinataNeji: { stop: 'hinataNeji', beat: 1 },
  preliminaries: { stop: 'toadSummon', beat: 0 },
  toadSummon: { stop: 'toadSummon', beat: 1 },
  jiraiyaJourney: { stop: 'itachiKisame', beat: 0 },
  itachiKisame: { stop: 'itachiKisame', beat: 1 },
  rasengan1: { stop: 'rasengan2', beat: 0 },
  rasengan2: { stop: 'rasengan2', beat: 1 },
  nejiStays: { stop: 'kibaStays', beat: 0 },
  shikamaruStays: { stop: 'kibaStays', beat: 1 },
  kibaStays: { stop: 'kibaStays', beat: 2 },
};

/**
 * Save de antes da v0.70.0. As sequências de eventos viraram uma parada de etapas: a run volta na mesma cena, agora
 * como etapa da parada nova. Quem já passou da cena dos Sannin com a Bandana do Iruka recebe o Colar do Primeiro Hokage
 * (antes ele só saía, com sorte, na escolha do chefe), e quem já passou do Mizuki ganha o Mil Clones no moveset, se
 * houver vaga. O Kage Bunshin e o Mil Clones vêm dos marcos da campanha, sem nada a migrar.
 */
export function withMergedStops(run: JRun): JRun {
  if (run.merged === 1) return run;
  const next: JRun = { ...run, merged: 1, relics: [...run.relics], moveset: [...run.moveset] };
  if (next.mode !== 'canon') return next;
  const oldId = V069_STOPS[next.stageIndex]?.[next.stopIndex];
  const stops = PRE_REVIEW_STOPS[next.stageIndex] ?? [];
  delete next.storyRevision;
  if (oldId) {
    const to = MERGED_STOPS[oldId] ?? { stop: oldId, beat: 0 };
    const at = stops.indexOf(to.stop);
    if (at >= 0) {
      next.stopIndex = at;
      if (to.beat > 0) next.beat = to.beat;
    }
  }
  if (next.hero !== 'naruto') return next;
  const sannin = V069_STOPS.findIndex((arc) => arc.includes('sannin'));
  const pastSannin = run.stageIndex > sannin || (run.stageIndex === sannin && run.stopIndex > V069_STOPS[sannin]!.indexOf('sannin'));
  if (pastSannin) next.relics = next.relics.map((id) => (id === STARTER_RELICS[1] ? STARTER_EVOLVED : id));
  const pastMizuki = run.stageIndex > 0 || run.stopIndex > V069_STOPS[0]!.indexOf('mizuki');
  if (pastMizuki && !next.moveset.includes('jTajuuBunshin') && next.moveset.length < MOVESET_SIZE) next.moveset.push('jTajuuBunshin');
  return next;
}

const REVIEW_CONTINUATIONS: Readonly<Record<string, string>> = {
  treasure1: 'rest1',
  grass: 'orochimaruForest',
  leeGaara: 'kiba',
  rest2: 'gaara',
};

/** Converte o índice antigo pelo id e conserva o que já aconteceu antes da troca de ordem. */
function withStoryRevision(run: JRun): JRun {
  if (run.mode !== 'canon' || run.storyRevision || (run.campaign && run.campaign !== 'naruto')) return run;
  const stops = storyStages(run, jornadaData)[run.stageIndex]?.stops;
  const oldStops = PRE_REVIEW_STOPS[run.stageIndex];
  if (!oldStops || !stops) return run;
  const oldId = oldStops[run.stopIndex];
  if (!oldId) return run;
  const stopIndex = stops.findIndex((stop) => stop.id === (REVIEW_CONTINUATIONS[oldId] ?? oldId));
  if (stopIndex < 0) return run;
  const next: JRun = { ...run, storyRevision: 1, stopIndex };
  // Lee × Gaara já rendera sua escolha quando a aventura antiga chegou a Kiba ou à pomada.
  if (run.stageIndex === 1 && run.stopIndex > oldStops.indexOf('leeGaara') && !run.flags.includes('ev:leeGaara')) {
    next.flags = [...run.flags, 'ev:leeGaara'];
  }
  if (oldId === 'kabuto' && !run.learned.includes('jRasengan')) {
    next.learned = [...run.learned, 'jRasengan'];
  }
  // Um save parado no tesouro ou descanso ainda não recebeu a provisão que mudou para antes.
  const movedSupply = oldId === 'treasure1' || oldId === 'thugs' ? 'hakuForest' : oldId === 'rest2' ? 'invasion' : null;
  if (movedSupply) {
    next.bag = { ...run.bag };
    grantStorySupply(next, movedSupply, jornadaData);
  }
  return next;
}

/**
 * A árvore do Naruto como era na v0.70.0: o custo de cada nó pago (e de cada nível acima do 1), para devolver os pontos
 * quando a árvore foi refeita (v0.71.0). As raízes dadas pela história não custavam nada e ficam.
 */
const V070_TREE_COSTS: Record<string, { cost: number; rankCost?: number }> = {
  tMoreClones: { cost: 1 },
  tRendan: { cost: 2, rankCost: 1 },
  tCloneGuard: { cost: 2 },
  tCloneBlast: { cost: 2 },
  tTajuu: { cost: 3 },
  tShadowArmy: { cost: 3 },
  tPrankKing: { cost: 1 },
  tHarem: { cost: 2 },
  tSmokeBomb: { cost: 2 },
  tShadowShuriken: { cost: 2, rankCost: 1 },
  tAmbush: { cost: 2 },
  tTrickMaster: { cost: 3 },
  tTeam7: { cost: 2 },
  tWarCry: { cost: 2, rankCost: 1 },
  tProtectFriends: { cost: 2 },
  tNoOneLeft: { cost: 2 },
  tFutureHokage: { cost: 3 },
  tGamakichi: { cost: 2, rankCost: 1 },
  tGamatatsu: { cost: 2 },
  tToadContract: { cost: 2, rankCost: 2 },
  tToadBoss: { cost: 3 },
  tKyuubiCloak: { cost: 2 },
  tOneTail: { cost: 2 },
  tChakraBurst: { cost: 2, rankCost: 1 },
  tKyuubiFury: { cost: 3 },
  tRasenganMastery: { cost: 2 },
  tRasenganFocus: { cost: 2 },
  tRasenClone: { cost: 2, rankCost: 1 },
  tRasenganKyuubi: { cost: 3 },
};
/** Técnicas que esses talentos ensinavam: saem com eles e voltam quando o jogador escolher o talento de novo. */
const V070_TREE_TECHNIQUES = ['jRendan', 'jHarem', 'jSmokeBomb', 'jShadowShuriken', 'jWarCry', 'jReanimate', 'jKyuubiCloak', 'jOneTail', 'jChakraBurst', 'jRasenClone'];

/**
 * Save de antes da árvore refeita (v0.71.0): os ramos do Naruto mudaram de forma, de números e de regras, então todo
 * ponto gasto neles volta para ser distribuído de novo. As raízes da história ficam (o Rasengan guarda os níveis, que
 * não mudaram), e as técnicas aprendidas pela árvore saem até o talento ser escolhido de novo.
 */
export function withNewTree(run: JRun): JRun {
  if (run.tree071 === 1) return run;
  const next: JRun = { ...run, tree071: 1, talents: [...run.talents], talentRanks: { ...run.talentRanks } };
  if (next.hero !== 'naruto') return next;
  let refund = 0;
  for (const [id, old] of Object.entries(V070_TREE_COSTS)) {
    if (!next.talents.includes(id)) continue;
    refund += old.cost + (old.rankCost ?? 0) * ((next.talentRanks[id] ?? 1) - 1);
    next.talents = next.talents.filter((t) => t !== id);
    delete next.talentRanks[id];
  }
  if (!refund) return next;
  next.talentPoints += refund;
  next.learned = next.learned.filter((id) => !V070_TREE_TECHNIQUES.includes(id));
  next.moveset = next.moveset.filter((id) => !V070_TREE_TECHNIQUES.includes(id));
  syncGrantedTalents(next, jornadaData);
  if (!next.moveset.length) next.moveset = heroMovable(next, jornadaData).slice(0, MOVESET_SIZE);
  return next;
}

/**
 * Talentos do Comum que saíram com a árvore em raízes (docs/jornada/talentos.md#comum-campanha): o quarto nó de cada
 * ramo, que custava 2 pontos, e os núcleos do rascunho, que eram de graça.
 */
const ROOT_TREE_REMOVED: Readonly<Record<string, number>> = {
  tCNatureMastery: 2,
  tCArsenal: 2,
  tCReflexes: 2,
  tCCloneBlast: 2,
  tCFormation: 2,
  tCResilience: 2,
  tCoreElement: 0,
  tCoreTools: 0,
  tCoreLeaf: 0,
  tCoreClones: 0,
  tCoreTeam: 0,
  tCoreWill: 0,
};

const ROOT_CORE_TECHNIQUES = [
  { talent: 'tWireTrap', tech: 'jWireTrap' },
  { talent: 'tCHurricane', tech: 'jLeafHurricane' },
];

/**
 * Save de antes da árvore em raízes: a run perde o rascunho (o campo `draft`) e segue na árvore nova. Os talentos
 * comprados ficam; os que saíram somem, e os pontos pagos por eles voltam.
 */
export function withRootTree(run: JRun): JRun {
  const old = run as JRun & { draft?: unknown };
  const gone = run.talents.filter((id) => id in ROOT_TREE_REMOVED);
  // O preview anterior já apagava o núcleo. A compra do talento é a fonte dessas técnicas no Comum.
  const lost = new Set(run.mode === 'generic' && run.hero === 'commonNinja'
    ? ROOT_CORE_TECHNIQUES.filter(({ talent, tech }) =>
      !run.talents.includes(talent) && (run.learned.includes(tech) || run.moveset.includes(tech)),
    ).map(({ tech }) => tech)
    : []);
  if (old.draft === undefined && !gone.length && !lost.size) return run;
  const next: JRun & { draft?: unknown } = { ...old, talents: run.talents.filter((id) => !(id in ROOT_TREE_REMOVED)) };
  delete next.draft;
  next.talentPoints = run.talentPoints + gone.reduce((a, id) => a + ROOT_TREE_REMOVED[id]!, 0);
  if (lost.size) {
    next.learned = run.learned.filter((id) => !lost.has(id));
    next.moveset = run.moveset.filter((id) => !lost.has(id));
    if (run.moveset.length && !next.moveset.length) next.moveset = heroMovable(next, jornadaData).slice(0, MOVESET_SIZE);
  }
  return next;
}

/** Troca os ids de relíquia que mudaram (v0.43.0: iniciais novas e o Talismã da Vontade do Fogo). */
export const renameRelicIds = (ids: readonly string[]) => [...new Set(ids.map((id) => RELIC_RENAMES[id] ?? id))];

/** Sem dificuldade, os atalhos antigos da Campanha preferem o Aventureiro. */
export function loadJornada(storage: KeyValueStorage, mode: JRun['mode'], difficulty?: Difficulty): JRun | null {
  if (mode === 'generic' && !difficulty) {
    return loadJornada(storage, mode, 'adventurer') ?? loadJornada(storage, mode, 'expert');
  }
  try {
    const slot = mode === 'generic' && difficulty ? storage.getItem(CAMPAIGN_SAVE_KEYS[difficulty]) : null;
    // Uma chave vazia já foi limpa. Só uma chave ausente consulta o save antigo.
    const raw = slot ?? storage.getItem(JORNADA_SAVE_KEYS[mode]);
    if (!raw) return null;
    const run = JSON.parse(raw) as JRun;
    if (run?.version !== 1 || run.status !== 'inProgress' || typeof run.stageIndex !== 'number') return null;
    run.relics = renameRelicIds(run.relics ?? []);
    // Runs da História salvas antes da v0.35.1 não tinham a relíquia inicial (ou a sua evolução).
    const hasStarter = (run.mode ?? 'canon') !== 'canon' || STARTER_RELICS.some((id) => run.relics.includes(id)) || run.relics.includes(STARTER_EVOLVED);
    const relics = hasStarter ? run.relics : [STARTER_RELICS[(run.flags ?? []).includes('ev:graduation') ? 1 : 0]!, ...run.relics];
    // Runs de antes do Caminho Ninja (v0.36.0) são da História.
    const legacy = {
      mode: 'canon' as const,
      hero: 'naruto',
      classId: 'naruto',
      elements: {},
      secondElement: null,
      elementPick: 'fixed' as const,
      skin: null,
      supports: [],
      names: {},
      map: null,
      nodeId: null,
      path: [],
      bossPlan: [],
    };
    // Técnicas que saíram do jogo (o Quinto portão virou os Portões em níveis na v0.42.0) somem da run.
    const known = (ids: string[]) => ids.filter((id) => id in jTechniquesById);
    // Antes do modo infinito (v0.44.0) não havia ciclo nem o retrato das conquistas da árvore.
    const cycle = typeof run.cycle === 'number' ? run.cycle : 0;
    const unlocks = Array.isArray(run.unlocks) ? run.unlocks : [];
    // Antes dos dois caminhos, a run guardava uma das quatro dificuldades antigas: vira Aventureiro.
    const runDifficulty = knownDifficulty(run.difficulty) ?? 'adventurer';
    const loaded: JRun = { ...legacy, ...run, difficulty: runDifficulty, cycle, unlocks, learned: known(run.learned ?? []), moveset: known(run.moveset ?? []), cleared: run.cleared ?? [], relics, talentRanks: run.talentRanks ?? {} };
    if (loaded.mode !== mode || (mode === 'generic' && loaded.difficulty !== difficulty)) return null;
    const beforeReview = withMergedStops(withJourney(withCanonStory(inFourArcs(withoutShopStops(loaded, run.shopPurchases === undefined)))));
    // Só filtra o moveset depois de acertar a parada e restaurar as técnicas concedidas pela história.
    return withSilentNatures(withRootTree(withNewTree(withStoryRevision(beforeReview))));
  } catch {
    return null;
  }
}

/**
 * A loja deixou de ser parada (v0.50.0). Na História, o índice perde o mercador que saiu (quem estava nele segue para a
 * parada seguinte, que passa a ter esse índice). No mapa, quem estava num nó de mercador o dá por feito, e os que faltam
 * viram luta.
 */
function withoutShopStops(run: JRun, old: boolean): JRun {
  const next: JRun = { ...run, shop: run.shop ?? null, shopPurchases: run.shopPurchases ?? 0 };
  if (!old) return next;
  if (next.mode !== 'generic') {
    const at = OLD_SHOP_STOPS[next.stageIndex] ?? Infinity;
    return next.stopIndex > at ? { ...next, stopIndex: next.stopIndex - 1 } : next;
  }
  if (!next.map) return next;
  const isShop = (kind: string) => kind === 'shop';
  const current = next.map.nodes.find((n) => n.id === next.nodeId);
  const left = current && isShop(current.kind);
  return {
    ...next,
    map: { ...next.map, nodes: next.map.nodes.map((n) => (isShop(n.kind) ? { ...n, kind: 'fight' as const } : n)) },
    ...(left ? { nodeId: null, path: [...next.path, current.id], stopIndex: next.stopIndex + 1 } : {}),
  };
}

/**
 * O 3º estágio da História virou dois arcos (v0.58.0). Quem estava nele vai para a mesma parada, achada pelo id, no Sannin
 * ou no Vale do Fim.
 */
function inFourArcs(run: JRun): JRun {
  if (run.mode === 'generic' || run.storyArcs === STORY_ARCS) return { ...run, storyArcs: run.mode === 'generic' ? run.storyArcs : STORY_ARCS };
  const next: JRun = { ...run, storyArcs: STORY_ARCS };
  if (run.stageIndex < 2) return next;
  const id = OLD_RETRIEVAL_STOPS[Math.min(run.stopIndex, OLD_RETRIEVAL_STOPS.length - 1)]!;
  // Cada migração dá um passo: aqui, para a ordem da v0.67.0; a da v0.68.0 (`withJourney`) leva para a de hoje.
  for (let stageIndex = 2; stageIndex < V067_STOPS.length; stageIndex++) {
    const stopIndex = V067_STOPS[stageIndex]!.indexOf(id);
    if (stopIndex >= 0) return { ...next, stageIndex, stopIndex };
  }
  return next;
}

/**
 * Fichas sem ninjutsu elemental (Hyuuga; o Prodígio não tem natureza desde a v0.87.1) têm natureza silenciosa (v0.59.0): conta na vantagem, mas não dá
 * técnica. Saves de antes não a tinham, e até a v0.59.1 o carregamento a zerava: quem está sem recebe a da seed, a mesma
 * de uma run nova. O moveset perde a técnica elemental que essas fichas não usam (saves de antes da v0.43.0).
 */
function withSilentNatures(saved: JRun): JRun {
  // O Prodígio não tem natureza (v0.87.1): saves de antes a perdem.
  const run = jornadaData.characters[saved.hero]?.noNature && saved.elements[saved.hero] ? { ...saved, elements: { ...saved.elements, [saved.hero]: null } } : saved;
  const restored = silentNatures(run, jornadaData);
  const missing = Object.keys(restored).filter((id) => !run.elements[id]);
  const next = missing.length ? { ...run, elements: { ...run.elements, ...Object.fromEntries(missing.map((id) => [id, restored[id]!])) } } : run;
  const movable = heroMovable(next, jornadaData);
  const moveset = next.moveset.filter((id) => movable.includes(id));
  if (moveset.length === next.moveset.length) return next;
  return { ...next, moveset: moveset.length ? moveset : movable.slice(0, MOVESET_SIZE) };
}

/**
 * Grava a run no save dela; a que terminou apaga só esse save. `false`: o aparelho não guardou (cheio ou bloqueado)
 * e a run segue só na memória: a interface avisa.
 */
export function saveJornada(storage: KeyValueStorage, run: JRun): boolean {
  try {
    const key = run.mode === 'generic' ? CAMPAIGN_SAVE_KEYS[run.difficulty] : JORNADA_SAVE_KEYS.canon;
    storage.setItem(key, run.status === 'inProgress' ? JSON.stringify(run) : '');
    return true;
  } catch {
    return false;
  }
}

export function clearJornada(storage: KeyValueStorage, mode: JRun['mode'], difficulty?: Difficulty): void {
  try {
    if (mode === 'generic') {
      const keys = difficulty ? [CAMPAIGN_SAVE_KEYS[difficulty]] : Object.values(CAMPAIGN_SAVE_KEYS);
      for (const key of keys) storage.setItem(key, '');
    } else {
      storage.setItem(JORNADA_SAVE_KEYS.canon, '');
    }
  } catch {
    /* conveniência */
  }
}
