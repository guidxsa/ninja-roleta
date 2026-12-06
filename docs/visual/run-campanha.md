# Contrato visual: Run da Campanha

Herda a [Base](../visual.md). Vale para a run da Campanha: o mapa ramificado, a trilha do estágio, a loja e as recompensas. A luta tem contrato próprio ([Combate](combate.md)), assim como a [árvore de talentos](componentes/arvore-talentos.md) e o [moveset](componentes/moveset.md). As cenas usam o componente da [História](run-historia.md#cena-narrativa).

> **Em conversão.** A [Base](../visual.md#materiais) agora é chumbo, com o papel só nos objetos do mundo. A **Mesa do estrategista**, a **Ficha da equipe**, o **baú da relíquia** e a **revelação da equipe** já usam a nova base. A conversão da loja, dos materiais do moveset, das paradas e do fim fica para tarefas próprias. A loja ainda usa papel. A forma da Campanha é o losango de carta.

## Resumo

| | |
|---|---|
| **Finalidade** | Planejar a rota e a build: ver para onde ir, o que se ganha e o que vem pela frente |
| **Modo (Impeccable)** | *Operate* (decisão com informação à vista) |
| **Identidade** | A mesa de chumbo do estrategista com a Carta de Campo presa nos cantos: papel creme, nós em selos de losango, rosa dos ventos e uma nota de legenda. A Ficha da equipe fica ao lado |
| **Herda da Base** | Materiais (carta em papel, legenda, cabeçalho, mesa, Ficha e baú em chumbo), peças comuns das runs, faixas de tela, "quanto menos rolagem, melhor" |
| **Código** | `prototype/jornada/mapTable.ts` (mesa), `teamSheet.ts` (Ficha), `relicChest.ts` (baú), `index.ts` (trilha, paradas), `prototype/pager.ts` (páginas da Ficha, comum ao Arcade); estilos `jornada-run.css`, `jornada.css`, `shinobi/mapa-arvore.css` (a carta) |
| **Cenários** | `jornada.map`, `jornada.map:mid`, `jornada.map:stage2`, `meta.sheet.jornada` (`:talents`, `:bag`), `jornada.boss-choice` (`:picked`), `jornada.treasure` (`:open`), `jornada.trail`, `jornada.shop`, `jornada.relic-reveal`, `jornada.path.reveal*`, `jornada.end` |

**Peças que são contrato com o código** (o acabamento não muda):

- **Mesa**: `.jtable` (com `.jmap-screen`), `.jtable-sheet` (`[data-team-slot]`), `.jtable-main`, `.jtable-build` (barra de ações, com `data-open` talents, moveset e shop), `.jtable-card`, `.jtable-dest`; nós e destinos com `data-node` (`.jnode-map.choice`, `.map-destination`); `data-abandon`.
- **Barra da run** (celular): `.jrunbar` em `[data-runbar]`, `.jrunbar-face` (com `--hp`), `data-open="shop"` e `data-open="sheet"`.
- **Ficha**: `.jteam-sheet` (`data-tab-open`), abas `.jsheet-tab` com `data-tab`, `.jteam-member`, páginas `.rpages.jteam-pages` com `data-page-tab`, `data-page-panel` e `data-page-turn`; botões `data-open="talents"` e `data-open="moveset"`; a janela `.sheet-wrap.jteam-window` com `data-close`.
- **Baú**: `.jchest` (`data-stage` fechado, abrindo, aberto; `.is-open`), `.jchest-art` e o botão com `data-choice="open"`, `.jchest-medal` (`data-relic`, `.on`, `aria-pressed`), `.jchest-plate`, `.jchest-evo` e o Pegar com `data-choice="take"`.

## Mesa do estrategista

O mapa do estágio (caminho A do [estudo](https://claude.ai/artifact/Y3zCLwBdWFAH7Z9a6RhME9), escolhido pelo usuário em 05/12/2026). No desktop, a carta ocupa a altura da mesa. Em Full HD, o chefe e os destinos ficam visíveis ao mesmo tempo. Em mesas baixas, a carta pode rolar por dentro, abrindo junto ao herói. A coluna da Ficha rola por dentro.

- **PC (notebook e widescreen)**: a coluna da esquerda tem uma lógica só (tarefa `campanha-coluna`): no alto, a **barra de ações**, sempre com Árvore (com os pontos de talento num selo), Moveset e Loja, nessa ordem, do mesmo tamanho, com o ícone em cima do nome; embaixo, a **Ficha da equipe** inteira (abas, alto fixo e páginas), **sem botões dentro das páginas**. Não há botão Ficha (a Ficha já está na coluna) nem loja embutida: a Loja abre a tela da loja em qualquer largura. À direita, a mesa reúne o **título do estágio** com o Abandonar, a **carta** com a legenda presa na borda direita e a **faixa dos destinos** embaixo.
- **O que vem pela frente mora na dica do nó**: o tipo da parada, quem pode aparecer (o grupo de inimigos do tipo de luta naquele trecho, sem revelar o sorteio), o chefe que espera e o que a parada dá. O Desconhecido não revela nada. A dica também está nos botões de destino.
- **Celular**: título, **barra da run** (retratos da equipe com o anel de vida, ryō, Loja e Ficha · N, com os pontos de talento), a carta, os destinos e a legenda sempre aberta em duas colunas. A carta ocupa toda a largura da mesa a partir de 360px.
- **Cabeçalho da mesa**: placa de chumbo escuro (`--chumbo-fundo`) com filete dourado (`--filete`), no mesmo padrão da coluna da Ficha. O nome do estágio está em marfim (`--text`), com o progresso e o pedido de escolher um destino em dourado (`--gold-2`). O chip de dificuldade e o Abandonar ficam à direita.

## Trilha (História)

A trilha da História ainda usa o layout antigo de colunas (a conversão é da tarefa da run da História). A tela cabe na janela no desktop, e só a trilha e as colunas rolam por dentro.

- **Topo do centro**: o **título do estágio** ("Estágio n/t" e o nome em letreiro), com o ciclo, o caminho e o botão **Abandonar**.
- **Notebook**: a build e o que vem, empilhados ao lado.
- **Widescreen**: a **build** à esquerda (HUD e a loja, que começa minimizada na primeira visita; o botão Loja some), a trilha no centro e **o que vem** à direita: a próxima parada com os inimigos, as seguintes e o Seguir, com a dica de jogo. Os painéis laterais são minimizáveis ([Base](../visual.md#cartões-e-peças-comuns-das-runs)).
- **Celular**: título, HUD, a trilha e a legenda, nessa ordem. O botão Ficha do HUD abre a [Ficha da equipe](#ficha-da-equipe).

## Carta do mapa

- Papel creme do jogo (`--shinobi-paper`, textura `papel-continuo`), com manchas discretas de tinta sépia, moldura presa nos cantos à mesa de chumbo, rosa dos ventos e um carimbo com o nome do estágio.
- As [linhas do mapa](../jornada/run.md#mapa-ramificado), em 7 colunas, ficam numa **grade** com um desvio fixo por nó (um hash do id, até 10% do passo entre colunas e 5% do passo entre linhas), para não parecerem coladas. Cada linha fica praticamente numa altura só, e o chefe fica 1,3 linha acima da penúltima. O mapa se centra pelas colunas que usa. No desktop, o campo usa a altura da carta e as proporções da grade (`--map-wu` e `--map-hu`), com margem reservada para a legenda. O passo entre colunas mira 1,25 vez o passo entre linhas, com piso de largura onde houver espaço. A carta só rola por dentro quando faltar a altura necessária para manter os selos separados. No celular, o passo entre linhas é de 60 px, e a carta cresce com as linhas e acompanha a rolagem da página.
- As trilhas nunca se cruzam nem descem: cada uma sobe uma linha, para a mesma coluna ou a vizinha. Fora as ligações com o chefe, a mais longa tem no máximo 2 vezes a mais curta (tarefas campanha-mapa-trilhas e campanha-mapa-espaco).
- Os nós são selos em losango. A rota percorrida é vermelha, com marcas de verificação. As escolhas abertas têm ouro mais saturado, contorno escuro reforçado e sombra dura na borda inferior. Os selos futuros e descartados têm menos destaque e contraste mínimo de 3:1. No topo, o selo maior reúne o retrato e o nome do chefe. A tinta dos símbolos, das interrogações, dos números de rota e do nome do chefe tem contraste de pelo menos 4,5:1.
- As escolhas abertas têm alvo de pelo menos 44 × 44 px. No desktop, selos comuns, escolhas, chefe e marcador do herói acompanham a unidade da interface em monitores grandes. Os ícones de Elite e Tesouro usam traço vazado, com a pontuação e o fecho na mesma tinta da silhueta, na carta e na legenda.
- Os botões da faixa correspondem aos nós acessíveis. Quando dois destinos têm o mesmo tipo, o número de rota liga cada botão ao seu nó.
- A nota **Legenda** é uma placa de chumbo com grão de sumi e filete dourado fino. O título usa a fonte do HUD em dourado (`--gold-2`) e os rótulos usam marfim (`--text`), ambos com contraste de pelo menos 4,5:1. Cada item mostra o ícone na cor do tipo de parada, o nome e a respectiva dica. Símbolos, rótulos e espaçamento crescem juntos. A nota fica presa à borda direita da carta no desktop e ocupa duas colunas abaixo dos destinos no celular.

## Revelação da equipe

A equipe se apresenta numa placa de chumbo chanfrada, com filete dourado. O retrato do líder é a peça principal, com o carimbo no canto. Nome e apoios usam a fonte do HUD. Os dois apoios têm retratos com o mesmo tamanho e aparecem lado a lado abaixo do líder. A relíquia bônus, quando houver, entra entre a apresentação do líder e os apoios.

No desktop, a placa fica centrada na área de jogo entre a navegação lateral e o rodapé. O retrato do líder chega a 200 px em Full HD e a 360 px em 4K, conforme a altura útil. Os apoios e o carimbo acompanham a escala. **Continuar** tem largura própria, próxima à da equipe. No celular, a placa segue em coluna, o botão ocupa a largura disponível e a página rola caso falte altura.

## Ficha da equipe

A mesma Ficha na Campanha e na [História](run-historia.md): em janela (botão Ficha, no mapa, na trilha, no cabeçalho e no meio da luta) e fixa à esquerda na mesa.

- **Abas da equipe**: o líder e os apoios da próxima luta, cada um com o retrato e o papel.
- **Alto fixo**, em todas as páginas: retrato, nome, classe, nível e elemento; vida, chakra e (no líder) XP; os seis atributos. Na luta, vida e chakra são os de agora.
- **Páginas** (o pager do [Arcade](run-arcade.md#barra-da-run): abas, a seta vermelha de virar, as setas do teclado e o deslize): **Técnicas** (moveset ou técnicas, ativas de classe, bônus e Trocar o moveset), **Talentos** (cada ramo com as etapas até o avançado, os encontros e confluências aprendidos e Abrir a árvore) e **Bolsa** (relíquias com o efeito, itens, caminho e recuperação). O apoio tem só Técnicas. A página aberta fica guardada no aparelho.
- Os botões Trocar o moveset e Abrir a árvore ficam só na Ficha em janela (celular e cabeçalho); na Ficha fixa da mesa e no meio da luta, não aparecem.
- **Contraste**: as abas, os rótulos dos atributos e o título da janela usam as cores do chumbo (texto e `--muted`), não as da ficha de pergaminho; todo texto passa no AA.

## Baú da relíquia

O mesmo baú laqueado do [Arcade](run-arcade.md#demais-paradas-do-arcade), sobre o palco do estágio.

- **Relíquia do chefe**: o baú fechado abre com um toque e três medalhões sobem em leque. Tocar um medalhão o marca e mostra raridade, nome e efeito na placa; só então o **Pegar** acende. A evolução da relíquia inicial leva o selo próprio no medalhão e na placa.
- **Tesouro**: o mesmo baú, com um medalhão só, já na placa; o botão é Continuar. Sem relíquia para dar, o baú não aparece e a tela diz que estava vazio.
- No modo Instantâneo, o baú já aparece aberto. Com menos movimento, as etapas trocam num passo curto.

## Paradas

Descanso, tesouro e escolha da relíquia do chefe seguem o [palco das paradas da História](run-historia.md#cena-narrativa) no desktop, com a arte do estágio da Campanha escurecida por igual. O tesouro e a relíquia do chefe usam o [baú](#baú-da-relíquia).

## Em aberto

- A loja, o moveset, as paradas e o fim da run ainda não foram convertidos (tarefas próprias).
- Os estágios `g1`, `g2` e `g3` ainda usam imagens provisórias ([Vagas de ilustração](../visual.md#vagas-de-ilustração)).
