# Contrato visual: Run da História

Herda a [Base](../visual.md). Vale para a run da História: a trilha dos arcos, as cenas e as paradas. A luta tem contrato próprio ([Combate](combate.md)). O HUD e o fim da run usam peças comuns com a Campanha ([Base](../visual.md#cartões-e-peças-comuns-das-runs)). A **Ficha da equipe** (abas da equipe e as páginas Técnicas, Talentos e Bolsa) é a mesma da Campanha ([Ficha da equipe](run-campanha.md#ficha-da-equipe)).

> A prancha, a abertura do capítulo, as cenas de evento e passagem e as vitórias usam chumbo e requadro de mangá. O pergaminho e as tiras de papel ainda aparecem no descanso, nos demais avisos de resultado e na confirmação de abandono compartilhada.

## Resumo

| | |
|---|---|
| **Finalidade** | Viver a história do Naruto: cada parada é um momento da obra, com quem estava lá |
| **Modo (Impeccable)** | *Experience* nas cenas; *Operate* na trilha |
| **Identidade** | O requadro de mangá em nanquim, a placa de chumbo com o selo do momento e a arte de cada arco |
| **Herda da Base** | Materiais, tipografia, movimento (carimbo, pincelada, faixa "O que mudou"), faixas de tela |
| **Pode quebrar** | Os picos usam o carimbo grande e o título em letreiro |
| **Código** | `prototype/jornada/scene.ts`, `prototype/jornada/index.ts` (trilha e paradas), `prototype/art.ts` (`arcMedia`, `hasOwnPortrait`); estilos `jornada-scene.css`, `jornada.css`, `scenes.css`, `shinobi/jornada-cena.css`, `shinobi/jornada-titulo.css` |
| **Cenários** | `jornada.trail:prancha`, `jornada.trail:meio`, `jornada.trail:late`, `jornada.chapter`, `jornada.event:panels`, `jornada.event`, `jornada.passage`, `jornada.extra`, `jornada.rest`, `jornada.treasure`, `jornada.story-relic*`, `jornada.notice`, `jornada.end` |

**Peças que são contrato com o código**: `.jstaged`, `.jstage-bg`, `.jc-peak`, `data-arc`, os `data-choice` das opções.

## Prancha

A trilha da História é a **prancha do capítulo** ([capítulos](../jornada/historia.md#capítulos)): uma página de mangá com um quadro por parada do capítulo atual, no lugar da lista do arco. A referência é a maquete da trilha do estudo do modo História.

- **Cabeçalho único** com nome do arco, nome do capítulo, progresso "Arco n · Capítulo n de 11", Ficha e Opções. O letreiro tem a arte e o filete próprios do arco. A Ficha abre o nível, status, técnicas, talentos, equipamento e provisões. Opções reúne dica ninja, quadros extras disponíveis e abandono com confirmação. A faixa "O que mudou" aparece abaixo do cabeçalho quando a parada anterior rende ganhos.
- **Prancha** centralizada. **A seguir** é sempre a próxima parada jogável. Os quadros vividos aparecem logo abaixo, com os próprios nomes. **Mais adiante** mostra só o tipo das outras paradas restantes. A navegação lateral dá lugar a uma faixa de Início e ajustes. A prancha pode rolar por dentro em janelas baixas.
- **Meu Ninja** compartilha o letreiro do capítulo com a Trilha. Os quadros Talentos e Moveset mostram os ramos e as técnicas equipadas de Naruto, lado a lado no desktop e em sequência no celular. Cada quadro abre o controle da Jornada correspondente. Trilha devolve o jogador à mesma parada e posição de leitura.
- O quadro de **A seguir** preserva a arte inteira em sua proporção, dentro de um painel com filete dourado. Tipo, nome da parada e objetivo especial da luta ficam à esquerda da arte no desktop e acima nas telas estreitas. A legenda pode trazer uma linha curta para situar a cena, como a da maquete de Zabuza. O botão usa o verbo da parada e fica no quadro em todas as larguras. **Ver confronto** revela os inimigos com elemento, HP e comportamento.
- Os **vividos** mostram arte, nome e sinal de feito. No desktop ocupam uma faixa de altura uniforme, com quadros horizontais quando já se viveu uma ou duas paradas. Nas telas estreitas, ficam em duas colunas, com o último quadro em destaque horizontal quando há um total ímpar. Os **próximos** formam uma faixa compacta com ícone e tipo. O chefe leva vermelho e a elite, dourado.
- **Quadros extras** ficam em Opções assim que a respectiva parada for vivida, inclusive os de capítulos anteriores do mesmo arco.
- **Imagens**: a prancha mostra a arte inteira com a proporção original. Em eventos encadeados, o quadro representa o momento principal. Onde falta arte da cena, entra uma ilustração de ambientação do local. Os vividos carregam depois da página (`loading="lazy"`) e suas ilustrações podem ser ampliadas.
- **Abertura do capítulo** (`.jchapter.jmanga-opening`): no desktop, o texto e Começar ficam juntos ao lado da arte inteira. No celular, a arte vem antes do texto. Sem vaga, a arte do arco. A ampliação de um quadro vivido abre no centro no desktop e ocupa a tela no celular, com a imagem inteira e Fechar no topo da janela.

**Contrato com o código**: `.jprancha`, `.jstop` com `done`, `here` e `next`, `.jstop-go` (o seguir do quadro atual), `.jstop-extra` e o `data-story-command="extra:<id>"`, `.jchapter` e `data-chapter`.

## Trilha dos arcos (antes dos capítulos)

- O painel da trilha mostra a **arte do arco atual** no lugar do cenário desenhado. No desktop, a lista de paradas fica numa célula estreita (rola por dentro) e a arte na célula ao lado, com a maior parte da largura e a borda de tinta. No celular e no tablet, a arte vai no alto do painel.
- Cada parada mostra o ícone e o nome; o tipo (evento, elite, luta) sai da vista e fica para o leitor de tela.
- O número e o nome do arco vão em selo e letra de mão, dentro da arte. Sem arte, volta o cenário do local.
- O foco de cada arte (onde estão os rostos) vem do `SCENE_ART`.

## Cena narrativa

Eventos, passagens e quadros extras usam a tela de cena (`prototype/jornada/scene.ts`) com arte e leitura em células próprias.

- **Página** (`.jmanga-scene`): a cena é uma página de mangá com quatro quadros na mesma grade. A figura e a coluna de texto se desfazem (`display: contents`) para que a arte, quem está em cena, a narração e as respostas sejam quadros próprios.
- **Arte**: preenche o quadro com recorte, com o filete dourado e o lado de dentro inclinado. A vaga vazia usa a arte do arco ou o cenário em nanquim.
- **O Time 7**: a placa do arco traz o selo e o nome em fonte de HUD. O quadro do telhado mostra Sakura, Sasuke e Naruto nos degraus da Academia, com Kakashi no quadro de personagem. O recorte mantém os três rostos visíveis acima ou ao lado do retrato. No UI Lab, use `jornada.event:retrato-team7`.
- **Quem está em cena**: no desktop, um quadro alto ao lado da arte, com a medianiz inclinada e o nome numa tarja no pé; no celular, um quadro pequeno encaixado no canto da arte. Os retratos ilustrados dos eventos, aberturas e quadros extras usam versões de 512 ou 1024 px conforme a tela, seguindo o personagem do quadro. Sem retrato, só o nome, no canto da arte.
- **Quadros de abertura** (`.jpanel`): a mesma tela da cena, com "Quadro n de t" junto do título e o botão "Próximo quadro" no rodapé. O quadro principal traz a escolha ou o avanço. No Instantâneo e com menos movimento, as linhas são lidas na placa do quadro principal (`.jc-lead`). Quadro extra: `.jextra`, com o selo de passagem.
- **Abertura ilustrada**: em “Adeus ao Haku e ao Zabuza”, a trilha mostra a ponte vazia, a mesma que abre a cena. A imagem da despedida na neve fica reservada ao quadro com as escolhas. O UI Lab tem o cenário `jornada.event:ponte`.
- Itachi e Sasuke na pousada abrem “Itachi e Kisame”, e a taverna abre “A Tsunade”. No UI Lab, aparecem em `jornada.event:itachi` e `jornada.event:tsunade`. Abra `jornada.trail:prancha` para o quadro extra da árvore e `jornada.trail:finais` para os do Chidori e de Shikamaru × Temari.
- **Placa de leitura**: título em fonte de HUD, narração em fonte de corpo e selo do momento no canto. As opções ficam em chumbo com filete de laca. A escolhida leva o carimbo 道.
- **Desktop**: arte e quem está em cena em cima, lado a lado; a narração embaixo, à esquerda, e as respostas à direita. No celular e no tablet em pé, vêm a arte (com quem está em cena no canto), a narração e as respostas presas no pé.

## Vitórias

- A placa mostra o confronto, o selo dourado, a recuperação e os ganhos concedidos ao fechar a luta. Técnicas aprendidas na luta aparecem junto de quem as aprendeu. A vitória durante a invasão registra a provisão obtida. No Vale do Fim, o fechamento informa que o confronto terminou.
- O registro compacto reserva uma área para os retratos da equipe. Mizuki e Haku têm fecho ilustrado, com o quadro inteiro e uma frase curta. A proporção da arte reserva o espaço antes do carregamento. No desktop, a arte fica ao lado do resultado. No celular, ela vem no alto, com espaçamento reduzido em janelas baixas para manter Continuar ao alcance.
- Continuar volta à trilha. O nome da próxima parada acompanha o botão enquanto a História ainda estiver em andamento. No desktop, os controles ficam na mesma faixa da trilha. Na luta contra Haku, a ponte vazia liga a vitória à abertura da despedida.
- Cenários do UI Lab: `jornada.notice:victory`, `jornada.victory:story-brothers` `jornada.victory:story-haku`, `jornada.victory:story-invasion` e `jornada.victory:story-valley`.

## Outros resultados

Lição, estágio concluído, ciclo, relíquia e fim usam a composição de resultado da cena.

- **Pergaminho**: o título em letra de mão, o texto e um **selo** no canto com o tipo do momento: 話 presenciado, 縁 narrativo, 修 treino ou lição, 勝 vitória, 巻 estágio, 宝 relíquia, 火 Vontade do Fogo, 道 ciclo, 謎 desconhecido.
- **Lição**: quem está em cena é quem a deu, e a primeira linha lê como fala. As linhas entram uma a uma.
- **Picos** (estágio concluído, ciclo novo e fim da run): o selo vira **carimbo grande** (96 a 128px), batido no alto do pergaminho, e o título vai em letreiro (`.jc-peak`). Os outros momentos mantêm o selo pequeno no canto.
- **Desktop**: a arte ocupa o palco inteiro (até 1560px, na altura da janela), com a leitura centrada à frente e quem está em cena na margem. Quando o conteúdo passa da altura, o palco cresce e a página rola.
- **Celular e tablet em pé**: o quadro com a arte fica no alto, seguido pelo pergaminho e pelas ações.
- **Paradas e recompensas no desktop**: descanso, tesouro, relíquia de história e escolha da relíquia do chefe usam o mesmo palco. Ao fundo vai a arte do arco atual, escurecida por igual em 35%, com vinheta apenas nas bordas (`.jstage-bg.jstage-arc` em `.jstaged`). A alternativa é o cenário desenhado do local. O conteúdo fica centrado na frente, com títulos e avisos sobre papel próprio. No celular, essas paradas usam o fundo grafite.
- **Tesouro**: usa o mesmo [baú de uma relíquia](run-campanha.md#baú-da-relíquia) da Campanha.
- **Descanso**: as duas escolhas (Descansar e Treinar) vêm primeiro, como tiras de papel com o filete vermelho, no estilo das opções da cena. A equipe fica embaixo, para conferir.
- **Fim da run**: usa a composição do [relatório de missão](../visual.md#cartões-e-peças-comuns-das-runs).

### Quem aparece na cena

**A cena nunca usa o rosto de outro personagem no lugar de alguém, nem o ninja genérico.** Quem não tem retrato próprio aparece só com o nome até existir um. Pôr uma imagem em `public/img/jornada/<id>` resolve o caso sem mudar código (`hasOwnPortrait` em `prototype/art.ts`). O corte de quadro da luta segue a mesma regra ([Combate](combate.md#fala-na-luta)).

O retrato próprio de Hiruzen aparece no segundo quadro do funeral do Terceiro, no cenário `jornada.passage` do UI Lab.

| Situação | Personagens | Na cena |
|---|---|---|
| **Retrato próprio** | Todos os nomeados com retrato: Naruto (e as formas da Kyuubi e de uma cauda), Sasuke (Sharingan, marca da maldição, hospital, Vale do Fim e nível 2), Sakura, Kakashi (e o Sharingan à mostra), Iruka, Neji (e o Byakugan), Lee, Shikamaru, Chōji, Kiba, Akamaru, Jiraiya, Tsunade, Hinata; Mizuki, Zabuza (com e sem as faixas), Haku (com a máscara, sem ela e de quimono na floresta), Gōzu, Meizu, Gaara (e o insano), Shukaku, Gamabunta (e a raposa), Dosu, Zaku, Kin, Jirobo, Kidomaru, Tayuya e Sakon (cada um também na marca da maldição nível 2), Kimimaro, Kabuto (e o genin do Exame), Orochimaru e a cobra | Retrato |
| **Retrato da origem** | Os genins criados para o jogo (Daichi, Hana, Mika, Ren e Kaede Uchiha, Mio e Sei Hyuuga) e o herói da Campanha, que é o ninja da classe | Retrato |
| **Sem retrato: só o nome** | Tazuna, Ebisu, Ibiki, Itachi e Kisame | Nome no canto do quadro |

Capangas e ninjas das vilas (Névoa, Grama, Chuva, Areia, Som) têm um desenho por tipo: valem na luta, mas não são rosto de cena.

## Em aberto

- Os locais que faltam desenhar (Academia, Ponte das Ondas, Arena do Exame, Hospital, Tanzaku) estão na [Base](../visual.md#locais).
- A perspectiva do Sasuke ainda não tem cenas ([historia-sasuke.md](../jornada/historia-sasuke.md)).
