# Contrato visual: Minigames

Herda a [Base](../../visual.md). Vale para os desafios dentro das cenas da História e da Campanha (memória, selos, jokenpô e os de tempo: kunai, água, clone e sino). As regras estão em [proposta-minijogos.md](../../jornada/proposta-minijogos.md).

> **A converter neste lote.** A [Base](../../visual.md#materiais) agora é chumbo, com o papel só nos objetos do mundo. Aqui, o tabuleiro vive dentro do pergaminho da cena e muda junto com ela, na tarefa da História; os objetos do tabuleiro (madeira, selos, cartas, o livro) ficam. Até a tarefa desta superfície, este contrato descreve a tela como ela está, e o que diz papel aqui vale só para ela.

## Resumo

| | |
|---|---|
| **Finalidade** | Um desafio curto, legível e jogável com um toque, sem sair da cena |
| **Modo (Impeccable)** | *Experience* |
| **Identidade** | O tabuleiro dentro do pergaminho da cena, com objetos do mundo (madeira, selos, cartas, o livro com o sino) |
| **Herda da Base** | A cena narrativa ([Run da História](../run-historia.md#cena-narrativa)), alvos de toque, movimento |
| **Pode quebrar** | Nos jogos de tempo, o movimento é a própria mecânica (o alvo, a água, o sino); o modo instantâneo só encurta as pausas entre as etapas |
| **Código** | `prototype/jornada/minigames.ts`, `prototype/jornada/minigamesTimed.ts`; estilo `minigames.css` |
| **Cenários** | `jornada.minigame.memory`, `jornada.minigame.seals`, `jornada.minigame.rps`, `jornada.minigame.kunai`, `jornada.minigame.water`, `jornada.minigame.clone`, `jornada.minigame.bell` |

## Regras

- **Dentro da cena**: no desktop, o pergaminho da cena alarga (centrado, sem encostar no retrato) e leva o tabuleiro.
- **Tabuleiros**: memória em 6×2, selos em 8×1, cartas medidas pela altura e mãos grandes no jokenpô.
- **Jogos de tempo**: o tabuleiro é um botão grande. A faixa do alvo fica sobre madeira, há um medidor vertical de chakra, uma fila de figuras e o livro com o sino.

## Em aberto

- Nada pendente registrado aqui.
