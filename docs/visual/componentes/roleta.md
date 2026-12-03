# Contrato visual: Roleta

Herda a [Base](../../visual.md). Vale para a roda e a legenda em todas as telas de sorteio do Arcade. A composição das telas em volta está na [Run do Arcade](../run-arcade.md).

## Resumo

| | |
|---|---|
| **Finalidade** | O jogador lê as chances pelo tamanho das fatias, vê a roda girar e entende o que saiu |
| **Modo (Impeccable)** | *Experience* |
| **Identidade** | No piloto, roda de chumbo e latão no centro da arena. As demais paradas usam a roda de madeira na barraca do festival |
| **Herda da Base** | Tokens, foco, alvos de toque, movimento (durações por token, modo instantâneo, menos movimento) |
| **Pode quebrar** | As fatias e a barraca usam cor fixa de objeto do mundo |
| **Código** | `prototype/wheel.ts`, `prototype/wheelLabel.ts`, `prototype/lineageEmblems.ts`; estilos `wheel.css`, `shinobi/sorteios.css`, `shinobi/arcade-piloto.css` |
| **Cenários** | `roleta.origin`, `roleta.event.*`, `roleta.chest`, `roleta.relic`, `roleta.levelup`, `roleta.upgrade` |

## Regras

- **Ícones e chances.** O tamanho da fatia representa a chance. Cada fatia visível tem um ícone centrado e mantido em pé durante o giro e na parada. A legenda repete a cor, o ícone e o nome na ordem das fatias. A roda, a legenda e as dicas omitem os números de chance. A legenda acende a fatia no mouse ou no foco; a fatia não acende a legenda nem tem dica própria. Só a legenda abre a ajuda (o nome e, quando existe, a descrição da opção): na fatia, a dica parecia uma escolha (tarefa arcade-medalhao). Tocar na legenda nunca gira a roda. No piloto, os ícones das fatias têm uma cor só (osso), com um contorno escuro fino, em qualquer fatia (tarefa arcade-medalhao); a fatia do Comum é pedra, para o ícone claro ler nela.
- **Aro e ponteiro.** Filetes e pinos de latão marcam o giro. Um eixo gravado gira com as fatias, e um kunai aponta para o resultado. No piloto, o aro é de chumbo e as fatias usam tinta opaca. Na barraca, o aro tem veio de madeira e as fatias têm grão de papel. A roda fica sozinha: sem o anel de estações em volta.
- **Um sorteio por vez.** A roda acompanha a largura e a altura disponíveis. No piloto, a legenda fica abaixo da roda no celular e numa coluna à direita no PC, com o botão **Girar** em sua própria faixa. Quando o giro para, o contorno da fatia vencedora ganha dourado, a legenda destaca o item e as outras fatias escurecem levemente. A roda e a legenda saem antes da revelação: o medalhão do resultado, na cor da fatia, que espera o toque em **Continuar** antes de outra roda, escolha ou resultado, inclusive depois da última roda da origem.
- **Toque na roda.** Nas roletas do Arcade, o toque ou clique na roda aciona o **Girar**, enquanto ele estiver disponível; depois do giro, a roda não responde. Enter e espaço ficam no botão.
- **Dica só com intenção.** A dica de uma fatia ou de uma linha da legenda abre passando o mouse, segurando o toque (420 ms) ou com o foco do teclado (`data-tip-hold`). O clique simples não abre a dica: na roda, ele gira. O realce entre a fatia e a legenda continua.
- **Tamanho.** No celular, a roda ocupa cerca de 86% da largura da arena. No PC, ela cresce com a altura e a largura disponíveis, até 640 px na escala da interface.
- **Movimento.** Com movimento reduzido, o giro é mais curto, com menos voltas, e as trocas se limitam a um esmaecer. Só o modo Instantâneo apresenta os resultados diretamente.

## Fundo por tipo

- **Evento pré-luta.** Dado discreto na borda do fundo de chumbo. A paisagem da categoria fica no círculo do mapa, não atrás da roda.
- **Origem.** Kanji e selo em traço dourado sobre chumbo. A roda tem um aro ornamental, sem estações de combate ou paisagem.
- **Recompensa e nível.** O dourado do baú e a laca do carimbo têm tokens reservados para a próxima etapa da identidade.
