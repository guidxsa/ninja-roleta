# Contrato visual: Run da Campanha

Herda a [Base](../visual.md). Vale para a run da Campanha: o mapa ramificado, a trilha do estágio, a loja e as recompensas. A luta tem contrato próprio ([Combate](combate.md)), assim como a [árvore de talentos](componentes/arvore-talentos.md) e o [moveset](componentes/moveset.md). As cenas usam o componente da [História](run-historia.md#cena-narrativa).

> **Em conversão.** A [Base](../visual.md#materiais) agora é chumbo, com o papel só nos objetos do mundo. O piloto (tarefa `campanha-piloto`, 05/12/2026) converteu a **Mesa do estrategista**, a **Ficha da equipe** e o **baú da relíquia**, com estrutura e CSS mínimo; o acabamento é da tarefa `campanha-piloto-acabamento` (Codex). A loja, o moveset, as paradas, a revelação da classe e o fim ficam para tarefas próprias e continuam como estão. O título do estágio e a loja ainda são papel. A forma da Campanha é o losango de carta.

## Resumo

| | |
|---|---|
| **Finalidade** | Planejar a rota e a build: ver para onde ir, o que se ganha e o que vem pela frente |
| **Modo (Impeccable)** | *Operate* (decisão com informação à vista) |
| **Identidade** | A mesa de chumbo do estrategista, com a carta do mapa em papel sobre ela (relevo, rosa dos ventos, nós em forma de carimbo); a Ficha da equipe ao lado |
| **Herda da Base** | Materiais (a carta do mapa é papel, como objeto do mundo; mesa, Ficha e baú são chumbo), peças comuns das runs, faixas de tela, "quanto menos rolagem, melhor" |
| **Pode quebrar** | A carta do mapa usa cor fixa de objeto do mundo (`--map-art`) |
| **Código** | `prototype/jornada/mapTable.ts` (mesa), `teamSheet.ts` (Ficha), `relicChest.ts` (baú), `index.ts` (trilha, paradas), `prototype/pager.ts` (páginas da Ficha, comum ao Arcade); estilos `jornada-run.css`, `jornada.css`, `shinobi/mapa-arvore.css` (a carta) |
| **Cenários** | `jornada.map`, `jornada.map:mid`, `jornada.map:stage2`, `meta.sheet.jornada` (`:talents`, `:bag`), `jornada.boss-choice` (`:picked`), `jornada.treasure` (`:open`), `jornada.trail`, `jornada.shop`, `jornada.relic-reveal`, `jornada.path.reveal*`, `jornada.end` |

**Peças que são contrato com o código** (o acabamento não muda):

- **Mesa**: `.jtable` (com `.jmap-screen`), `.jtable-sheet` (`[data-team-slot]`), `.jtable-main`, `.jtable-build` (barra de ações, com `data-open` talents, moveset e shop), `.jtable-card`, `.jtable-dest`; nós e destinos com `data-node` (`.jnode-map.choice`, `.map-destination`); `data-abandon`.
- **Barra da run** (celular): `.jrunbar` em `[data-runbar]`, `.jrunbar-face` (com `--hp`), `data-open="shop"` e `data-open="sheet"`.
- **Ficha**: `.jteam-sheet` (`data-tab-open`), abas `.jsheet-tab` com `data-tab`, `.jteam-member`, páginas `.rpages.jteam-pages` com `data-page-tab`, `data-page-panel` e `data-page-turn`; botões `data-open="talents"` e `data-open="moveset"`; a janela `.sheet-wrap.jteam-window` com `data-close`.
- **Baú**: `.jchest` (`data-stage` fechado, abrindo, aberto; `.is-open`), `.jchest-art` e o botão com `data-choice="open"`, `.jchest-medal` (`data-relic`, `.on`, `aria-pressed`), `.jchest-plate`, `.jchest-evo` e o Pegar com `data-choice="take"`.

## Mesa do estrategista

O mapa do estágio (caminho A do [estudo](https://claude.ai/artifact/Y3zCLwBdWFAH7Z9a6RhME9), escolhido pelo usuário em 05/12/2026). A tela cabe na janela no desktop, e só a carta e a coluna da Ficha rolam por dentro.

- **PC (notebook e widescreen)**: a coluna da esquerda tem uma lógica só (tarefa `campanha-coluna`): no alto, a **barra de ações**, sempre com Árvore (com os pontos de talento num selo), Moveset e Loja, nessa ordem, do mesmo tamanho, com o ícone em cima do nome; embaixo, a **Ficha da equipe** inteira (abas, alto fixo e páginas), **sem botões dentro das páginas**. Não há botão Ficha (a Ficha já está na coluna) nem loja embutida: a Loja abre a tela da loja em qualquer largura. À direita, a mesa: o **título do estágio** com o Abandonar, a **carta** e, embaixo, a **faixa dos destinos** com a legenda. Não há coluna da direita.
- **O que vem pela frente mora na dica do nó**: o tipo da parada, quem pode aparecer (o grupo de inimigos do tipo de luta naquele trecho, sem revelar o sorteio), o chefe que espera e o que a parada dá. O Desconhecido não revela nada. A dica também está nos botões de destino.
- **Celular**: título, **barra da run** (retratos da equipe com o anel de vida, ryō, Loja e Ficha · N, com os pontos de talento), a carta e, embaixo, os destinos e a legenda. Sem rolagem horizontal a 360px.

## Trilha (História)

A trilha da História ainda usa o layout antigo de colunas (a conversão é da tarefa da run da História). A tela cabe na janela no desktop, e só a trilha e as colunas rolam por dentro.

- **Topo do centro**: o **título do estágio** ("Estágio n/t" e o nome em letreiro), com o ciclo, o caminho e o botão **Abandonar**.
- **Notebook**: a build e o que vem, empilhados ao lado.
- **Widescreen**: a **build** à esquerda (HUD e a loja, que começa minimizada na primeira visita; o botão Loja some), a trilha no centro e **o que vem** à direita: a próxima parada com os inimigos, as seguintes e o Seguir, com a dica de jogo. Os painéis laterais são minimizáveis ([Base](../visual.md#cartões-e-peças-comuns-das-runs)).
- **Celular**: título, HUD, a trilha e a legenda, nessa ordem. O botão Ficha do HUD abre a [Ficha da equipe](#ficha-da-equipe).

## Carta do mapa

- Papel com relevo por região (`--map-art`), rosa dos ventos e nós em forma de carimbo. A carta tem margem interna: nenhum símbolo toca a borda.
- A carta estica até a área da mesa (nós em % de um campo interno com margem) e só rola abaixo de 40px por linha no desktop; no celular, ocupa 56% da altura e rola abaixo de 34px por linha.
- Os botões da faixa correspondem aos nós acessíveis. Quando dois destinos têm o mesmo tipo, o número de rota liga cada botão ao seu nó.
- O nó ativo se marca com anel e sombra dura, sem brilho.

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

- A revelação da classe (`jornada.path.reveal*`) não tem regra visual escrita além das peças comuns; o estudo propõe o mesmo palco do baú.
- A loja, o moveset, as paradas e o fim da run ainda não foram convertidos (tarefas próprias).
- Os estágios `g1`, `g2` e `g3` ainda usam imagens provisórias ([Vagas de ilustração](../visual.md#vagas-de-ilustração)).
