# Contrato visual: Árvore de talentos

Herda a [Base](../../visual.md). Vale para a árvore de talentos da História e da Campanha. As regras dos talentos estão em [talentos.md](../../jornada/talentos.md).

> **A converter neste lote.** A [Base](../../visual.md#materiais) agora é chumbo, com o papel só nos objetos do mundo. Aqui, a carta pintada da árvore é objeto e fica em papel; o painel do talento e as abas viram chumbo na tarefa dos componentes. Até a tarefa desta superfície, este contrato descreve a tela como ela está, e o que diz papel aqui vale só para ela.

## Resumo

| | |
|---|---|
| **Finalidade** | Ver a build inteira, escolher o próximo talento e sentir cada aprendizado |
| **Modo (Impeccable)** | *Operate*, com um momento de *Experience* ao aprender |
| **Identidade** | Uma carta com a paisagem e o símbolo da classe e do ramo; talentos como selos em losango ligados por traços de tinta |
| **Herda da Base** | Materiais, foco (anel próprio nos selos), alvos de toque, acabamento (estado ativo com anel e sombra dura) |
| **Pode quebrar** | O tema de cor de cada classe, que é parte da identidade dela |
| **Código** | `prototype/jornada/talentTree.ts`, `prototype/jornada/branchScenery.ts`; árvore em raízes em `rootTree.ts` (anéis e névoa) e `treeCamera.ts` (câmera); estilos `jornada-tree.css`, `shinobi/mapa-arvore.css` |
| **Cenários** | `jornada.talents`; árvore em raízes: `jornada.talents:raizes-inicio`, `:raizes`, `:raizes-centro`, `:path` |

**Peças que são contrato com o código**: `data-tab`, `data-branch`, os botões dos selos e o botão Aprender. Na árvore em raízes: `data-node`, `data-zoom`, `data-center`, `data-route`, `data-learn`, `.jt-root`, `.jt-stage`, `.jt-mini`, `.jt-mini-view`, `.jt-detail`; os estados `st-owned`, `st-available`, `st-next`, `st-fog`, `st-excluded`; os anéis `ring-root` a `ring-center`; as marcas `is-route`, `no-points`, `can-up`, `sel`; e `.far` na vista de longe.

## Regras

- **Tema da classe**: cor, padrão de fundo e brasão. Naruto: laranja e espiral. Comum: a folha, na cor do elemento. Prodígio: verde e vermelho com faixas. Uchiha: vermelho e preto com tomoe. Hyuuga: lavanda com hexagrama. A paisagem e o símbolo da carta acompanham a classe e o ramo.
- **Selos e traços**: cada talento é um selo em losango; os traços acendem na cor da classe quando aprendidos. O que dá para aprender pulsa algumas vezes; o caminho fechado fica tracejado e riscado. Talentos com níveis mostram marcas de nível embaixo.
- **Ramos em abas**, com a marca de quem tem algo para comprar. No desktop largo, a carta do ramo fica à esquerda e o detalhe do talento (nome, efeito, nível e custo) à direita. No celular, o detalhe fica no rodapé.
- **Tocar seleciona**: o detalhe mostra o efeito, o nível e o botão **Aprender** ou **Subir para o nível N**.
- **Combinações**: aparecem no pé dos dois ramos que ligam, com selo redondo, linha tracejada e o nome do ramo parceiro; o detalhe diz de quais ramos é e o que falta aprender. Na árvore em raízes (Comum) viram **encontro** (dois ramos), **confluência** (três ramos, o selo cita os outros dois) e **centro** (aparece em todos os ramos com "+ centro"; o detalhe diz "Centro da árvore" e quantas confluências faltam). Na árvore em raízes, o detalhe também diz o que o talento **pede** (com o que já tem marcado) e o que ele **abre**.

## Árvore em raízes (Comum)

- **Um círculo só, sem abas**: as raízes na borda, os ramos subindo para dentro (bifurcação, meio, avançado com aro duplo), os encontros entre ramos vizinhos, as confluências mais perto do meio e o centro no meio. O nome do ramo fica fora da raiz.
- **Câmera**: arrastar move, pinça e roda do mouse aproximam, e há botões de aproximar, afastar e ver a árvore inteira. Limites: o zoom mínimo mostra a árvore inteira e o meio da vista não sai da borda, para o jogador nunca se perder. De longe, os nomes somem e ficam só os selos.
- **Tocar aproxima e soltar volta**: tocar num talento aproxima nele e abre o detalhe; tocar de novo nele ou num espaço vazio fecha o detalhe e volta à vista de antes. A tela abre no último talento aprendido; no começo da run, na árvore inteira.
- **Mapa pequeno** no canto, com os selos à vista e o retângulo da vista.
- **Névoa**: aparece o que o jogador tem, o que pode comprar e o passo seguinte. O resto fica apagado, sem nome e fora do teclado.
- **Rota sugerida** ([regra](../../jornada/talentos.md#rota-sugerida)): traço e aro tracejados no vermelho de destaque, com o alvo e o custo ao lado do botão Rota, que liga e desliga.
- **Teclado**: Tab segue ramo por ramo, da raiz para dentro; as setas andam até o selo mais perto naquela direção; o foco traz o selo para a vista.
- As outras classes seguem com os ramos em abas até ganharem a forma de raízes.
- **Estado de hoje**: estrutura com CSS mínimo. O acabamento (mesa de chumbo, aros dourados, selos por estado, placas do mapa e dos botões, detalhe em placa no desktop e gaveta no celular) é a tarefa visual seguinte.

## Movimento próprio

Aprender carimba o selo e pinta o traço; o contador de pontos afunda; o nível novo pinga como tinta; o caminho recusado da bifurcação é riscado da esquerda para a direita; no talento final, o kanji do ramo (影 幻 縁 油 火 風) acende atrás do selo e o aro dourado abre. Na árvore em raízes, a câmera desliza até o talento tocado. Com menos movimento, ficam só a cor e a opacidade, e a câmera pula sem deslizar.

## Em aberto

- Nada pendente registrado aqui.
