import type { StageDef } from '../../core/jornada/trail';

// História do Naruto (docs/jornada/cronologia.md): a jornada dele, na ordem do mangá. Entra o que o Naruto vive,
// presencia ou descobre; luta de outros personagens vira cena presenciada (evento sem escolha). Linear, sem escolha de
// caminho. Os roteiros das lutas (falas, formas, fases) seguem docs/jornada/roteiro.md.
// Regra dos roteiros (v0.70.0): a fala de abertura pode vir sozinha; toda interrupção no meio da luta muda algo nela.
// Paradas com `then` abrem os eventos em sequência, sem voltar à trilha; o id é o do último evento (os marcos da
// campanha apontam para ele).

export const stages: StageDef[] = [
  {
    id: 'waves',
    team: ['sasuke', 'sakura'],
    scene: 'forest',
    stops: [
      { kind: 'event', id: 'sealScroll', scene: 'konoha', event: 'sealScroll' },
      // Mizuki: o Iruka se joga na frente da Fūma Shuriken; o Naruto responde com centenas de clones.
      {
        kind: 'story',
        id: 'mizuki',
        scene: 'konoha',
        enemies: ['mizuki'],
        team: [],
        script: [
          { when: { on: 'start' }, do: [{ do: 'say', who: 'mizuki', line: 'mizukiStart' }, { do: 'enter', who: 'iruka' }] },
          {
            when: { on: 'hpBelow', who: 'mizuki', pct: 0.6 },
            do: [
              { do: 'say', who: 'mizuki', line: 'mizukiShuriken' },
              { do: 'knock', who: 'iruka' },
              { do: 'say', who: 'iruka', line: 'irukaShield', art: 'iruka-shuriken' },
              { do: 'say', who: 'naruto', line: 'mizukiClones' },
              { do: 'form', who: 'naruto', form: 'massClones' },
            ],
          },
        ],
      },
      { kind: 'event', id: 'graduation', scene: 'konoha', event: 'graduation' },
      { kind: 'event', id: 'team7', scene: 'konoha', event: 'team7' },
      // Teste do sino: derrota inevitável, em campo. O Kakashi derruba um por vez; a lição libera a raiz do ramo Laços.
      {
        kind: 'story',
        id: 'bells',
        art: 'sino',
        scene: 'konoha',
        enemies: ['kakashi'],
        inevitableLoss: true,
        script: [
          { when: { on: 'start' }, do: [{ do: 'say', who: 'kakashi', line: 'bellsStart' }, { do: 'flag', id: 'bellsLesson' }] },
          { when: { on: 'hpBelow', who: 'kakashi', pct: 0.75 }, do: [{ do: 'say', who: 'kakashi', line: 'bellsSakura' }, { do: 'knock', who: 'sakura' }] },
          { when: { on: 'hpBelow', who: 'kakashi', pct: 0.5 }, do: [{ do: 'say', who: 'kakashi', line: 'bellsSasuke' }, { do: 'knock', who: 'sasuke' }] },
          {
            when: { on: 'hpBelow', who: 'kakashi', pct: 0.25 },
            do: [{ do: 'say', who: 'kakashi', line: 'bellsNaruto' }, { do: 'knock', who: 'naruto' }, { do: 'end', status: 'lost' }],
          },
          { when: { on: 'round', round: 5 }, do: [{ do: 'say', who: 'kakashi', line: 'bellsTime' }, { do: 'end', status: 'lost' }] },
        ],
      },
      { kind: 'elite', id: 'demonBrothers', enemies: ['gozu', 'meizu'] },
      { kind: 'event', id: 'tazuna', event: 'tazuna' },
      // Zabuza: some na névoa na abertura; o Kakashi preso na Prisão de Água é solto e entra; a Sakura sai com o Tazuna.
      {
        kind: 'elite',
        id: 'zabuza',
        art: 'zabuza',
        enemies: ['zabuza'],
        script: [
          { when: { on: 'start' }, do: [{ do: 'say', who: 'zabuza', line: 'zabuzaStart' }, { do: 'boost', who: 'zabuza', tech: 'jeHiddenMist' }] },
          {
            when: { on: 'hpBelow', who: 'zabuza', pct: 0.6 },
            do: [
              { do: 'say', who: 'sakura', line: 'zabuzaSakura' },
              { do: 'replace', who: 'sakura', with: 'kakashiAlly' },
              { do: 'say', who: 'kakashiAlly', line: 'zabuzaKakashi' },
            ],
          },
        ],
      },
      { kind: 'event', id: 'treeClimbing', event: 'treeClimbing', extra: 'treeTrainingAfter' },
      { kind: 'event', id: 'hakuForest', event: 'hakuForest' },
      // Os capangas do Gatō atacam a casa do Tazuna; a besta do Inari tira um deles do começo da luta.
      {
        kind: 'fight',
        id: 'thugs',
        extra: 'inari',
        enemies: ['gatoThug', 'gatoThug', 'gatoThug'],
        script: [{ when: { on: 'start' }, do: [{ do: 'say', who: 'narrator', line: 'thugsInari' }, { do: 'effect', who: 'gatoThug', effect: 'stun', turns: 2 }] }],
      },
      { kind: 'treasure', id: 'treasure1' },
      { kind: 'rest', id: 'rest1' },
      // Ponte: o Sharingan do Sasuke, o Sasuke cai, a Kyuubi; o Haku se sacrifica e chegam os mercenários do Gatō.
      {
        kind: 'boss',
        id: 'haku',
        enemies: ['haku'],
        team: ['sasuke'],
        script: [
          { when: { on: 'start' }, do: [{ do: 'say', who: 'haku', line: 'hakuStart' }, { do: 'boost', who: 'haku', tech: 'jeMirrorStep' }] },
          { when: { on: 'hpBelow', who: 'haku', pct: 0.75 }, do: [{ do: 'say', who: 'sasuke', line: 'hakuSharingan' }, { do: 'form', who: 'sasuke', form: 'sharingan' }] },
          // Se o Sasuke ainda estiver de pé, ele se joga na frente do Naruto; se já caiu, a regra seguinte já disparou.
          { when: { on: 'hpBelow', who: 'haku', pct: 0.55 }, do: [{ do: 'knock', who: 'sasuke' }] },
          {
            when: { on: 'down', who: 'sasuke' },
            do: [
              { do: 'say', who: 'sasuke', line: 'hakuSasuke' },
              { do: 'say', who: 'naruto', line: 'hakuRage' },
              { do: 'form', who: 'naruto', form: 'kyuubi' },
              { do: 'flag', id: 'kyuubiAwakened' },
            ],
          },
          {
            when: { on: 'hpBelow', who: 'haku', pct: 0.2 },
            do: [
              { do: 'say', who: 'naruto', line: 'hakuMask' },
              { do: 'say', who: 'narrator', line: 'hakuSacrifice' },
              { do: 'replace', who: 'haku', with: 'gatoMerc' },
              { do: 'enter', who: 'gatoMerc' },
              { do: 'enter', who: 'gatoMerc' },
              { do: 'say', who: 'narrator', line: 'gatoArrives' },
            ],
          },
        ],
      },
      { kind: 'event', id: 'hakuFarewell', event: 'hakuFarewell' },
    ],
    chapters: [
      { id: 'bandana', stops: 5 },
      { id: 'wavesRoad', stops: 6 },
      { id: 'bridge', stops: 4 },
    ],
  },
  {
    id: 'exam',
    team: ['sasuke', 'sakura'],
    scene: 'arena',
    stops: [
      { kind: 'event', id: 'writtenTest', event: 'writtenTest' },
      { kind: 'fight', id: 'grass', art: 'floresta-morte', scene: 'deathForest', enemies: ['grassNinja', 'grassNinja'] },
      // Orochimaru na Floresta da Morte: resistir; o Sasuke sai com o selo amaldiçoado.
      {
        kind: 'story',
        id: 'orochimaruForest',
        scene: 'deathForest',
        enemies: ['orochimaru'],
        win: { kind: 'survive', rounds: 4, target: 'orochimaru', pct: 0.8 },
        script: [
          { when: { on: 'start' }, do: [{ do: 'say', who: 'orochimaru', line: 'orochiStart' }, { do: 'flag', id: 'curseMark' }] },
          // A mordida do selo: o Sasuke fica fora da luta por dois turnos.
          { when: { on: 'round', round: 2 }, do: [{ do: 'say', who: 'orochimaru', line: 'orochiMark' }, { do: 'effect', who: 'sasuke', effect: 'stun', turns: 2 }] },
          { when: { on: 'hpBelow', who: 'naruto', pct: 0.5 }, do: [{ do: 'say', who: 'naruto', line: 'orochiNaruto' }, { do: 'form', who: 'naruto', form: 'kyuubiBrief' }] },
        ],
      },
      // Trio do Som: o selo do Sasuke desperta quando ele se fere.
      {
        kind: 'story',
        id: 'forest',
        scene: 'deathForest',
        enemies: ['dosu', 'zaku', 'kin'],
        script: [
          {
            when: { on: 'hpBelow', who: 'sasuke', pct: 0.5 },
            if: { flag: 'curseMark' },
            do: [{ do: 'say', who: 'sasuke', line: 'forestCurse' }, { do: 'form', who: 'sasuke', form: 'curseMark' }],
          },
        ],
      },
      { kind: 'elite', id: 'rainTrio', scene: 'deathForest', enemies: ['rainNinja', 'rainNinja', 'rainNinja'] },
      { kind: 'event', id: 'leeGaara', event: 'leeGaara' },
      { kind: 'story', id: 'kiba', enemies: ['kiba', 'akamaru'], team: [] },
      // As preliminares (a pomada e a luta da Hinata) e o mês de treino (Ebisu ou hospital, depois o Jiraiya).
      { kind: 'event', id: 'hinataNeji', event: 'hinataOintment', then: ['hinataNeji'] },
      { kind: 'event', id: 'toadSummon', event: 'preliminaries', then: ['toadSummon'], extra: 'sasukeChidori' },
      { kind: 'treasure', id: 'treasure2' },
      // Neji fecha os pontos de chakra; o Naruto pede o chakra da Kyuubi. A promessa à Hinata dá determinação.
      {
        kind: 'story',
        id: 'neji',
        art: 'arena-dia',
        extra: 'shikamaruTemari',
        enemies: ['neji'],
        team: [],
        script: [
          { when: { on: 'start' }, do: [{ do: 'say', who: 'neji', line: 'nejiStart' }] },
          // As 64 palmas fecham os pontos de chakra: dois turnos só de taijutsu.
          { when: { on: 'round', round: 2 }, do: [{ do: 'say', who: 'neji', line: 'nejiPalms' }, { do: 'effect', who: 'naruto', effect: 'chakraBlock', turns: 2 }] },
          { when: { on: 'start' }, if: { flag: 'promessaNeji' }, do: [{ do: 'say', who: 'naruto', line: 'nejiPromise' }, { do: 'form', who: 'naruto', form: 'resolve' }] },
          { when: { on: 'hpBelow', who: 'naruto', pct: 0.4 }, do: [{ do: 'say', who: 'naruto', line: 'nejiKyuubi' }, { do: 'form', who: 'naruto', form: 'kyuubiBrief' }] },
        ],
      },
      { kind: 'fight', id: 'invasion', scene: 'konoha', enemies: ['soundNinja', 'soundNinja', 'grassNinja'] },
      { kind: 'rest', id: 'rest2', scene: 'konoha' },
      // Gaara em três fases: Gaara, Shukaku contra o Gamabunta (com a Kyuubi), e o Gaara exausto depois da cabeçada.
      // Com o Shukaku a 50%, o Gamabunta vira raposa e o segura; o jogador dá a cabeçada (`jHeadbutt`) que acorda o
      // Gaara. Sem a cabeçada, a 15% a cena acontece sozinha.
      {
        kind: 'boss',
        id: 'gaara',
        art: 'shukaku',
        enemies: ['gaara'],
        team: [],
        script: [
          { when: { on: 'start' }, do: [{ do: 'say', who: 'gaara', line: 'gaaraStart' }] },
          { when: { on: 'start' }, if: { flag: 'viuGaara' }, do: [{ do: 'say', who: 'naruto', line: 'gaaraLee' }, { do: 'boost', who: 'naruto', tech: 'jReadSand' }] },
          {
            when: { on: 'hpBelow', who: 'gaara', pct: 0.4 },
            do: [
              { do: 'say', who: 'gaara', line: 'gaaraShukaku' },
              { do: 'replace', who: 'gaara', with: 'shukaku' },
              { do: 'say', who: 'naruto', line: 'gaaraSummon' },
              { do: 'enter', who: 'gamabuntaAlly' },
              { do: 'form', who: 'naruto', form: 'kyuubi' },
            ],
          },
          {
            when: { on: 'hpBelow', who: 'shukaku', pct: 0.5 },
            do: [
              { do: 'say', who: 'gamabuntaAlly', line: 'gaaraHenge' },
              { do: 'form', who: 'gamabuntaAlly', form: 'foxHenge' },
              { do: 'effect', who: 'shukaku', effect: 'stun', turns: 2 },
              { do: 'teach', who: 'naruto', tech: 'jHeadbutt' },
            ],
          },
          {
            when: { on: 'tech', tech: 'jHeadbutt', who: 'naruto' },
            ifNot: { flag: 'gaaraAwake' },
            do: [
              { do: 'say', who: 'naruto', line: 'gaaraWake' },
              { do: 'flag', id: 'gaaraAwake' },
              { do: 'replace', who: 'shukaku', with: 'gaaraWeak' },
              { do: 'leave', who: 'gamabuntaAlly' },
            ],
          },
          {
            when: { on: 'hpBelow', who: 'shukaku', pct: 0.15 },
            ifNot: { flag: 'gaaraAwake' },
            do: [
              { do: 'say', who: 'narrator', line: 'gaaraHeadbutt' },
              { do: 'flag', id: 'gaaraAwake' },
              { do: 'replace', who: 'shukaku', with: 'gaaraWeak' },
              { do: 'leave', who: 'gamabuntaAlly' },
            ],
          },
          { when: { on: 'down', who: 'gaaraWeak' }, do: [{ do: 'say', who: 'naruto', line: 'gaaraBonds' }] },
        ],
      },
      // Passagem: o funeral do Terceiro Hokage, depois da invasão.
      { kind: 'event', id: 'funeral', scene: 'konoha', event: 'funeral' },
    ],
    chapters: [
      { id: 'forest', stops: 6 },
      { id: 'preliminaries', stops: 4 },
      { id: 'invasion', stops: 5 },
    ],
  },
  {
    id: 'sannin',
    // A busca pela Tsunade com o Jiraiya (vol. 16 a 19): o treino do Rasengan em três etapas, a Tsunade e o Kabuto.
    team: ['jiraiya'],
    scene: 'forest',
    stops: [
      { kind: 'event', id: 'itachiKisame', scene: 'konoha', event: 'jiraiyaJourney', then: ['itachiKisame'] },
      { kind: 'event', id: 'rasengan2', event: 'rasengan1', then: ['rasengan2'] },
      { kind: 'event', id: 'tsunade', event: 'tsunade' },
      { kind: 'rest', id: 'rest4' },
      { kind: 'event', id: 'rasenganTraining', event: 'rasenganTraining' },
      // Kabuto: só o Rasengan o derruba (finalizador); o Naruto termina exausto.
      {
        kind: 'boss',
        id: 'kabuto',
        enemies: ['kabuto'],
        team: [],
        win: { kind: 'finisher', target: 'kabuto', technique: 'jRasengan' },
        script: [
          { when: { on: 'start' }, do: [{ do: 'say', who: 'kabuto', line: 'kabutoStart' }] },
          { when: { on: 'hpBelow', who: 'kabuto', pct: 0.25 }, do: [{ do: 'say', who: 'kabuto', line: 'kabutoHeal' }, { do: 'heal', who: 'kabuto', pct: 0.15 }] },
          // O primeiro Rasengan pega o Kabuto de surpresa: dois turnos atordoado.
          { when: { on: 'tech', tech: 'jRasengan', who: 'naruto' }, do: [{ do: 'say', who: 'naruto', line: 'kabutoRasengan' }, { do: 'effect', who: 'kabuto', effect: 'stun', turns: 2 }] },
          { when: { on: 'down', who: 'kabuto' }, do: [{ do: 'say', who: 'narrator', line: 'kabutoExhausted' }] },
        ],
      },
      { kind: 'event', id: 'sannin', event: 'sannin' },
      // Passagem: o Sasuke acorda no hospital. Fica no fim do arco para não mexer no índice das runs salvas.
      { kind: 'event', id: 'sasukeWakes', scene: 'konoha', event: 'sasukeWakes' },
    ],
    chapters: [
      { id: 'jiraiyaRoad', stops: 4 },
      { id: 'bet', stops: 4 },
    ],
  },
  {
    id: 'retrieval',
    // Vale do Fim: do hospital ao Vale. A equipe de resgate se separa: cada amigo fica para trás contra um do Quarteto.
    team: ['shikamaru', 'choji'],
    scene: 'valley',
    stops: [
      {
        kind: 'story',
        id: 'hospital',
        art: 'telhado',
        scene: 'konoha',
        enemies: ['sasukeHospital'],
        team: [],
        win: { kind: 'survive', rounds: 5, target: 'sasukeHospital', pct: 0.5 },
        script: [{ when: { on: 'start' }, do: [{ do: 'say', who: 'sasukeHospital', line: 'hospitalStart' }] }],
      },
      { kind: 'event', id: 'sasukeLeft', scene: 'konoha', event: 'sasukeLeft' },
      { kind: 'fight', id: 'soundAmbush', art: 'resgate', enemies: ['soundNinja', 'snake', 'soundNinja'], team: ['shikamaru', 'kibaAlly'] },
      { kind: 'elite', id: 'jirobo', enemies: ['jirobo'], team: ['choji', 'shikamaru'] },
      { kind: 'event', id: 'chojiStays', event: 'chojiStays', extra: 'chojiJirobo' },
      { kind: 'treasure', id: 'treasure3' },
      // Um a um: o Neji, o Shikamaru e o Kiba ficam para trás, em sequência.
      { kind: 'event', id: 'kibaStays', event: 'nejiStays', then: ['shikamaruStays', 'kibaStays'], extra: 'nejiKidomaru' },
      // Kimimaro: o Naruto luta sozinho até o Lee chegar e mandá-lo seguir atrás do Sasuke.
      {
        kind: 'story',
        id: 'kimimaro',
        enemies: ['kimimaro'],
        team: [],
        script: [
          { when: { on: 'start' }, do: [{ do: 'say', who: 'kimimaro', line: 'kimimaroStart' }] },
          { when: { on: 'round', round: 4 }, do: [{ do: 'say', who: 'lee', line: 'kimimaroLee' }, { do: 'say', who: 'narrator', line: 'kimimaroGo' }, { do: 'end', status: 'won' }] },
          { when: { on: 'hpBelow', who: 'kimimaro', pct: 0.5 }, do: [{ do: 'say', who: 'lee', line: 'kimimaroLee' }, { do: 'say', who: 'narrator', line: 'kimimaroGo' }, { do: 'end', status: 'won' }] },
        ],
      },
      { kind: 'rest', id: 'rest3' },
      // O Gaara salva o Lee (passagem) abre a parada, antes da conversa no vale: o id da parada não muda (saves).
      { kind: 'event', id: 'valleyTalk', scene: 'valleyEnd', event: 'gaaraSavesLee', then: ['valleyTalk'] },
      // Vale do Fim: selo nível 2 contra o manto de uma cauda; no fim, o choque e o Sasuke parte.
      {
        kind: 'boss',
        id: 'valley',
        art: 'vale',
        scene: 'valleyEnd',
        enemies: ['sasukeFinal'],
        team: [],
        script: [
          { when: { on: 'start' }, do: [{ do: 'say', who: 'sasukeFinal', line: 'valleyStart' }] },
          { when: { on: 'start' }, if: { flag: 'valleyFriend' }, do: [{ do: 'form', who: 'naruto', form: 'resolve' }] },
          { when: { on: 'hpBelow', who: 'sasukeFinal', pct: 0.6 }, do: [{ do: 'say', who: 'sasukeFinal', line: 'valleyCurse' }, { do: 'form', who: 'sasukeFinal', form: 'curseMark2' }] },
          { when: { on: 'hpBelow', who: 'naruto', pct: 0.6 }, if: { flag: 'valleyForce' }, do: [{ do: 'say', who: 'naruto', line: 'valleyKyuubi' }, { do: 'form', who: 'naruto', form: 'oneTail' }] },
          { when: { on: 'hpBelow', who: 'naruto', pct: 0.45 }, ifNot: { flag: 'valleyForce' }, do: [{ do: 'say', who: 'naruto', line: 'valleyKyuubi' }, { do: 'form', who: 'naruto', form: 'oneTail' }] },
          {
            when: { on: 'hpBelow', who: 'sasukeFinal', pct: 0.2 },
            do: [
              { do: 'say', who: 'naruto', line: 'valleyRasengan' },
              { do: 'say', who: 'sasukeFinal', line: 'valleyChidori' },
              { do: 'say', who: 'narrator', line: 'valleyEnd' },
              { do: 'end', status: 'won' },
            ],
          },
        ],
      },
      { kind: 'event', id: 'returnKonoha', scene: 'konoha', event: 'returnKonoha' },
    ],
    chapters: [
      { id: 'sasukeGone', stops: 5 },
      { id: 'oneByOne', stops: 4 },
      { id: 'valley', stops: 3 },
    ],
  },
];
