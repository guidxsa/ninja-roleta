# Contrato visual: Menus

Herda a [Base](../visual.md). Vale para o que fica fora da partida: o Portão, as telas de modo, o Registro, as janelas de perfil e avatar, a navegação e o voltar.

## Resumo

| | |
|---|---|
| **Finalidade** | Levar o jogador ao modo certo em um toque e mostrar quem ele é, sem competir com a arte |
| **Modo (Impeccable)** | Portão e telas de modo: *Experience* (a arte-chave é o palco). Registro e janelas: *Operate* (leitura e escolha rápidas) |
| **Identidade** | Painel ilustrado com letreiro em pincel; cards como placa no chumbo da barra, com filete dourado fino, canto cortado e a arte inteira; título numa placa de chumbo com o carimbo do modo; moldura de laca (barra lateral com a fita vermelha no item ativo, selo do perfil) |
| **Herda da Base** | Materiais, tipografia, tokens, foco, alvos de toque, faixas de tela, "cada peça no seu espaço" |
| **Pode quebrar** | Nada. É a superfície que define o padrão de navegação das outras |
| **Código** | `prototype/gate.ts`, `prototype/gateCover.ts`, `prototype/modeCard.ts`, `prototype/registry.ts`, `prototype/back.ts`, `prototype/roleta/screens/lobby.ts`, `prototype/jornada/index.ts` (telas de modo), `prototype/jornada/storyCover.ts`, `prototype/playerName.ts`; estilos em `prototype/styles/shinobi/` (`portao-home.css`, `cards-etiqueta.css`, `menus-chumbo.css`, `perfil-selo.css`, `jornada-modos.css`, `historia-capas.css`), `roleta-lobby.css` e `carousel.css` |
| **Cenários** | `gate.home*`, `gate.profile*`, `gate.avatar*`, `gate.name`, `roleta.lobby*`, `jornada.story.pick*`, `jornada.story.dialog*`, `jornada.path.setup*`, `jornada.path.menu*`, `jornada.path.random`, `meta.registry.*` |

**Peças que são contrato com o código** (o visual não muda): `data-choice` dos cards, `data-gate-mode` das capas do Portão, `data-nav` da navegação, `data-profile-open` e `data-profile-badge` (aba e selo do perfil), `data-avatar`, `data-avatar-preview`, `data-name-edit`, `data-display-name`, `data-tab-name`, `data-close`, `data-esc-close`, e as classes `.game-carousel*` (lidas pelo `carousel.cjs`).

## Composição comum das telas de modo

O Portão e as três telas de modo usam a mesma casca (`.gate.jhub`): um **painel** de arte com o letreiro em pincel e, embaixo, os **cards**.

### Moldura

`prototype/styles/shinobi/menus-moldura.css`. Decisão do usuário, depois de comparar no UI Lab três direções (tinta contemporânea, laca ousada, moldura premium) e um meio-termo entre elas. A moldura é moderna, e o mundo shinobi fica nos carimbos, nos selos e nos letreiros:
- **Card**: placa no chumbo da barra (`--sh-sumi-2`), com filete dourado fino e o canto de baixo à direita cortado em diagonal, fechado por um traço dourado. A arte acompanha o corte. Sem rolos de madeira.
- **Hover e foco nas telas de modo**: o filete fica vermelho, e a ação do card ("Jogar", "Escolher", "Sortear") acende em vermelho, com a ponta cortada. O Portão usa o destaque das [capas dos modos](#portão).
- **Painel**: sem moldura, com uma linha dourada embaixo, que o separa dos cards.
- Nenhuma peça de papel claro na navegação (tarefa `menus-chumbo`, 02/12/2026). O papel fica só nos objetos do mundo, como a ficha de cartaz do Livro Bingo ([Base](../visual.md#materiais)).

- **Celular e tablet** (até 1023px): o painel e os cards têm alturas fluidas comuns aos quatro menus (`--menu-panel-height` e `--menu-card-height`). Os cards ficam em pilha e, a partir de 600px, lado a lado. O Portão reúne as três capas num carrossel. Nas telas de modo, o **Voltar** vem depois dos cards. A navegação fica na barra inferior.
- **Desktop** (a partir de 1024px): os quatro menus usam a mesma grade de duas linhas, na proporção áurea de 1,618:1 entre o painel e a fileira de cards. A área útil parte da altura da janela (com o piso da Base) e reserva espaço para o **Voltar** e para o rodapé. O painel vai da barra lateral até a borda direita. A fileira de cards começa e termina na mesma altura nos quatro menus. Nas telas de modo, o **Voltar** fica no alto à esquerda, no eixo do letreiro.
- **Ilustrações dos painéis**: as quatro panorâmicas têm formato 3:1, com espaço à esquerda para o letreiro e os rostos dentro da altura visível. No celular, o foco de cada arte preserva o assunto principal. Os arquivos e os focos estão nas [vagas de ilustração](../visual.md#vagas-de-ilustração).
- **Sobre o painel** só ficam o letreiro e o **subtítulo** logo abaixo dele: a frase do Arcade, os estágios da Campanha e a citação da História (com o autor numa linha menor). O subtítulo usa HUD marfim com contorno de tinta e sombra dura. Arcade e Campanha usam maiúsculas em até duas linhas. A História segue o tratamento descrito na sua seção.

### Título dos cards

Todos os cards de modo usam o mesmo título (`prototype/styles/shinobi/menus-chumbo.css`, sobre a base de `cards-etiqueta.css`): as capas do Portão, Naruto e Sasuke na História, Aventureiro e Ninja Experiente no Arcade e na Campanha.

- **Placa de chumbo** (`--chumbo-painel`) com filete dourado, inclinada em −2° e com sombra dura.
- **Carimbo do modo** à esquerda do nome (`modeStamp()` em `prototype/art.ts`): vermelho, com o kanji em marfim, na forma do modo. É um anel com 運 no Arcade, um requadro de mangá com 話 na História e um losango com 道 na Campanha. Nos cards de caminho, o carimbo varia de 34 a 56 px na escala-base e acompanha a largura do card, inclusive na lâmina de partida salva. Os carimbos são decorativos.
- **Nome em letreiro**: pincel marfim, com a sombra dura vermelha dos letreiros, numa linha só. O tamanho acompanha a largura do card.

Decisão do usuário (02/12/2026, [estudo](https://claude.ai/artifact/QW5oddB2kNzq1jC5e25mYp)): a mistura da placa (caminho A) com o carimbo e o letreiro (caminho C).

- **O card mostra pouco texto**: o título, os números (chip) e a ação. A frase e o motivo de bloqueio vão na dica (`tip`) e no leitor de tela.
- Numa linha só, com o mesmo tamanho em todos os cards de uma faixa de tela.
- A placa fica no pé esquerdo. Na capa do Portão, ela fica acima dos controles do carrossel. Nas capas da História, o ⓘ fica no canto superior direito e os traços do carrossel, sob a placa. Nos cards de caminho, a ação fica no pé direito. Em card com menos de 560 px de largura, a ação desce uma linha e mantém o alinhamento à direita.
- A arte dos cards fica limpa no centro. Nos cards de caminho, um véu no pé apoia a placa e a ação; nas capas da História, uma vinheta nas bordas. Os chips sobre a arte têm fundo de chumbo.

Antes da identidade em chumbo, o título era uma etiqueta de papel, escolhida pelo usuário quando ele pediu para padronizar. Ela ficou no mesmo lugar e com o mesmo gesto, mas agora em chumbo.

### Fundos dos cards de caminho

As quatro artes da opção B do estudo usam WebP de 1600 × 900 px, até 400 KB cada, em `public/img/cenas/`. A face preenche a altura comum dos menus. O foco horizontal preserva o assunto nos cards estreitos, e o foco vertical mantém os detalhes no recorte panorâmico. As lâminas da Campanha usam o fundo do mesmo caminho no carrossel de partida salva. Sem imagem, a face usa `--chumbo-fundo`.

| Card | WebP | Assunto |
|---|---|---|
| Arcade · Aventureiro | `card-arcade.webp` | Mesa de sorteio com dados e pergaminho |
| Arcade · Ninja Experiente | `card-arcade-experiente.webp` | Dados escuros do sorteio proibido |
| Campanha · Aventureiro | `card-campanha.webp` | Estrada das lanternas e portão |
| Campanha · Ninja Experiente | `card-campanha-experiente.webp` | Ponte do desfiladeiro em tempestade |

### Carrossel

Os cards com mais de uma face (o card do Portão no celular, o Naruto na História, os cards com partida salva na Campanha, que abrem na partida salva) usam o mesmo carrossel (`prototype/carousel.cjs`, `styles/carousel.css`):
- troca pelo arraste, pelos indicadores (alvo de pelo menos 44px, no pé esquerdo) e pelas setas do teclado. A troca é sempre manual;
- os slides têm a mesma altura;
- com menos movimento, a troca é imediata;
- o leitor de tela anuncia "Slide n de N" e o nome do slide.

## Janelas

Um desenho só para as janelas dos menus: Ficha do ninja, avatar, Registro, perspectiva da História, escolha da classe e classe aleatória. A tela do nome usa o mesmo desenho, sem o X. Decisão do usuário (02/12/2026, [estudo](https://claude.ai/artifact/QW5oddB2kNzq1jC5e25mYp)): a aba de pasta (caminho C) com a capa de selo (caminho A), ajustada por ele para "como se fosse uma aba do Google".

- **Barra de abas**: a faixa do alto, em `--chumbo-fundo`, presa ao topo durante a rolagem, com um filete dourado embaixo.
- **Aba** (`.modal-tab`): a aba ativa tem o mesmo chumbo do corpo e se funde com ele, como num navegador. É um pouco mais larga que o título (pelo menos 60% da janela), com o canto direito em diagonal. Dentro dela ficam o selo vermelho da seção (忍 no perfil, no avatar e no nome; 歴 e os outros selos no Registro; o selo da perspectiva na História; 道 na classe), o título em HUD dourado (reticências se não couber; o nome inteiro fica no `aria-label` da janela) e o X. A aba tem pelo menos 44 px de altura no toque.
- **Corpo**: `--chumbo-painel` com filete dourado. As fichas internas (a da classe, a faixa da recompensa) são placas em `--chumbo-placa`.
- As janelas das runs (relíquias, moveset, talentos, a Ficha do Arcade) ficam fora desta regra até a vez da superfície delas.

## Portão

`gateScreen` em `prototype/gate.ts`, capas em `prototype/gateCover.ts`, estilo em `prototype/styles/shinobi/portao-home.css`.

- **Painel**: a pintura `portao`, com o Monte Hokage no centro, e o letreiro Ninshu Roots embaixo dos rostos, sobre os telhados, em todas as faixas. O foco mantém os cinco rostos e o portão nos recortes estreitos. Nada cobre os rostos.
- **Capas dos modos**: Arcade, História e Campanha, cada uma com a arte do painel da sua tela de modo (`arcade`, `jornada`, `caminho-ninja`) e só o título na placa, sem frase nem botão escrito. A frase do modo fica para o leitor de tela (`aria-describedby`). O toque na capa abre o modo.
  - **História**: a arte do Time 7 mantém o enquadramento original e recebe uma camada uniforme de chumbo a 25%.
  - **Hover e foco por teclado**: um filete dourado contorna a capa inteira, inclusive o chanfro, e a arte clareia levemente. Com menos movimento, o destaque é imediato.
  - **Até 1023px**: um card só, com os três modos no carrossel e a altura comum dos cards.
  - **Desktop**: um card por modo, lado a lado.
- **Perfil**:
  - **Até 1023px**: a **aba do perfil**, a mesma placa de chumbo dos títulos, presa ao alto da cena, no canto direito, com o avatar no lugar do carimbo e o nome em letreiro, quase toda sobre o céu.
  - **Desktop**: o [selo do perfil](#selo-do-perfil) na barra lateral. O painel fica livre.
- Não há conquistas nem números no Portão: ficam no Registro e na Ficha. A partida salva se retoma pela tela do modo.
- A citação aparece na faixa de frases do rodapé (`#quote-strip`), no desktop.

## Telas de modo

### Arcade

O lobby (`.gate.jgate.jhub.rlobby`):
- **Painel** `arcade`, com o letreiro "Modo Arcade" em ameixa e marfim rosado sobre o céu escuro da esquerda. A frase é o subtítulo, logo abaixo do letreiro, também no celular.
- **Dois cards sólidos**, de mesma altura, com os títulos e as ações alinhados: **Aventureiro** (`data-choice="spin"`) e **Ninja Experiente** (`data-choice="cycle"`). Os cards não têm leque de retratos (tarefa cards-sem-leque): arte, placa, ação e desempenho. A frase de cada caminho vai na dica do card e no leitor de tela.
- As [artes dos caminhos](#fundos-dos-cards-de-caminho) mostram duas mesas de sorteio. O desempenho daquele caminho fica no topo, num chip curto com o relógio, a palavra **Histórico** e os números ("Histórico · 8 runs · 2 vitórias · ciclo 1"), e a ação **Jogar** no pé. O caminho travado vira o **card Bloqueado** (ver abaixo).
- **Desempenho como atalho**: com runs no caminho, o chip é um botão (`.mode-cover-history`, `data-history`) que abre o Registro no Histórico do Arcade, só com as runs daquele caminho e um "Ver todas as runs" para limpar. Como botão não vai dentro de botão, o card vira um bloco (`.mode-card--split`, `data-cover`) com dois botões irmãos: `.mode-cover-hit`, que leva o `data-choice` e cobre o card inteiro, e o chip por cima dele.
- As últimas runs e as conquistas ficam no Registro.
- **Card Bloqueado** (`.mode-card--locked`, também no Ninja Experiente da Campanha): no lugar do card do caminho fechado, uma pintura de portão selado em chumbo, dourado e laca vermelha (`caminho-bloqueado.webp`). O cadeado dourado fica numa placa de laca, sobre o título "Bloqueado" e o nome do caminho em corpo menor. O requisito vai na dica e no leitor de tela. O card preserva o `data-choice` com `aria-disabled`.

### História

A tela `.jstory`:
- **Painel** `jornada`: a História, modo do mangá, é a única tela de modo em cor de mangá. Arcade e Campanha seguem com painéis escuros e pintados. A imagem do Time 7 mantém seu enquadramento e recebe uma camada uniforme de chumbo a 25% (variante D escolhida no estudo). O contorno escuro garante contraste AA para o letreiro "Modo História", a citação e o autor.
- **Card do Naruto**, com carrossel. A capa da perspectiva foca o Naruto no telhado à direita do Monte Hokage. **Nova partida** mostra a arte do primeiro arco. Com partida salva, **Continuar** mostra a arte do arco atual e a parada no alto. Um traço fino por slide fica sob a placa, com preenchimento em marfim no slide ativo.
- **Card do Sasuke** com a arte `perspectiva-sasuke` e o selo de chumbo **Em breve** no alto à esquerda.
- **Capas** com vinheta de chumbo nas bordas e cor plena no centro. As duas perspectivas usam placa no pé esquerdo e ⓘ no canto superior direito. O toque na capa da perspectiva abre a [janela da perspectiva](#janela-da-perspectiva).

#### Janela da perspectiva

`.jpersp`: a arte, a descrição, os quatro arcos com o progresso e **Começar a História**, ou **Continuar** e **Recomeçar a História** quando há partida salva. Ao escolher um arco, a imagem e a descrição mudam no mesmo painel; **Visão geral** volta à capa. A janela do Sasuke mostra a descrição e o aviso **Em breve**. X, fundo, Esc e voltar fecham a janela.

**Arcos**: em duas colunas no celular e em uma fileira a partir de 600px. Cada arco traz a arte, o número em selo (一 a 四) e o nome em letra de mão, com foco visível:
- **Concluído**: filete duplo dourado e marca de confirmação;
- **Você está aqui**: moldura e selo de laca com o nome do estado (acompanha a partida salva);
- **Próximo**: filete simples;
- **Ainda não alcançado**: moldura tracejada, cadeado e arte dessaturada.

### Campanha

A tela `.jcamp`:
- **Painel** `caminho-ninja`, com o letreiro "Modo Campanha" e o subtítulo "Três estágios, um chefe sorteado em cada", sem ⓘ. Os nomes dos estágios ficam só para o leitor de tela.
- **Dois cards sólidos**, com as [artes dos caminhos](#fundos-dos-cards-de-caminho). A frase fica na dica:
  - **Aventureiro**: a ação **Escolher** abre o cardápio de classes.
  - **Ninja Experiente**: sem leque nem selo de relíquia (a recompensa fica na janela); abre a classe aleatória.
- Com partida salva, o card do caminho vira um carrossel que **abre na partida salva** (`campaignCarouselMarkup` em `prototype/jornada/index.ts`), para a retomada aparecer sem tocar nos pontos; a nova aventura é o segundo slide (tarefa menus-retomada). A placa em pincel com carimbo em losango fica no pé esquerdo, e **Continuar aventura**, no pé direito. Capítulo, estágio e progresso ficam agrupados numa placa no alto à esquerda, junto dos pontos de navegação à direita. O fundo do card é a **pintura do estágio** em que a partida parou (`g1`, `g2` ou `g3`), e os losangos ao lado do estágio marcam os já alcançados; a nova aventura mantém a arte do caminho. Acima do capítulo, uma etiqueta em chumbo e dourado mostra a classe da run com o detalhe da build (`runClassLabel` em `prototype/jornada/index.ts`): o ícone e o nome do elemento no Comum e no Uchiha (com o segundo elemento, quando já saiu), **Prodígio** no Comum sem elemento e só o nome no Hyuuga. O recorde do infinito fica abaixo dos cards.
- **Cardápio** (`.jclass-menu`): a lista de classes, com o retrato grande e a descrição ao lado. O retrato acompanha a escolha e, no Comum, mostra o Prodígio sem elemento. Classes travadas: cadeado, contorno tracejado e texto legível. A janela mantém as dimensões e a posição de **Começar** ao trocar de classe; o espaço dos elementos fica reservado quando o grupo some.
- **Classe aleatória** (`.jrandom-class`): no alto, o emblema do sorteio (`.jrandom-emblem`), com as silhuetas em ouro e a interrogação num selo de laca em losango. As classes que podem sair ficam numa fileira de retratos com nome. Uma faixa de chumbo com o baú destaca a relíquia extra acima de **Sortear e começar**; a recompensa só aparece nessa faixa, não no parágrafo.

## Perfil

### Ficha

A **janela da Ficha** (`openProfileDialog` em `prototype/gate.ts`) abre pela aba do perfil (celular) e pelo selo (desktop), por cima da tela atual, também no meio da partida. No celular fica presa ao pé; no desktop, no centro.

- Avatar e nome no topo, sempre à vista, cada um com o lápis de editar ([perfil.md](../base/perfil.md#avatar)). O nome fica numa linha só e encolhe com a coluna; as linhas de números quebram só entre o rótulo e o valor.
- O avatar mostra o retrato com o fundo original da arte, num quadro de tinta com sombra dura, como os retratos do Livro Bingo.
- O **Registro do ninja** já vem aberto, com os números do perfil.
- **Escolha do avatar** (`openAvatarPicker`): grade por grupo (Origens, Aliados, Vilões). O bloqueado aparece em silhueta (o retrato sem recorte usa a silhueta genérica de cabeça e ombros), com o requisito na dica.
- **Tela do nome** (`prototype/playerName.ts`, primeira entrada no Arcade ou na Campanha): a mesma janela de chumbo, com a aba do selo 忍 e sem X (a tela tem **Agora não**); o campo usa o fundo da arena, com filete e foco dourado.

### Selo do perfil

No desktop, no pé da barra lateral, em todas as telas, inclusive no meio da partida (`profileBadge` em `prototype/gate.ts`, `prototype/styles/shinobi/perfil-selo.css`).

- Placa reta de laca, no chumbo da própria barra, com filete dourado, topo vermelho e grão.
- O avatar num medalhão redondo, com aro dourado e anel vermelho, como um selo de clã; o nome em manuscrita (até duas linhas) e o rótulo "Ficha".
- O toque abre a janela da Ficha. O selo acompanha a troca do avatar e do nome.
- É a moldura do jogo, como o perfil nos clientes de jogo. Decisão do usuário, entre papel, laca, laca com medalhão e cartão arredondado.

## Navegação

- **Barra lateral** (desktop, `#side-nav`): a marca, Início, Arcade, História e Campanha, as quatro seções do Registro e, no pé, o selo do perfil. Conserva largura, tamanho e alinhamento em todas as telas. O item ativo é uma fita vermelha com a ponta cortada; o hover marca um traço vermelho à esquerda.
- **Barra inferior** (até 1023px no Portão e nas telas de modo, `#gate-nav`): Início, Arcade, História, Campanha e Registro, com alvos de pelo menos 44px. A aba ativa tem um traço vermelho com as pontas cortadas.
- **Ferramentas**: no PC, Instantâneo, Animado, Efeitos e Música ficam no pé da barra lateral, acima do selo do perfil. Abaixo do filete, cada ferramenta ocupa uma linha com ícone e nome alinhados à esquerda, espaçamento uniforme e alvo de pelo menos 44 px. No celular, a faixa do alto reúne Instantâneo, Animado, Efeitos, Música e Registro à direita, só com ícones e alvos de 44 px. A barra inferior leva ao Início (decisão do usuário, 02/12/2026). Nas telas de run, a volta ao Portão fica no Abandonar.

### Voltar e Esc

`prototype/back.ts`. O Esc fecha a camada de cima, nesta ordem: a dica, o campo em edição, o painel aberto dentro da janela ou da tela (marcado com `data-esc-close`, como a ficha do Livro Bingo no desktop), a janela e a página (a tela com botão de voltar, como as telas de modo). Com uma janela sobre outra, só a de cima responde.

O voltar do navegador (e do Android) faz o mesmo: cada janela, o Registro inclusive, põe uma entrada no histórico; trocar de aba não empilha. No Portão, o voltar sai da página, sem armadilha. Dentro da partida, o Esc não tira o jogador da luta, e o voltar pede a mesma confirmação do botão do Portão.

## Registro

`openRegistry` em `prototype/registry.ts`. Histórico, Livro Bingo, Relíquias e Conquistas abrem numa **janela por cima da tela atual**, também no meio da partida, que continua de onde estava ao fechar.

- **Celular**: a janela ocupa a tela inteira, cobre a barra inferior e respeita as bordas seguras. **Desktop**: moldura chanfrada de até 1320px de largura e 92% da altura.
- A [janela](#janelas) com a aba do selo da seção, o título e o X, que fica ao alcance durante a rolagem. As quatro abas de laca têm mais destaque que os seletores, e todos usam alvos de pelo menos 44px.
- A janela abre no modo do contexto ([perfil](../base/perfil.md)). O Histórico e o Livro Bingo têm seletores por modo (Arcade, História, Campanha); as Relíquias e as Conquistas separam, nesta ordem, Todas, Arcade e História e Campanha (a mesma ordem da navegação).
- **Histórico**: o Arcade tem os filtros Geral, Origens e Caminhos; História e Campanha mostram o save do modo, as runs terminadas e as conquistas; a Campanha mostra o recorde. Cada run é uma linha-botão (`aria-expanded`): o símbolo da origem ou da classe com o ícone do modo no canto, o nome, a data e até onde foi, os chips de caminho e resultado (a etiqueta **Infinito · ciclo N** leva ícone dourado) e uma seta. Aberta, mostra os detalhes numa lista de rótulo e valor e, no Arcade, os vilões em ordem com o retrato e a marca de vitória ou derrota. Mais de uma linha pode ficar aberta, para comparar. Run antiga sem detalhes mostra a nota "detalhes não registrados".
- **Livro Bingo**: contrato próprio ([Livro Bingo](componentes/livro-bingo.md)).
- A entrada da janela e a saída do véu são breves, e imediatas com menos movimento. O X, o fundo, o Esc e o voltar fecham; o **Continuar** de uma partida salva fecha a janela e segue pela confirmação de sair da partida.

## Em aberto

- O cenário `jornada.entry` do UI Lab guarda a entrada antiga, com História e Campanha num só lugar. Não está no jogo.
