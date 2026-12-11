# Contrato visual: Run da Campanha

Herda a [Base](../visual.md). Vale para a run da Campanha: o mapa ramificado, a trilha do estágio, a loja, as paradas, as recompensas e o fim da run. A luta tem contrato próprio ([Combate](combate.md)), assim como a [árvore de talentos](componentes/arvore-talentos.md) e o [moveset](componentes/moveset.md). As cenas usam o componente da [História](run-historia.md#cena-narrativa).

> A Campanha usa a [Base](../visual.md#materiais) de chumbo na mesa, na Ficha, na Loja, no baú, na revelação da equipe, nas paradas e no fim da run. A carta do mapa é de papel. A forma da Campanha é o losango de carta.

## Resumo

| | |
|---|---|
| **Finalidade** | Planejar a rota e a build: ver para onde ir, o que se ganha e o que vem pela frente |
| **Modo (Impeccable)** | *Operate* (decisão com informação à vista) |
| **Identidade** | A mesa de chumbo do estrategista com a Carta de Campo presa nos cantos: papel creme, nós em selos de losango, rosa dos ventos e legenda. O resumo da equipe fica ao lado |
| **Herda da Base** | Materiais (carta em papel, legenda, cabeçalho, mesa, Ficha e baú em chumbo), peças comuns das runs, faixas de tela, "quanto menos rolagem, melhor" |
| **Código** | `prototype/jornada/mapTable.ts` (mesa), `teamSheet.ts` (Ficha), `relicChest.ts` (baú), `campaignPlate.ts` (placa das paradas e do fim), `index.ts` (trilha, paradas), `prototype/pager.ts` (páginas da Ficha, comum ao Arcade); estilos `jornada-run.css`, `jornada.css`, `shinobi/mapa-arvore.css` (a carta) |
| **Cenários** | `jornada.map` (`:mid`, `:stage2`, `:shopping`), `meta.sheet.jornada` (`:talents`, `:bag`), `jornada.boss-choice` (`:picked`), `jornada.treasure` (`:open`), `jornada.shop:path`, `jornada.path.reveal*`, `jornada.victory:path` (`:path-plain`, `:path-elite`, `:path-elite-open`), `jornada.retry:path`, `jornada.notice:path-stage` (`:path-cycle`, `:path-unknown`), `jornada.rest:path`, `jornada.event:path`, `jornada.end:path-victory` (`:path-victory-expert`, `:path-defeat`), `jornada.end:infinite` |

**Peças que são contrato com o código** (o acabamento não muda):

- **Mesa**: `.jtable` (com `.jmap-screen`), `.jtable-sheet` (resumo da equipe e loja), `.jtable-main`, `.jtable-build` (ações do líder com `data-open` talents e moveset), `.jtable-card`, `.jtable-dest`; nós e destinos com `data-node`; legenda com `data-map-filter`; `data-abandon`.
- **Barra da run** (celular): `.jrunbar` em `[data-runbar]`, `.jrunbar-face` (com `--hp`), `data-open="shop"` e `data-open="sheet"`.
- **Ficha**: `.jteam-sheet` (`data-tab-open`), abas `.jsheet-tab` com `data-tab`, `.jteam-member`, páginas `.rpages.jteam-pages` com `data-page-tab`, `data-page-panel` e `data-page-turn`; botões `data-open="talents"` e `data-open="moveset"`; a janela `.sheet-wrap.jteam-window` com `data-close`.
- **Baú**: `.jchest` (`data-stage` fechado, abrindo, aberto; `.is-open`), `.jchest-art` e o botão com `data-choice="open"`, `.jchest-medal` (`data-relic`, `.on`, `aria-pressed`), `.jchest-plate`, `.jchest-evo` e o Pegar com `data-choice="take"`.
- **Placa**: `.screen.jcplate.jstaged` com `.jcp` (`.jcp-head`, `.jcp-stamp` com `tone-gold`, `tone-red` ou `tone-ink`, `.jcp-body`, `.jcp-foot`); `.jcp-rows` e `.jcp-row`; o baú em `.jcp-chest[data-slot]`; no descanso, `.jcp-opt.jrest-opt` com `data-choice` `heal` e `train`, e a barra da equipe em `[data-hud]`; no evento, `.joptions` e `[data-slot]` no pé; no fim, os `.jreport-*` e `data-choice` `continue` e `ok`.

## Abertura do estágio

No começo de cada estágio, antes da primeira escolha do mapa, a **pintura do estágio** ocupa a área de jogo inteira (`stageOpening` em `prototype/jornada/index.ts`). O pé escurece para o chumbo e traz o estágio (e o ciclo, no infinito) em dourado, o nome em letreiro e o botão **Partir**: ao lado no PC, na largura toda no celular. Retomar a partida sem nenhuma parada feita no estágio mostra a abertura de novo.

## Mesa do estrategista

O mapa do estágio (caminho A do [estudo](https://claude.ai/artifact/Y3zCLwBdWFAH7Z9a6RhME9), escolhido pelo usuário em 05/12/2026). No desktop, a carta ocupa a altura da mesa. Em Full HD, o chefe e os destinos ficam visíveis ao mesmo tempo. Em mesas baixas, a carta pode rolar por dentro, abrindo junto ao herói. A coluna da Ficha rola por dentro.

- **PC (notebook e widescreen)**: a coluna à esquerda mostra HP e chakra do líder e dos apoios, com **Ficha completa** no cabeçalho. Cada cartão abre a Ficha daquele integrante. **Árvore** (com pontos de talento) e **Moveset** ficam junto do líder. A **Loja** fica abaixo da equipe, com saldo e recomendações. À direita ficam o título do estágio, a carta com a legenda à direita e a faixa dos destinos.
- **O que vem pela frente mora na dica do nó**: o tipo da parada, quem pode aparecer (o grupo de inimigos do tipo de luta naquele trecho, sem revelar o sorteio), o chefe que espera e o que a parada dá. O Desconhecido não revela nada. A dica também está nos botões de destino.
- **Celular**: título, **barra da run** (retratos com o anel de vida e atalho para a Ficha de cada integrante, ryō, Loja e Ficha), ações do líder, carta, destinos e legenda em duas colunas. A carta ocupa toda a largura da mesa a partir de 360 px.
- **Cabeçalho da mesa**: placa de chumbo escuro (`--chumbo-fundo`) com filete dourado (`--filete`), no mesmo padrão da coluna da Ficha. O nome do estágio está em marfim (`--text`), com o progresso e o pedido de escolher um destino em dourado (`--gold-2`). O chip de dificuldade e o Abandonar ficam à direita. Atrás, uma faixa da pintura do estágio, apagada no chumbo à esquerda, sob o texto.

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
- Os botões da faixa correspondem aos nós acessíveis. Quando dois destinos têm o mesmo tipo, o número aparece ao lado do nome e liga cada botão ao seu nó. Ícone, nome e número ficam centralizados como um grupo.
- A **Legenda** é uma placa de chumbo com grão de sumi e filete dourado. Cada item tem ícone, nome e dica. Selecionar um tipo realça seus nós e reduz o destaque dos outros. Selecioná-lo novamente limpa o filtro. A legenda fica à direita no desktop e abaixo dos destinos no celular.

## Revelação da equipe

A equipe se apresenta numa placa de chumbo chanfrada, com filete dourado. O retrato do líder é a peça principal, com o carimbo no canto. Nome e apoios usam a fonte do HUD. Os dois apoios têm retratos com o mesmo tamanho e aparecem lado a lado abaixo do líder. A relíquia bônus, quando houver, entra entre a apresentação do líder e os apoios.

No desktop, a placa fica centrada na área de jogo entre a navegação lateral e o rodapé. O retrato do líder chega a 200 px em Full HD e a 360 px em 4K, conforme a altura útil. Os apoios e o carimbo acompanham a escala. **Continuar** tem largura própria, próxima à da equipe. No celular, a placa segue em coluna, o botão ocupa a largura disponível e a página rola caso falte altura.

## Ficha da equipe

A Campanha abre a Ficha completa em janela, iniciando no líder pelo botão geral ou no integrante escolhido pelo cartão ou retrato. A moldura conserva altura e largura ao trocar de membro, com rolagem própria no conteúdo.

- **Abas da equipe**: o líder e os apoios da próxima luta, cada um com o retrato e o papel.
- **Alto fixo**, em todas as páginas: retrato, nome, classe, nível e elemento; vida, chakra e (no líder) XP; os seis atributos. Na luta, vida e chakra são os de agora.
- **Páginas**: Técnicas, Talentos e Bolsa no líder. Cada apoio tem sua página de Técnicas. O progresso de cada ramo conta as mesmas etapas da árvore, incluindo o talento final quando ele tem fileira própria. As ações ficam na mesa. A Árvore abre em tela cheia e o [Moveset](componentes/moveset.md) abre em janela.
- **Contraste**: as abas, os rótulos dos atributos e o título da janela usam as cores do chumbo (texto e `--muted`), não as da ficha de pergaminho; todo texto passa no AA.

## Loja

A Loja abre em janela sobre a mesa e exibe saldo, prateleira, itens, tratamento e treino. A coluna recomenda somente ofertas que cabem no saldo. A relíquia disponível mais cara vem primeiro e abre os detalhes na Loja para confirmar. Tratamento recomendado quando alguém está ferido e treino que rende ponto compram direto pelo atalho. Com o corte de pontos do Ninja Experiente ativo, a Loja explica o efeito do treino nos detalhes e o atalho fica oculto. Saldo, HP e pontos refletem a compra na mesa.

## Baú da relíquia

O mesmo baú laqueado do [Arcade](run-arcade.md#demais-paradas-do-arcade). Na Campanha, no PC, ele ocupa o lado direito da tela em todas as recompensas.

- **Relíquia do chefe**: o baú fechado abre com um toque e três medalhões sobem em leque. Tocar um medalhão o marca e mostra raridade, nome e efeito na placa; só então o **Pegar** acende. A evolução da relíquia inicial leva o selo próprio no medalhão e na placa.
- **Tesouro**: o mesmo baú, com um medalhão só, já na placa; o botão é Continuar. Sem relíquia para dar, o baú não aparece e a tela diz que estava vazio.
- No modo Instantâneo, o baú já aparece aberto. Com menos movimento, as etapas trocam num passo curto.

## Paradas

Fora da luta, a Campanha usa a **composição do [Arcade](run-arcade.md#demais-paradas-do-arcade)**: a equipe fixa à esquerda e o conteúdo solto no grafite, sem placa nem quadro (`plateScreen` em `prototype/jornada/campaignPlate.ts`). A História segue na cena de pergaminho.

- **Equipe**: no PC, a mesma coluna da [mesa do mapa](#mesa-do-estrategista), na mesma largura, para não sair do lugar. No celular, a barra da run abaixo do conteúdo. No descanso, Árvore, Moveset e Loja funcionam; nas outras telas, a equipe abre a Ficha só para consulta. O fim da run não tem a barra no celular, porque o relatório já lista a equipe.
- **Fundo**: uma **pintura em tinta sumi** por tipo de tela, discreta, no canto inferior direito (`public/img/shinobi/sumi-*.webp`, só a tinta, com transparência): fogueira no descanso, estandarte na vitória, chapéu e kunai na derrota e na nova tentativa, lanterna no evento e no desconhecido, baú entre raízes no tesouro e nas relíquias, portão no estágio concluído e no novo ciclo. As pinturas coloridas dos estágios ficam no card do menu, na [abertura](#abertura-do-estágio) e no cabeçalho do mapa.
- **Cabeçalho**: o retrato de quem está em cena, uma linha pequena em dourado (a parada, o ciclo ou o estágio), o título na fonte do HUD e o **carimbo em losango** à direita: dourado com o kanji escuro para conquista (勝, 巻, 道, 報, 宝), vermelho para derrota e nova tentativa (敗, 火) e chumbo com o kanji dourado para o resto (謎, os selos dos eventos e o 火 do descanso). O carimbo entra com um assento curto; sem movimento no Instantâneo e com menos movimento.
- **Vitória**: os ganhos em linhas, cada uma com ícone, número em destaque e o que ele é (ryō, XP, ponto de talento, nível, recuperação). As linhas douradas são as de progresso, e a verde é a recuperação. As linhas entram uma a uma. **Elite e chefe**: a relíquia sai do [baú](#baú-da-relíquia) na mesma tela (um medalhão na elite, três no chefe), e o botão do baú fecha a tela. A vitória sobre o chefe é salva antes da escolha; retomar ali abre só o baú. **No PC**, o baú é o protagonista: ocupa o lado direito (perto de 400 px a 1440 × 900), com um brilho dourado, e a relíquia e o botão ficam lado a lado no pé. Os ganhos vão para o **Registro da luta**, abaixo da equipe (ryō, XP, pontos, nível e rodadas), e o cartão de cada ninja mostra em verde o que ele recuperou. No celular, os ganhos seguem acima do baú. Sem relíquia, o **Continuar** fecha.
- **Avisos** (nova tentativa, estágio concluído, novo ciclo, desconhecido revelado): a mesma composição, com o texto corrido.
- **Descanso**: "Escolha um" e as duas escolhas como peças de chumbo chanfradas, lado a lado, com ícone, nome e o ganho (Descansar: HP e chakra; Treinar: o ponto de talento ou o ryō com a árvore completa). O efeito fica na dica. Embaixo, a barra da equipe, com Ficha, Loja, Árvore e Moveset à mão.
- **Evento**: título, retrato de quem fala, a faixa **O que mudou** em chumbo, o texto e as opções no pé. O minijogo abre no lugar das opções, no mesmo lugar. Uma relíquia ganha no evento vem no baú.
- O tesouro e a relíquia do chefe usam o [baú](#baú-da-relíquia) na mesma composição.

## Fim da run

O **relatório de missão** usa a mesma composição.

- **Cabeçalho**: retrato do líder, o ciclo (ou o estágio, na primeira campanha), o resultado e o carimbo (勝 vitória, 敗 derrota, 報 fim do modo infinito).
- **Corpo**: o fecho em uma frase, o chip de **Recorde** quando houver e, no Ninja Experiente vencido, a pergunta do infinito. Depois, os três números (lutas vencidas, nível e melhor golpe), a **rota do estágio** em losangos com o ícone de cada nó (elite e chefe em dourado; o nó da queda em vermelho, com o aviso), a equipe (quem caiu em cinza), as relíquias e os talentos finais.
- **Ações**: **Seguir para o ciclo seguinte** é a principal quando a run continua, e **Voltar ao início** fica ao lado. No PC, o corpo rola por dentro e as ações ficam à vista. No celular, a página rola.

## Em aberto

- Cada estágio tem ilustração própria, noturna e sem pessoas (`g1`, a estrada ao entardecer; `g2`, a vila em chamas; `g3`, o esconderijo na floresta; [Vagas de ilustração](../visual.md#vagas-de-ilustração)).
