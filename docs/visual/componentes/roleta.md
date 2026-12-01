# Contrato visual: Roleta

Herda a [Base](../../visual.md). Vale para a roda e a legenda em todas as telas de sorteio do Arcade. A composição das telas em volta está na [Run do Arcade](../run-arcade.md).

## Resumo

| | |
|---|---|
| **Finalidade** | Tornar o sorteio visível e justo: o jogador vê as chances, vê a roda girar e entende o que saiu |
| **Modo (Impeccable)** | *Experience* |
| **Identidade** | No piloto, roda de chumbo e latão no centro da arena. As demais paradas usam a roda de madeira na barraca do festival |
| **Herda da Base** | Tokens, foco, alvos de toque, movimento (durações por token, modo instantâneo, menos movimento) |
| **Pode quebrar** | As fatias e a barraca usam cor fixa de objeto do mundo |
| **Código** | `prototype/wheel.ts`, `prototype/wheelLabel.ts`, `prototype/lineageEmblems.ts`; estilos `wheel.css`, `shinobi/sorteios.css`, `shinobi/arcade-piloto.css` |
| **Cenários** | `roleta.origin`, `roleta.event.*`, `roleta.chest`, `roleta.relic`, `roleta.levelup`, `roleta.upgrade` |

## Regras

- **Chances à vista.** Cada fatia tem o tamanho da chance. No piloto, cada fatia visível leva um ícone e a legenda repete o ícone, a cor, o nome e a chance na mesma ordem. Na origem, o botão da linhagem na legenda destaca a fatia correspondente.
- **Aro e ponteiro.** Filetes e pinos de latão marcam o giro. Um eixo gravado gira com as fatias, e um kunai aponta para o resultado. No piloto, o aro é de chumbo e as fatias usam tinta opaca. Na barraca, o aro tem veio de madeira e as fatias têm grão de papel.
- **Roda centralizada no piloto.** Arena e disco têm o mesmo eixo na origem e no evento. A legenda entra ao lado no desktop e abaixo no celular, sem deslocar o disco. Disco e legenda saem juntos antes de outro sorteio, escolha ou resultado ocupar o centro. O resultado repete a cor, o ícone e o nome da fatia vencedora.
- **Nomes legíveis.** Os rótulos na roda têm pelo menos 12 px e contraste AA. Na parada do giro, o aro e o contorno da vencedora ganham dourado, as demais fatias escurecem e a tinta dos rótulos se ajusta. A legenda mantém todos os nomes e chances enquanto a roda estiver na tela, inclusive quando o nome completo não cabe na fatia. Na revelação da relíquia, o cartão de recompensa toma o lugar da legenda.
- **Tamanho pela altura e largura.** O diâmetro acompanha o espaço disponível. No celular, a roda espera por **Girar**, preso ao pé da tela.
- **Movimento.** A saída usa a duração curta do sistema. No modo instantâneo e com menos movimento, a troca é direta.

## Fundo por tipo

- **Evento pré-luta.** Dado discreto na borda do fundo de chumbo. A paisagem da categoria fica dentro do portal, atrás do disco.
- **Origem.** Kanji e selo em traço dourado sobre chumbo. A roda tem um aro ornamental, sem estações de combate ou paisagem.
- **Recompensa e nível.** O dourado do baú e a laca do carimbo têm tokens reservados para a próxima etapa da identidade.
