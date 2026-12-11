# Contrato visual: Run da História

Herda a [Base](../visual.md). Vale para a run da História: a trilha dos arcos, as cenas e as paradas. A luta tem contrato próprio ([Combate](combate.md)). A trilha, o HUD, a loja e o fim da run são peças comuns com a Campanha ([Base](../visual.md#cartões-e-peças-comuns-das-runs)); o layout da trilha no desktop está no contrato da [Campanha](run-campanha.md#trilha-história). A **Ficha da equipe** (abas da equipe e as páginas Técnicas, Talentos e Bolsa) é a mesma da Campanha ([Ficha da equipe](run-campanha.md#ficha-da-equipe)).

> **A converter neste lote.** A [Base](../visual.md#materiais) agora é chumbo, com o papel só nos objetos do mundo. Aqui, o que ainda é papel: o pergaminho da cena, as opções em tira, a tira do nome de quem está em cena, a tira do capítulo, os painéis da trilha e o descanso. Na conversão, a História ganha a forma do requadro de mangá. Até a tarefa desta superfície, este contrato descreve a tela como ela está, e o que diz papel aqui vale só para ela.

## Resumo

| | |
|---|---|
| **Finalidade** | Viver a história do Naruto: cada parada é um momento da obra, com quem estava lá |
| **Modo (Impeccable)** | *Experience* nas cenas; *Operate* na trilha |
| **Identidade** | O requadro de mangá em nanquim, o pergaminho com o selo do momento e a arte de cada arco |
| **Herda da Base** | Materiais (hoje a cena ainda é papel sobre noite; vira chumbo neste lote), tipografia, movimento (carimbo, pincelada, faixa "O que mudou"), faixas de tela |
| **Pode quebrar** | Os picos usam o carimbo grande e o título em letreiro |
| **Código** | `prototype/jornada/scene.ts`, `prototype/jornada/index.ts` (trilha e paradas), `prototype/art.ts` (`arcMedia`, `hasOwnPortrait`); estilos `jornada-scene.css`, `jornada.css`, `scenes.css`, `shinobi/jornada-cena.css`, `shinobi/jornada-titulo.css` |
| **Cenários** | `jornada.trail`, `jornada.event`, `jornada.rest`, `jornada.treasure`, `jornada.story-relic*`, `jornada.notice`, `jornada.end` |

**Peças que são contrato com o código**: `.jstaged`, `.jstage-bg`, `.jc-peak`, `data-arc`, os `data-choice` das opções.

## Prancha

A trilha da História é a **prancha do capítulo** ([capítulos](../jornada/historia.md#capítulos)): um quadro por parada do capítulo atual, no lugar da lista do arco.

- No alto, o selo com o número do arco, o nome do capítulo e "Capítulo n de 11".
- O **quadro atual** ocupa a linha inteira e tem a borda dourada; o botão de seguir continua na coluna da direita.
- Os **vividos** mostram a arte da vaga da parada (ou a do arco), escurecida embaixo para o nome.
- Embaixo da grade, a faixa **Ver quadro extra** (`.jextras`) traz um botão por quadro extra das paradas já vividas do arco, mesmo de capítulos anteriores.
- Os **próximos** mostram só o ícone e o tipo; o nome fica para o leitor de tela, para a trilha não entregar o que vem.
- Hoje a prancha tem só a estrutura (grade de quadros em `jornada.css`, `.jprancha`); o requadro de mangá em chumbo vem na conversão desta superfície.
- **Abertura do capítulo** (`.jchapter`, sobre a `.jopening` da Campanha): a arte da primeira parada em tela cheia, "Capítulo n de 11 · arco", o nome e a narração, e o Começar.

**Contrato com o código**: `.jprancha`, `.jstop` com `done`, `here` e `next`, `.jstop-extra` e o `data-choice="extra:<id>"`, `.jchapter` e `data-chapter`.

## Trilha dos arcos (antes dos capítulos)

- O painel da trilha mostra a **arte do arco atual** no lugar do cenário desenhado. No desktop, a lista de paradas fica numa célula estreita (rola por dentro) e a arte na célula ao lado, com a maior parte da largura e a borda de tinta. No celular e no tablet, a arte vai no alto do painel.
- Cada parada mostra o ícone e o nome; o tipo (evento, elite, luta) sai da vista e fica para o leitor de tela.
- O número e o nome do arco vão em selo e letra de mão, dentro da arte. Sem arte, volta o cenário do local.
- O foco de cada arte (onde estão os rostos) vem do `SCENE_ART`.

## Cena narrativa

Um componente só (`prototype/jornada/scene.ts`) para evento, vitória, lição, estágio concluído, ciclo e relíquia ganha:

- **Quadro**: requadro de mangá com margem grossa de tinta e **quem está em cena** no canto, com o nome numa tira de papel. Cada evento indica seu personagem (`face` no dado). Evento e relatório de missão mostram a arte do arco atual, com vinheta só nas bordas e o centro livre. A pintura própria do local tem prioridade, como no telhado do Time 7. Na ausência de uma pintura própria e de arte do arco, entra o cenário em nanquim.
- **Quadros de abertura** (`.jpanel`): a mesma tela da cena, com a arte do quadro, quem está nele, "Quadro n de t" e uma linha; o botão "Próximo quadro" fica no rodapé. O quadro principal traz a escolha. No Instantâneo e com menos movimento, as linhas entram no pergaminho do principal (`.jc-lead`). Quadro extra: `.jextra`, com o selo de passagem.
- **Pergaminho**: o título em letra de mão, o texto e um **selo** no canto com o tipo do momento: 話 presenciado, 縁 narrativo, 修 treino ou lição, 勝 vitória, 巻 estágio, 宝 relíquia, 火 Vontade do Fogo, 道 ciclo, 謎 desconhecido.
- **Opções** em tiras de papel com fonte de corpo e filete vermelho, inclusive no Time 7. A escolhida leva o carimbo 道.
- **Vitória e lição**: as linhas entram uma a uma; na lição, quem está em cena é quem a deu, e a primeira linha lê como fala.
- **Picos** (vitória, estágio concluído, ciclo novo e fim da run): o selo vira **carimbo grande** (96 a 128px), batido no alto do pergaminho, e o título vai em letreiro (`.jc-peak`). Os outros momentos mantêm o selo pequeno no canto.
- **Desktop**: **local ao fundo, evento à frente**. O quadro de mangá vira o palco inteiro (até 1560px, na altura da janela). O pergaminho grande fica **centrado**, com título, texto e opções em tamanho de desktop. Quem está em cena fica pequeno na margem esquerda (até 170px). Nos picos, o carimbo grande fica no canto de cima do pergaminho. Quando o conteúdo passa da altura, o palco cresce e a página rola.
- **Celular e tablet em pé**: o quadro com a arte fica no alto, seguido pelo pergaminho e pelas ações.
- **Paradas e recompensas no desktop**: descanso, tesouro, relíquia de história e escolha da relíquia do chefe usam o mesmo palco. Ao fundo vai a arte do arco atual, escurecida por igual em 35%, com vinheta apenas nas bordas (`.jstage-bg.jstage-arc` em `.jstaged`). A alternativa é o cenário desenhado do local. O conteúdo fica centrado na frente, com títulos e avisos sobre papel próprio. No celular, essas paradas usam o fundo grafite.
- **Tesouro**: usa o mesmo [baú de uma relíquia](run-campanha.md#baú-da-relíquia) da Campanha.
- **Descanso**: as duas escolhas (Descansar e Treinar) vêm primeiro, como tiras de papel com o filete vermelho, no estilo das opções da cena. A equipe fica embaixo, para conferir.
- **Abertura do Time 7**: a tira de papel do capítulo (`.chapter-banner`) traz o número do arco no selo e o nome em letra de mão, lado a lado como na trilha. Kakashi aparece no telhado e as escolhas ficam no pergaminho. A pintura é uma vista contínua da vila, com um só sol e o símbolo da Folha no prédio à esquerda.
- **Fim da run**: usa a composição do [relatório de missão](../visual.md#cartões-e-peças-comuns-das-runs).

### Quem aparece na cena

**A cena nunca usa o rosto de outro personagem no lugar de alguém, nem o ninja genérico.** Quem não tem retrato próprio aparece só com o nome, na tira de papel, até existir um. Pôr uma imagem em `public/img/jornada/<id>` resolve o caso sem mudar código (`hasOwnPortrait` em `prototype/art.ts`). O corte de quadro da luta segue a mesma regra ([Combate](combate.md#fala-na-luta)).

| Situação | Personagens | Na cena |
|---|---|---|
| **Retrato próprio** | Todos os nomeados com retrato: Naruto (e as formas da Kyuubi e de uma cauda), Sasuke (Sharingan, marca da maldição, hospital, Vale do Fim e nível 2), Sakura, Kakashi (e o Sharingan à mostra), Iruka, Neji (e o Byakugan), Lee, Shikamaru, Chōji, Kiba, Akamaru, Jiraiya, Tsunade, Hinata; Mizuki, Zabuza (com e sem as faixas), Haku (com a máscara, sem ela e de quimono na floresta), Gōzu, Meizu, Gaara (e o insano), Shukaku, Gamabunta (e a raposa), Dosu, Zaku, Kin, Jirobo, Kidomaru, Tayuya e Sakon (cada um também na marca da maldição nível 2), Kimimaro, Kabuto (e o genin do Exame), Orochimaru e a cobra | Retrato |
| **Retrato da origem** | Os genins criados para o jogo (Daichi, Hana, Mika, Ren e Kaede Uchiha, Mio e Sei Hyuuga) e o herói da Campanha, que é o ninja da classe | Retrato |
| **Sem retrato: só o nome** | Tazuna, Ebisu, Ibiki, Itachi e Kisame | Tira de papel com o nome; o quadro só com o local |

Capangas e ninjas das vilas (Névoa, Grama, Chuva, Areia, Som) têm um desenho por tipo: valem na luta, mas não são rosto de cena.

## Em aberto

- Os locais que faltam desenhar (Academia, Ponte das Ondas, Arena do Exame, Hospital, Tanzaku) estão na [Base](../visual.md#locais).
- A perspectiva do Sasuke ainda não tem cenas ([historia-sasuke.md](../jornada/historia-sasuke.md)).
