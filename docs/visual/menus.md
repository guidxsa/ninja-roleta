# Contrato visual: Menus

Herda a [Base](../visual.md). Vale para o que fica fora da partida: o Portão, as telas de modo, o Registro, as janelas de perfil e avatar, a navegação e o voltar.

> **A converter neste lote.** A [Base](../visual.md#materiais) agora é chumbo, com o papel só nos objetos do mundo. Aqui, o que ainda é papel: a etiqueta do título dos cards, as tiras dos painéis, a aba do perfil, a capa do Registro e a tela do nome. Até a tarefa desta superfície, este contrato descreve a tela como ela está, e o que diz papel aqui vale só para ela.

## Resumo

| | |
|---|---|
| **Finalidade** | Levar o jogador ao modo certo em um toque e mostrar quem ele é, sem competir com a arte |
| **Modo (Impeccable)** | Portão e telas de modo: *Experience* (a arte-chave é o palco). Registro e janelas: *Operate* (leitura e escolha rápidas) |
| **Identidade** | Painel noturno com letreiro em pincel; cards como placa no chumbo da barra, com filete dourado fino, canto cortado e a arte inteira; título em etiqueta de papel; moldura de laca (barra lateral com a fita vermelha no item ativo, selo do perfil) |
| **Herda da Base** | Materiais, tipografia, tokens, foco, alvos de toque, faixas de tela, "cada peça no seu espaço" |
| **Pode quebrar** | Nada. É a superfície que define o padrão de navegação das outras |
| **Código** | `prototype/gate.ts`, `prototype/gateCover.ts`, `prototype/modeCard.ts`, `prototype/registry.ts`, `prototype/back.ts`, `prototype/roleta/screens/lobby.ts`, `prototype/jornada/index.ts` (telas de modo), `prototype/jornada/storyCover.ts`; estilos em `prototype/styles/shinobi/` (`portao-home.css`, `cards-etiqueta.css`, `perfil-selo.css`, `jornada-modos.css`, `historia-capas.css`), `roleta-lobby.css` e `carousel.css` |
| **Cenários** | `gate.home*`, `gate.profile*`, `gate.avatar*`, `gate.name`, `roleta.lobby*`, `jornada.story.pick*`, `jornada.story.dialog*`, `jornada.path.setup*`, `jornada.path.menu*`, `jornada.path.random`, `meta.registry.*` |

**Peças que são contrato com o código** (o visual não muda): `data-choice` dos cards, `data-gate-mode` das capas do Portão, `data-nav` da navegação, `data-profile-open` e `data-profile-badge` (aba e selo do perfil), `data-avatar`, `data-avatar-preview`, `data-name-edit`, `data-display-name`, `data-tab-name`, `data-close`, `data-esc-close`, e as classes `.game-carousel*` (lidas pelo `carousel.cjs`).

## Composição comum das telas de modo

O Portão e as três telas de modo usam a mesma casca (`.gate.jhub`): um **painel** de arte com o letreiro em pincel e, embaixo, os **cards**.

### Moldura

`prototype/styles/shinobi/menus-moldura.css`. Decisão do usuário, depois de comparar no UI Lab três direções (tinta contemporânea, laca ousada, moldura premium) e um meio-termo entre elas. A moldura é moderna, e o mundo de papel e tinta fica nas etiquetas e no selo:
- **Card**: placa no chumbo da barra (`--sh-sumi-2`), com filete dourado fino e o canto de baixo à direita cortado em diagonal, fechado por um traço dourado. A arte acompanha o corte. Sem rolos de madeira.
- **Hover e foco**: o filete fica vermelho, e a ação do card ("Girar", "Escolher", "Sortear") acende em vermelho, com a ponta cortada.
- **Painel**: sem moldura, com uma linha dourada embaixo, que o separa dos cards.
- A moldura já é chumbo. O que resta de papel (a etiqueta do título, as tiras do painel, a aba do perfil, a capa do Registro e o registro ninja da tela do nome) muda na tarefa dos Menus deste lote ([Base](../visual.md#materiais)).

- **Celular** (até 1023px no Portão e nas telas de modo): painel, cards em pilha e, nas telas de modo, o **Voltar** depois dos cards. A partir de 600px, os cards ficam lado a lado. A navegação fica na barra inferior.
- **Desktop** (a partir de 1024px): o painel vai da barra lateral até a borda direita, sem coluna à direita, e os cards ficam lado a lado embaixo, na mesma altura em todas as telas. Nas telas de modo, o **Voltar** fica no alto à esquerda, no eixo do letreiro.
- **Sobre o painel** só ficam o letreiro e a tira de papel que pertence a ele (a frase do Arcade, os estágios da Campanha, a citação da História). Nada mais cobre a arte.

### Título dos cards

Todos os cards de modo usam a mesma **etiqueta de papel** no título (`prototype/styles/shinobi/cards-etiqueta.css`): as capas do Portão, Naruto e Sasuke na História, Aventureiro e Ninja Experiente no Arcade e na Campanha.

- Papel com grão, tinta escura, pincel (`--font-display`), inclinação de −2° e sombra dura. É o mesmo objeto da frase do painel do Arcade.
- Numa linha só, com o mesmo tamanho em todos os cards de uma faixa de tela.
- **O card mostra pouco texto**: etiqueta, números (chip) e ação. A frase e o motivo de bloqueio vão na dica (`tip`) e no leitor de tela.
- No pé esquerdo do card. Nos cards com arte, acima dos pontos do carrossel e do ⓘ; nos cards sólidos, entre os retratos e a linha da descrição e da ação.
- A arte dos cards fica limpa, sem sombra no centro; só os controles do pé têm fundo escuro.

Decisão do usuário, que pediu para padronizar. Ele escolheu a etiqueta entre ela e uma faixa de tinta embaixo, e o pincel entre ele e a manuscrita.

### Carrossel

Os cards com mais de uma face (o pergaminho do Portão no celular, o Naruto na História, os cards com partida salva na Campanha) usam o mesmo carrossel (`prototype/carousel.cjs`, `styles/carousel.css`):
- troca pelo arraste, pelos pontos (alvo de 44px, no canto inferior esquerdo) e pelas setas do teclado, sem troca automática;
- os slides têm a mesma altura;
- com menos movimento, a troca é imediata;
- o leitor de tela anuncia "Slide n de N" e o nome do slide.

## Portão

`gateScreen` em `prototype/gate.ts`, capas em `prototype/gateCover.ts`, estilo em `prototype/styles/shinobi/portao-home.css`.

- **Painel**: a pintura `portao`, com o Monte Hokage no centro, e o letreiro Ninshu Roots embaixo dos rostos, sobre os telhados, em todas as faixas. O foco mantém os cinco rostos e o portão nos recortes estreitos. Nada cobre os rostos.
- **Capas dos modos**: Arcade, História e Campanha, cada uma com a arte do painel da sua tela de modo (`arcade`, `jornada`, `caminho-ninja`) e só o título na etiqueta, sem frase nem botão escrito. A frase do modo fica para o leitor de tela (`aria-describedby`). O toque na capa abre o modo.
  - **Até 1023px**: um pergaminho só, com os três modos no carrossel. Quadrado até 599px e 16:9 a partir de 600px.
  - **Desktop**: um pergaminho por modo, lado a lado.
- **Perfil**:
  - **Até 1023px**: a **aba do perfil**, uma etiqueta de papel presa ao alto da cena, no canto direito, com o avatar e o nome, quase toda sobre o céu.
  - **Desktop**: o [selo do perfil](#selo-do-perfil) na barra lateral. O painel fica livre.
- Não há conquistas nem números no Portão: ficam no Registro e na Ficha. A partida salva se retoma pela tela do modo.
- A citação aparece na faixa de frases do rodapé (`#quote-strip`), no desktop.

## Telas de modo

### Arcade

O lobby (`.gate.jgate.jhub.rlobby`):
- **Painel** `arcade`, com o letreiro "Modo Arcade" em ameixa e marfim rosado sobre o céu escuro da esquerda. A frase fica numa tira de pergaminho no canto inferior, também no celular.
- **Dois cards sólidos**, de mesma altura, com os leques, os títulos e as ações alinhados. A frase de cada caminho vai na dica do card e no leitor de tela:
  - **Aventureiro** (`data-choice="spin"`): os sete retratos das origens sorteáveis num leque que cresce com o card;
  - **Ninja Experiente** (`data-choice="cycle"`): um adversário de cada luta, com moldura de laca no retrato do chefe.
- Os cards usam tinta violeta ou ameixa e linhas que lembram a roleta. O desempenho daquele caminho fica no topo, num chip curto ("8 runs · 2 vitórias · ciclo 1"), e a ação no pé. O card travado mostra o cadeado, e o requisito fica na dica.
- As últimas runs e as conquistas ficam no Registro.

### História

A tela `.jstory`:
- **Painel** `jornada`, com o letreiro "Modo História" e uma citação em pergaminho.
- **Card do Naruto**, com carrossel: a capa da perspectiva; **Nova partida**, com a arte do primeiro arco; e, com partida salva, **Continuar**, com a arte do arco atual e a parada no alto. O ⓘ abre a [janela da perspectiva](#janela-da-perspectiva).
- **Card do Sasuke**: a capa com a arte `perspectiva-sasuke` e o selo **Em breve**.
- A ilustração diurna identifica o Naruto e a noturna, o Sasuke, sobre o mesmo grafite.

#### Janela da perspectiva

`.jpersp`: a arte, a descrição, os quatro arcos com o progresso e **Começar a História**, ou **Continuar** e **Recomeçar a História** quando há partida salva. Ao escolher um arco, a imagem e a descrição mudam no mesmo painel; **Visão geral** volta à capa. A janela do Sasuke mostra a descrição e o aviso **Em breve**. X, fundo, Esc e voltar fecham a janela.

**Arcos**: em duas colunas no celular e em uma fileira a partir de 600px. Cada arco traz a arte, o número em selo (一 a 四) e o nome em letra de mão, com foco visível:
- **Concluído**: filete duplo dourado e marca de confirmação;
- **Você está aqui**: moldura e selo de laca com o nome do estado (acompanha a partida salva);
- **Próximo**: filete simples;
- **Ainda não alcançado**: moldura tracejada, cadeado e arte dessaturada.

### Campanha

A tela `.jcamp`:
- **Painel** `caminho-ninja`, com o letreiro "Modo Campanha" e uma tira de pergaminho só com o título ("Três estágios, um chefe sorteado em cada"). Os estágios ficam na dica da tira, que recebe foco pelo teclado.
- **Dois cards sólidos**, em verde e linhas de mapa, com a frase na dica:
  - **Aventureiro**: os retratos das classes em leque (`.jclass-fan`); abre o cardápio de classes;
  - **Ninja Experiente**: silhuetas em papel claro, a interrogação e o bônus de relíquia (`.jfan-mystery`); abre a classe aleatória.
- Cada partida salva aparece no segundo slide do card do seu caminho. O recorde do infinito fica abaixo dos cards.
- **Cardápio** (`.jclass-menu`): a lista de classes, com o retrato grande e a descrição ao lado. O retrato acompanha a escolha e, no Comum, mostra o Prodígio sem elemento. Classes travadas: cadeado, contorno tracejado e texto legível. A janela mantém as dimensões e a posição de **Começar** ao trocar de classe; o espaço dos elementos fica reservado quando o grupo some.
- **Classe aleatória** (`.jrandom-class`): as classes que podem sair numa fileira de retratos com nome; uma faixa de papel com o baú destaca a relíquia extra acima de **Sortear e começar**.

## Perfil

### Ficha

A **janela da Ficha** (`openProfileDialog` em `prototype/gate.ts`) abre pela aba do perfil (celular) e pelo selo (desktop), por cima da tela atual, também no meio da partida. No celular fica presa ao pé; no desktop, no centro.

- Avatar e nome no topo, sempre à vista, cada um com o lápis de editar ([perfil.md](../base/perfil.md#avatar)). O nome fica numa linha só e encolhe com a coluna; as linhas de números quebram só entre o rótulo e o valor.
- O avatar mostra o retrato com o fundo original da arte, num quadro de tinta com sombra dura, como os retratos do Livro Bingo.
- O **Registro do ninja** já vem aberto, com os números do perfil.
- **Escolha do avatar** (`openAvatarPicker`): grade por grupo (Origens, Aliados, Vilões). O bloqueado aparece em silhueta (o retrato sem recorte usa a silhueta genérica de cabeça e ombros), com o requisito na dica.
- **Tela do nome** (`prototype/playerName.ts`, primeira entrada no Arcade ou na Campanha): o registro ninja em papel, com o selo 忍.

### Selo do perfil

No desktop, no pé da barra lateral, em todas as telas, inclusive no meio da partida (`profileBadge` em `prototype/gate.ts`, `prototype/styles/shinobi/perfil-selo.css`).

- Placa reta de laca, no chumbo da própria barra, com filete dourado, topo vermelho e grão.
- O avatar num medalhão redondo, com aro dourado e anel vermelho, como um selo de clã; o nome em manuscrita (até duas linhas) e o rótulo "Ficha".
- O toque abre a janela da Ficha. O selo acompanha a troca do avatar e do nome.
- É a moldura do jogo, como o perfil nos clientes de jogo. Decisão do usuário, entre papel, laca, laca com medalhão e cartão arredondado.

## Navegação

- **Barra lateral** (desktop, `#side-nav`): a marca, Início, Arcade, História e Campanha, as quatro seções do Registro e, no pé, o selo do perfil. Conserva largura, tamanho e alinhamento em todas as telas. O item ativo é uma fita vermelha com a ponta cortada; o hover marca um traço vermelho à esquerda.
- **Barra inferior** (até 1023px no Portão e nas telas de modo, `#gate-nav`): Início, Arcade, História, Campanha e Registro, com alvos de pelo menos 44px. A aba ativa tem um traço vermelho com as pontas cortadas.
- **Ferramentas**: no PC, Instantâneo, Animado, Som e Música ficam no pé da barra lateral, acima do selo do perfil, e não há aba no topo. No celular, um selo redondo com a folha de Konoha no canto superior direito abre a barra por toque, foco do teclado ou mouse; aberta por toque ou clique, ela vira uma folha sobre um fundo escurecido, com **Fechar**, e não cobre o topo da tela sem aviso. Os controles ficam acessíveis enquanto têm foco. A barra recolhe ao sair, tocar fora, tocar de novo na alça, usar Fechar ou Esc. Com menos movimento, a troca é imediata.

### Voltar e Esc

`prototype/back.ts`. O Esc fecha a camada de cima, nesta ordem: a dica, o campo em edição, o painel aberto dentro da janela ou da tela (marcado com `data-esc-close`, como a ficha do Livro Bingo no desktop), a janela e a página (a tela com botão de voltar, como as telas de modo). Com uma janela sobre outra, só a de cima responde.

O voltar do navegador (e do Android) faz o mesmo: cada janela, o Registro inclusive, põe uma entrada no histórico; trocar de aba não empilha. No Portão, o voltar sai da página, sem armadilha. Dentro da partida, o Esc não tira o jogador da luta, e o voltar pede a mesma confirmação do botão do Portão.

## Registro

`openRegistry` em `prototype/registry.ts`. Histórico, Livro Bingo, Relíquias e Conquistas abrem numa **janela por cima da tela atual**, também no meio da partida, que continua de onde estava ao fechar.

- **Celular**: a janela ocupa a tela inteira, cobre a barra inferior e respeita as bordas seguras. **Desktop**: moldura chanfrada de até 1320px de largura e 92% da altura.
- A capa de pergaminho reúne o selo da seção, o título manuscrito e o X, que fica ao alcance durante a rolagem. As quatro abas de laca têm mais destaque que os seletores, e todos usam alvos de pelo menos 44px.
- A janela abre no modo do contexto ([perfil](../base/perfil.md)). O Histórico e o Livro Bingo têm seletores por modo (Arcade, História, Campanha); as Relíquias e as Conquistas separam, nesta ordem, Todas, Arcade e História e Campanha (a mesma ordem da navegação).
- **Histórico**: o Arcade tem os filtros Geral, Origens e Caminhos; História e Campanha mostram o save do modo, as runs terminadas e as conquistas; a Campanha mostra o recorde. Cada run é uma linha-botão (`aria-expanded`): o símbolo da origem ou da classe com o ícone do modo no canto, o nome, a data e até onde foi, os chips de caminho e resultado (a etiqueta **Infinito · ciclo N** leva ícone dourado) e uma seta. Aberta, mostra os detalhes numa lista de rótulo e valor e, no Arcade, os vilões em ordem com o retrato e a marca de vitória ou derrota. Mais de uma linha pode ficar aberta, para comparar. Run antiga sem detalhes mostra a nota "detalhes não registrados".
- **Livro Bingo**: contrato próprio ([Livro Bingo](componentes/livro-bingo.md)).
- A entrada da janela e a saída do véu são breves, e imediatas com menos movimento. O X, o fundo, o Esc e o voltar fecham; o **Continuar** de uma partida salva fecha a janela e segue pela confirmação de sair da partida.

## Em aberto

- O cenário `jornada.entry` do UI Lab guarda a entrada antiga, com História e Campanha num só lugar. Não está no jogo.
