# Contrato visual: Roleta

Herda a [Base](../../visual.md). Vale para a roda e a legenda em todas as telas de sorteio do Arcade. A composição das telas em volta está na [Run do Arcade](../run-arcade.md).

## Resumo

| | |
|---|---|
| **Finalidade** | Tornar o sorteio visível e justo: o jogador vê as chances, vê a roda girar e entende o que saiu |
| **Modo (Impeccable)** | *Experience* |
| **Identidade** | A roda na barraca de festival, com fatias proporcionais às chances e a legenda ao lado ou embaixo |
| **Herda da Base** | Tokens, foco, alvos de toque, movimento (durações por token, modo instantâneo, menos movimento) |
| **Pode quebrar** | As fatias e a barraca usam cor fixa de objeto do mundo |
| **Código** | `prototype/wheel.ts`, `prototype/wheelLabel.ts`, `prototype/lineageEmblems.ts`; estilos `wheel.css`, `shinobi/sorteios.css` |
| **Cenários** | `roleta.origin`, `roleta.event.*`, `roleta.chest`, `roleta.relic`, `roleta.levelup`, `roleta.upgrade` |

## Regras

- **Chances à vista**: cada fatia tem o tamanho da chance, e a legenda mostra o nome e a chance. Na barraca de linhagem, os emblemas aparecem na roda e na legenda; tocar no emblema da legenda destaca a fatia.
- **Uma roda de festival**: o aro grosso tem veio de madeira, filetes e pinos de latão nos pontos do tique. Um eixo gravado gira com as fatias, e um kunai marca o topo. Entre as fatias de papel pintado há um filete escuro. O grão aproxima o papel da cor da fatia e preserva o contraste com a tinta. A legenda tem papel do mesmo acabamento e a roda lança uma sombra dura.
- **Roda parada no lugar**. Roletas seguidas nascem na mesma posição. No desktop, a roda fica no alto do palco e o evento reserva uma coluna para a descrição e o resultado.
- **Nomes legíveis**. Os rótulos na roda têm pelo menos 12 px e contraste AA com a fatia. Quando um nome completo não cabe, quando a roda mede menos de 300 px ou quando a fatia escurece após o resultado, o nome e a chance ficam na legenda. Na revelação da relíquia, o cartão de recompensa toma o lugar da legenda e a roda sorteada continua à vista.
- **Tamanho pela altura**: a roda acompanha a altura da janela (`clamp` com `min(vw, vh)`). Na faixa compacta, a legenda vai em três colunas.
- **Celular**: o botão **Girar** fica preso ao pé da tela, mesmo com a legenda empurrando a roda para baixo. O Girar usado some sem tirar o espaço. Os resultados da origem ficam numa linha só, que rola de lado.
- **Movimento**: o giro usa as durações por token; no modo instantâneo e com menos movimento, a roda para direto no resultado.

## Em aberto

- A vaga `roleta` da origem usa a vista noturna da vila do festival enquanto não há uma arte própria para ela.
