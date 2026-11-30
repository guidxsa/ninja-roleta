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
- **Roda parada no lugar**: roletas seguidas nascem na mesma posição. No desktop, a roda fica presa no alto do palco; no evento, o espaço da etiqueta fica reservado desde a primeira roleta, com a roda um pouco menor para a legenda caber.
- **Tamanho pela altura**: a roda acompanha a altura da janela (`clamp` com `min(vw, vh)`). Na faixa compacta, a legenda vai em três colunas.
- **Celular**: o botão **Girar** fica preso ao pé da tela, mesmo com a legenda empurrando a roda para baixo. O Girar usado some sem tirar o espaço. Os resultados da origem ficam numa linha só, que rola de lado.
- **Movimento**: o giro usa as durações por token; no modo instantâneo e com menos movimento, a roda para direto no resultado.

## Em aberto

- A vaga `roleta` (palco do sorteio da origem no desktop) está vazia e usa o cenário desenhado.
