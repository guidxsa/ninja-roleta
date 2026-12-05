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
| **Código** | `prototype/jornada/talentTree.ts`, `prototype/jornada/branchScenery.ts`; árvore em raízes em `rootTree.ts` (anéis e névoa) e `treeCamera.ts` (câmera); estilos `jornada-tree.css`, `shinobi/mapa-arvore.css` |
| **Cenários** | `jornada.talents`; árvore em raízes: `jornada.talents:raizes-inicio`, `:raizes`, `:raizes-centro`, `:path` |

**Peças que são contrato com o código**: `data-tab`, `data-branch`, os botões dos selos e o botão Aprender. Na árvore em raízes: `data-node`, `data-zoom`, `data-center`, `data-route`, `data-learn`, `.jt-root`, `.jt-stage`, `.jt-mini`, `.jt-mini-view`, `.jt-detail`; os estados `st-owned`, `st-available`, `st-next`, `st-fog`, `st-excluded`; os anéis `ring-root` a `ring-center`; as marcas `is-route`, `no-points`, `can-up`, `sel`; `.far` na vista de longe. No celular: `data-goto` e `.jt-rbranches` (atalhos dos ramos), `data-sheet` e `.jt-detail.full` (gaveta), `data-center` também no `.jt-mini`, e a variável `--jt-zoom` no `.jt-root`.

## Regras

- **Tema da classe nas abas**: cor, padrão de fundo e brasão. Naruto: laranja e espiral. Prodígio: verde e vermelho com faixas. Uchiha: vermelho e preto com tomoe. Hyuuga: lavanda com os Oito Trigramas. A paisagem e o símbolo da carta acompanham a classe e o ramo.
- **Selos e traços**: cada talento é um selo em losango; os traços acendem na cor da classe quando aprendidos. O que dá para aprender pulsa algumas vezes; o caminho fechado fica tracejado e riscado. Talentos com níveis mostram marcas de nível embaixo.
- **Ramos em abas**, com a marca de quem tem algo para comprar. No desktop largo, a carta do ramo fica à esquerda e o detalhe do talento (nome, efeito, nível e custo) à direita. No celular, o detalhe fica no rodapé.
- **Tocar seleciona**: o detalhe mostra o efeito, o nível e o botão **Aprender** ou **Subir para o nível N**.
- **Combinações**: aparecem no pé dos dois ramos que ligam, com selo redondo, linha tracejada e o nome do ramo parceiro; o detalhe diz de quais ramos é e o que falta aprender. Na árvore em raízes (Comum) viram **encontro** (dois ramos), **confluência** (três ramos, o selo cita os outros dois) e **centro** (aparece em todos os ramos com "+ centro"; o detalhe diz "Centro da árvore" e quantas confluências faltam). Na árvore em raízes, o detalhe também diz o que o talento **pede** (com o que já tem marcado) e o que ele **abre**.

## Árvore em raízes (Comum)

- **Um círculo só, sem abas**: as raízes na borda, os ramos subindo para dentro (bifurcação, meio, avançado com aro duplo), os encontros entre ramos vizinhos, as confluências mais perto do meio e o centro no meio. O nome do ramo fica fora da raiz.
- **Mesa e selos**: fundo de chumbo com anéis dourados discretos. Encontros, confluências e centro crescem em direção ao meio. O tema da classe fica no símbolo gravado no centro e nos traços dos caminhos abertos.
- **Estados**: selo preenchido de ouro para talento aprendido e de laca vermelha para o que pode ser aprendido. O próximo passo ganha contorno claro sobre chumbo. O selo sem pontos tem contorno dourado discreto. Na névoa, sobra o contorno apagado e sem ícone. Caminho fechado tem contorno tracejado e risco diagonal.
- **Câmera**: arrastar move, pinça e roda do mouse aproximam, e há botões de aproximar, afastar e ver a árvore inteira. Limites: o zoom mínimo mostra a árvore inteira e o meio da vista não sai da borda, para o jogador nunca se perder. De longe, os nomes somem e ficam só os selos.
- **Tocar aproxima e soltar volta**: tocar num talento aproxima nele e abre o detalhe; tocar de novo nele ou num espaço vazio fecha o detalhe e volta à vista de antes. A tela abre no último talento aprendido; no começo da run, na árvore inteira (no desktop).
- **Ferramentas**: minimapa em placa de chumbo no canto inferior esquerdo, com os selos revelados e o retângulo da vista. Zoom, centralização e rota em uma placa no alto.
- **Névoa**: aparece o que o jogador tem, o que pode comprar e o passo seguinte. O resto fica apagado, sem nome e fora do teclado.
- **Rota sugerida** ([regra](../../jornada/talentos.md#rota-sugerida)): traço e aro tracejados no vermelho de destaque, com o alvo e o custo ao lado do botão Rota, que liga e desliga.
- **Teclado**: Tab segue ramo por ramo, da raiz para dentro; as setas andam até o selo mais perto naquela direção; o foco traz o selo para a vista.
- **Detalhe**: placa chanfrada à direita da mesa no desktop e gaveta no pé da tela no celular. O efeito, os requisitos em **Pede** e os próximos talentos em **Abre** ocupam a área de leitura. Quando ela precisa rolar, **Aprender** continua à vista no pé da placa. O contador de pontos usa marfim e ouro sobre chumbo.
- **No celular** (abaixo de 768 px):
  - **Mapa de longe, escolha de perto**: o zoom de escolher é o menor em que os selos vizinhos ficam a 44 px uns dos outros. Abaixo dele, tocar só aproxima, no selo mais perto do dedo. Perto, tocar escolhe.
  - **Abre de perto**: no último talento aprendido ou, no começo da run, numa raiz à venda. A câmera mira entre o talento e o centro, para o resto do ramo caber na tela. A árvore inteira fica no botão de centro e no toque no mapa pequeno. Soltar o talento não leva à árvore inteira.
  - **Atalhos dos ramos**: chips no alto da mesa, com a marca de quem tem algo para comprar; tocar leva a câmera ao talento à venda mais adiantado do ramo.
  - **Nomes**: piso de 12 px na tela, pelo zoom da câmera (`--jt-zoom`).
  - **Gaveta**: sem talento escolhido, o detalhe some. Fechada, a gaveta mostra o nome, o tipo e o Aprender. O puxador (tocar ou puxar para cima) abre o efeito e o Pede/Abre.
  - Os botões ficam numa fileira no canto de baixo.
- As outras classes seguem com os ramos em abas até ganharem a forma de raízes.

## Movimento próprio

Aprender carimba o selo e pinta o traço; o contador de pontos afunda; o nível novo pinga como tinta; o caminho recusado da bifurcação é riscado da esquerda para a direita; no talento final, o kanji do ramo (影 幻 縁 油 火 風) acende atrás do selo e o aro dourado abre. Na árvore em raízes, a câmera desliza até o talento tocado. Com menos movimento, ficam só a cor e a opacidade, e a câmera pula sem deslizar.

## Em aberto

- Nada pendente registrado aqui.
