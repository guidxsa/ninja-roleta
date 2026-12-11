# Contrato visual: Run da História

Herda a [Base](../visual.md). Vale para a run da História: a trilha dos arcos, as cenas e as paradas. A luta tem contrato próprio ([Combate](combate.md)). A trilha, o HUD, a loja e o fim da run são peças comuns com a Campanha ([Base](../visual.md#cartões-e-peças-comuns-das-runs)); o layout da trilha no desktop está no contrato da [Campanha](run-campanha.md#trilha-história). A **Ficha da equipe** (abas da equipe e as páginas Técnicas, Talentos e Bolsa) é a mesma da Campanha ([Ficha da equipe](run-campanha.md#ficha-da-equipe)).

> A prancha, a abertura do capítulo e as cenas de evento e passagem usam chumbo e requadro de mangá. O pergaminho e as tiras de papel ainda aparecem nos painéis auxiliares da trilha, no descanso e nas cenas de resultado.

## Resumo

| | |
|---|---|
| **Finalidade** | Viver a história do Naruto: cada parada é um momento da obra, com quem estava lá |
| **Modo (Impeccable)** | *Experience* nas cenas; *Operate* na trilha |
| **Identidade** | O requadro de mangá em nanquim, a placa de chumbo com o selo do momento e a arte de cada arco |
| **Herda da Base** | Materiais, tipografia, movimento (carimbo, pincelada, faixa "O que mudou"), faixas de tela |
| **Pode quebrar** | Os picos usam o carimbo grande e o título em letreiro |
| **Código** | `prototype/jornada/scene.ts`, `prototype/jornada/index.ts` (trilha e paradas), `prototype/art.ts` (`arcMedia`, `hasOwnPortrait`); estilos `jornada-scene.css`, `jornada.css`, `scenes.css`, `shinobi/jornada-cena.css`, `shinobi/jornada-titulo.css` |
| **Cenários** | `jornada.trail:prancha`, `jornada.trail:late`, `jornada.chapter`, `jornada.event:panels`, `jornada.event`, `jornada.passage`, `jornada.extra`, `jornada.rest`, `jornada.treasure`, `jornada.story-relic*`, `jornada.notice`, `jornada.end` |

**Peças que são contrato com o código**: `.jstaged`, `.jstage-bg`, `.jc-peak`, `data-arc`, os `data-choice` das opções.

## Prancha

A trilha da História é a **prancha do capítulo** ([capítulos](../jornada/historia.md#capítulos)): um quadro por parada do capítulo atual, no lugar da lista do arco.

- No alto, o selo com o número do arco, o nome do capítulo e "Capítulo n de 11".
- O **quadro atual** vem primeiro, ocupa toda a largura útil e tem filete dourado. A arte aparece inteira em 3:2, com o nome e o tipo numa faixa de chumbo abaixo.
- Os **vividos** são quadros menores, com a arte inteira e o nome fora dela. No celular, cada parada tem sua linha e o quadro vivido usa uma miniatura ao lado do nome. Em telas mais largas, a grade reúne os vividos na mesma linha.
- Uma medianiz fina separa os quadros. A faixa **Ver quadro extra** (`.jextras`) fecha a prancha com um botão por quadro extra das paradas já vividas do arco, mesmo de capítulos anteriores.
- Os **próximos** mostram só o ícone e o tipo; o nome fica para o leitor de tela, para a trilha não entregar o que vem.
- No desktop, as colunas auxiliares cedem espaço à prancha. A ação de seguir fica na coluna da direita nas telas largas e, no celular, fica presa no pé da tela.
- **Abertura do capítulo** (`.jchapter`): a arte da primeira parada ocupa um requadro inteiro, com a arte do arco quando a vaga está vazia. O número do capítulo, o arco, o nome e a narração ocupam uma placa de chumbo à parte. No desktop, a placa e o Começar ficam ao lado da arte. Na composição vertical, a placa vem abaixo e o Começar fica no pé.

**Contrato com o código**: `.jprancha`, `.jstop` com `done`, `here` e `next`, `.jstop-extra` e o `data-choice="extra:<id>"`, `.jchapter` e `data-chapter`.

## Trilha dos arcos (antes dos capítulos)

- O painel da trilha mostra a **arte do arco atual** no lugar do cenário desenhado. No desktop, a lista de paradas fica numa célula estreita (rola por dentro) e a arte na célula ao lado, com a maior parte da largura e a borda de tinta. No celular e no tablet, a arte vai no alto do painel.
- Cada parada mostra o ícone e o nome; o tipo (evento, elite, luta) sai da vista e fica para o leitor de tela.
- O número e o nome do arco vão em selo e letra de mão, dentro da arte. Sem arte, volta o cenário do local.
- O foco de cada arte (onde estão os rostos) vem do `SCENE_ART`.

## Cena narrativa

Eventos, passagens e quadros extras usam a tela de cena (`prototype/jornada/scene.ts`) com arte e leitura em células próprias.

- **Quadro**: a arte aparece inteira num requadro 3:2, com borda de nanquim e canto em diagonal. Só **quem está em cena** ocupa o canto da arte, identificado pelo nome em uma placa pequena. A vaga vazia usa a arte do arco ou o cenário em nanquim. O Time 7 usa a pintura do telhado quando a cena não tem arte de vaga.
- **Quadros de abertura** (`.jpanel`): a mesma tela da cena, com "Quadro n de t" junto do título e o botão "Próximo quadro" no rodapé. O quadro principal traz a escolha. No Instantâneo e com menos movimento, as linhas são lidas na placa do quadro principal (`.jc-lead`). Quadro extra: `.jextra`, com o selo de passagem.
- **Placa de leitura**: título em fonte de HUD, narração em fonte de corpo e selo do momento no canto. As opções ficam em chumbo com filete de laca. A escolhida leva o carimbo 道.
- **Desktop**: o requadro ocupa a coluna maior e a placa e as ações ocupam a coluna de leitura. No celular e no tablet em pé, vêm primeiro a arte, depois a placa e as ações presas no pé.

Vitória, lição, estágio concluído, ciclo, relíquia e fim usam a composição de resultado da mesma tela.

- **Pergaminho**: o título em letra de mão, o texto e um **selo** no canto com o tipo do momento: 話 presenciado, 縁 narrativo, 修 treino ou lição, 勝 vitória, 巻 estágio, 宝 relíquia, 火 Vontade do Fogo, 道 ciclo, 謎 desconhecido.
- **Vitória e lição**: as linhas entram uma a uma; na lição, quem está em cena é quem a deu, e a primeira linha lê como fala.
- **Picos** (vitória, estágio concluído, ciclo novo e fim da run): o selo vira **carimbo grande** (96 a 128px), batido no alto do pergaminho, e o título vai em letreiro (`.jc-peak`). Os outros momentos mantêm o selo pequeno no canto.
- **Desktop**: a arte ocupa o palco inteiro (até 1560px, na altura da janela), com a leitura centrada à frente e quem está em cena na margem. Quando o conteúdo passa da altura, o palco cresce e a página rola.
- **Celular e tablet em pé**: o quadro com a arte fica no alto, seguido pelo pergaminho e pelas ações.
- **Paradas e recompensas no desktop**: descanso, tesouro, relíquia de história e escolha da relíquia do chefe usam o mesmo palco. Ao fundo vai a arte do arco atual, escurecida por igual em 35%, com vinheta apenas nas bordas (`.jstage-bg.jstage-arc` em `.jstaged`). A alternativa é o cenário desenhado do local. O conteúdo fica centrado na frente, com títulos e avisos sobre papel próprio. No celular, essas paradas usam o fundo grafite.
- **Tesouro**: usa o mesmo [baú de uma relíquia](run-campanha.md#baú-da-relíquia) da Campanha.
- **Descanso**: as duas escolhas (Descansar e Treinar) vêm primeiro, como tiras de papel com o filete vermelho, no estilo das opções da cena. A equipe fica embaixo, para conferir.
- **Abertura do Time 7**: a placa do arco (`.chapter-banner`) traz o número no selo e o nome em fonte de HUD. Kakashi aparece no canto do quadro do telhado. A pintura é uma vista contínua da vila, com um só sol e o símbolo da Folha no prédio à esquerda.
- **Fim da run**: usa a composição do [relatório de missão](../visual.md#cartões-e-peças-comuns-das-runs).

### Quem aparece na cena

**A cena nunca usa o rosto de outro personagem no lugar de alguém, nem o ninja genérico.** Quem não tem retrato próprio aparece só com o nome até existir um. Pôr uma imagem em `public/img/jornada/<id>` resolve o caso sem mudar código (`hasOwnPortrait` em `prototype/art.ts`). O corte de quadro da luta segue a mesma regra ([Combate](combate.md#fala-na-luta)).

| Situação | Personagens | Na cena |
|---|---|---|
| **Retrato próprio** | Todos os nomeados com retrato: Naruto (e as formas da Kyuubi e de uma cauda), Sasuke (Sharingan, marca da maldição, hospital, Vale do Fim e nível 2), Sakura, Kakashi (e o Sharingan à mostra), Iruka, Neji (e o Byakugan), Lee, Shikamaru, Chōji, Kiba, Akamaru, Jiraiya, Tsunade, Hinata; Mizuki, Zabuza (com e sem as faixas), Haku (com a máscara, sem ela e de quimono na floresta), Gōzu, Meizu, Gaara (e o insano), Shukaku, Gamabunta (e a raposa), Dosu, Zaku, Kin, Jirobo, Kidomaru, Tayuya e Sakon (cada um também na marca da maldição nível 2), Kimimaro, Kabuto (e o genin do Exame), Orochimaru e a cobra | Retrato |
| **Retrato da origem** | Os genins criados para o jogo (Daichi, Hana, Mika, Ren e Kaede Uchiha, Mio e Sei Hyuuga) e o herói da Campanha, que é o ninja da classe | Retrato |
| **Sem retrato: só o nome** | Tazuna, Ebisu, Ibiki, Itachi e Kisame | Nome no canto do quadro |

Capangas e ninjas das vilas (Névoa, Grama, Chuva, Areia, Som) têm um desenho por tipo: valem na luta, mas não são rosto de cena.

## Em aberto

- Os locais que faltam desenhar (Academia, Ponte das Ondas, Arena do Exame, Hospital, Tanzaku) estão na [Base](../visual.md#locais).
- A perspectiva do Sasuke ainda não tem cenas ([historia-sasuke.md](../jornada/historia-sasuke.md)).
