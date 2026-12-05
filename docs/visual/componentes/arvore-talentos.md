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
| **Código** | `prototype/jornada/talentTree.ts`, `prototype/jornada/branchScenery.ts`; estilos `jornada-tree.css`, `shinobi/mapa-arvore.css` |
| **Cenários** | `jornada.talents` |

**Peças que são contrato com o código**: `data-tab`, `data-branch`, os botões dos selos e o botão Aprender.

## Regras

- **Tema da classe**: cor, padrão de fundo e brasão. Naruto: laranja e espiral. Comum: a folha, na cor do elemento. Prodígio: verde e vermelho com faixas. Uchiha: vermelho e preto com tomoe. Hyuuga: lavanda com hexagrama. A paisagem e o símbolo da carta acompanham a classe e o ramo.
- **Selos e traços**: cada talento é um selo em losango; os traços acendem na cor da classe quando aprendidos. O que dá para aprender pulsa algumas vezes; o caminho fechado fica tracejado e riscado. Talentos com níveis mostram marcas de nível embaixo.
- **Ramos em abas**, com a marca de quem tem algo para comprar. No desktop largo, a carta do ramo fica à esquerda e o detalhe do talento (nome, efeito, nível e custo) à direita. No celular, o detalhe fica no rodapé.
- **Tocar seleciona**: o detalhe mostra o efeito, o nível e o botão **Aprender** ou **Subir para o nível N**.
- **Combinações**: aparecem no pé dos dois ramos que ligam, com selo redondo, linha tracejada e o nome do ramo parceiro; o detalhe diz de quais ramos é e o que falta aprender. Na árvore em raízes (Comum) viram **encontro** (dois ramos), **confluência** (três ramos, o selo cita os outros dois) e **centro** (aparece em todos os ramos com "+ centro"; o detalhe diz "Centro da árvore" e quantas confluências faltam). A tela em círculo do estudo é a próxima tarefa.

## Movimento próprio

Aprender carimba o selo e pinta o traço; o contador de pontos afunda; o nível novo pinga como tinta; o caminho recusado da bifurcação é riscado da esquerda para a direita; no talento final, o kanji do ramo (影 幻 縁 油 火 風) acende atrás do selo e o aro dourado abre. Com menos movimento, ficam só a cor e a opacidade.

## Em aberto

- Nada pendente registrado aqui.
