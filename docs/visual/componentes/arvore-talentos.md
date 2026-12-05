# Contrato visual: Árvore de talentos

Herda a [Base](../../visual.md). Vale para a árvore de talentos da História e da Campanha. As regras dos talentos estão em [talentos.md](../../jornada/talentos.md).

> **Ramos em abas a converter.** A árvore em raízes do Comum usa a mesa e as placas de chumbo. Nas telas em abas, a carta pintada é um objeto de papel e o painel do talento e as abas seguem a apresentação atual até a conversão desses componentes.

## Resumo

| | |
|---|---|
| **Finalidade** | Ver a build inteira, escolher o próximo talento e sentir cada aprendizado |
| **Modo (Impeccable)** | *Operate*, com um momento de *Experience* ao aprender |
| **Identidade** | A mesa de chumbo em círculos gravados no Comum e a carta pintada nas árvores em abas |
| **Herda da Base** | Materiais, foco (anel próprio nos selos), alvos de toque, acabamento (estado ativo com anel e sombra dura) |
| **Pode quebrar** | O tema de cor de cada classe, que é parte da identidade dela |
| **Código** | `prototype/jornada/talentTree.ts`, `prototype/jornada/branchScenery.ts`; árvore em raízes em `rootTreeScreen.ts` (tela) e `rootTree.ts` (posições, ícone do ramo e névoa); estilos `jornada-tree.css`, `shinobi/mapa-arvore.css` |
| **Cenários** | `jornada.talents`; árvore em raízes: `jornada.talents:raizes-inicio`, `:raizes`, `:raizes-centro`, `:path` |

**Peças que são contrato com o código**: `data-tab`, `data-branch`, os botões dos selos e o botão Aprender. Na árvore em raízes: `.jt-rooted`, `.jt-rlayout` (`.detail-on`), `.jt-plot` (`.is-sector`), `.jt-rnode` (`data-node`, `.mark`, `.sel`, `.is-route`, `.dim`, `.just`), `.jt-rseal` (`look-*`, `tier-*`), `.jt-ricons`, `.jt-rtag`, `.jt-rname`, `.jt-rrow`, `.jt-rbranches` (`data-goto`), `.jt-rkey` (`data-filter`), `.jt-rroute` (`.jt-rroute-go`), `.jt-rdetail` (`data-dismiss`, `data-buy`, `data-learn`), `data-overview`, `data-route`.

## Regras

- **Tema da classe**: o fundo de cada árvore repete discretamente o símbolo da classe na roleta do Arcade. As abas mantêm as cores da classe e a paisagem e o símbolo da carta acompanham a classe e o ramo.
- **Selos e traços**: cada talento é um selo em losango; os traços acendem na cor da classe quando aprendidos. O que dá para aprender pulsa algumas vezes; o caminho fechado fica tracejado e riscado. Talentos com níveis mostram marcas de nível embaixo.
- **Ramos em abas**, com a marca de quem tem algo para comprar. No desktop largo, a carta do ramo fica à esquerda e o detalhe do talento (nome, efeito, nível e custo) à direita. No celular, o detalhe fica no rodapé.
- **Tocar seleciona**: o detalhe mostra o efeito, o nível e o botão **Aprender** ou **Subir para o nível N**.
- **Combinações**: aparecem no pé dos dois ramos que ligam, com selo redondo, linha tracejada e o nome do ramo parceiro; o detalhe diz de quais ramos é e o que falta aprender. Na árvore em raízes (Comum), viram **encontro**, **confluência** e **centro** ([abaixo](#árvore-em-raízes-comum)).

## Árvore em raízes (Comum)

Tela única (`prototype/jornada/rootTreeScreen.ts`), do estudo de desenho aprovado pelo usuário em 05/12/2026. Sem câmera, zoom, arrasto e mapa pequeno.

- **Cabeçalho**: placa de chumbo com o retrato em losango de carta da Campanha, o título, o contador de pontos e o botão de fechar.
- **Mapa fixo**: o círculo inteiro cabe no quadro de chumbo, com anéis gravados e placas de filete dourado. As raízes ficam na borda e os ramos sobem para dentro: bifurcação, meio, avançado, encontros entre ramos vizinhos, confluências e o centro no meio. O nome de cada ramo fica junto da raiz: do lado de fora no PC; em cima ou embaixo dela no celular, crescendo para dentro do quadro.
- **Ícone do ramo**: todo selo leva o ícone do seu ramo; o do Elemento é o do elemento da run. As combinações levam os ícones dos ramos que juntam: dois no encontro, três na confluência. O centro leva o emblema do Comum da roleta do Arcade (`crest('common')`).
- **Selos**: losango até o avançado; círculo do encontro ao centro, que é o maior. O avançado e a confluência têm aro duplo. No mapa inteiro do celular, as marcas intermediárias ficam compactas e sem ícone. O emblema do Comum orienta a leitura do mapa mesmo com o talento central na névoa.
- **Estados**:
  - selo de ouro: aprendido;
  - laca vermelha: pode aprender;
  - contorno dourado com ponto: sem pontos;
  - contorno claro sobre chumbo: próximo passo;
  - contorno tracejado com risco: caminho fechado;
  - névoa: contorno apagado, sem nome nem toque. O emblema do centro é a única marca na névoa com símbolo.
- **Recorte do ramo**: a lista dos ramos, com o ícone e o progresso em etapas (raiz, bifurcação, meio e avançado, de 4), abre o recorte. Ele mostra o ramo em fileiras com nome: da raiz ao avançado, depois os dois encontros com os vizinhos e as confluências de que ele faz parte. Os alvos têm 44 px e os nomes ficam sob os selos. **Mapa inteiro** volta.
- **Legenda de estados**: cada estado é um botão que filtra o mapa e apaga o resto; tocar de novo desfaz.
- **Rota sugerida** ([regra](../../jornada/talentos.md#rota-sugerida)): traço e aro tracejados no vermelho de destaque. O cartão da rota mostra o alvo e o custo, e tocar nele abre a ficha do alvo. O botão Rota liga e desliga o traçado.
- **Ficha embaixo**: mostra o selo, o nome, o tipo e os ramos, o efeito, o nível e o dano, e as linhas **Pede**, **Abre** e **Fecha**, com o estado e o **Aprender**. Esc, o X e tocar de novo no selo fecham a ficha. No celular, ela entra no lugar da rota e da legenda. No PC, ocupa uma faixa de três colunas sob o mapa. A faixa fica vazia com a ficha fechada e o mapa mantém as dimensões ao abrir ou fechar a ficha.
- **Celular** (abaixo de 900 px):
  - a ordem é mapa, ramos em grade de 3, ficha ou rota, e legenda;
  - no mapa inteiro, só raízes, encontros e centro aceitam toque (ficam a 44 px uns dos outros); o resto do ramo é marca, escolhida no recorte.
- **PC**: coluna da esquerda com os ramos e o progresso, a rota e a legenda; o mapa à direita; todo selo que não está na névoa aceita clique.
- **Monitor grande** (a partir de 2200 × 1200 px): a mesa usa a largura útil até 3600 px. A árvore tem sua própria unidade fluida, até 1,8×, para dimensionar a coluna, a ficha, os textos, os selos e os alvos. O mapa ocupa a altura disponível acima da faixa reservada para a ficha.
- **Teclado**: Tab segue a ordem do mapa; as setas andam até o selo tocável mais perto naquela direção.
- As outras classes seguem com os ramos em abas até ganharem a forma de raízes.

## Movimento próprio

Aprender carimba o selo e pinta o traço; o contador de pontos afunda; o nível novo pinga como tinta; o caminho recusado da bifurcação é riscado da esquerda para a direita; no talento final, o kanji do ramo (影 幻 縁 油 火 風) acende atrás do selo e o aro dourado abre. Com menos movimento, ficam só a cor e a opacidade.

## Em aberto

- Nada pendente registrado aqui.
