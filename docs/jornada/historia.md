# História do Naruto

> Implementada na v0.35.0 ([README.md](README.md)). Dados em `src/data/jornada/stages.ts` e `events.ts`.

A história do mangá, do Mizuki ao Vale do Fim. **Linear**: sem ramificação nem escolha de caminho (o mapa ramificado é da Campanha, [run.md](run.md#mapa-ramificado)). Liberada desde o início.

## Estágios

São quatro arcos, um por estágio (v0.58.0): **País das Ondas, Exame chunin, Sannin e Vale do Fim**. Cada arco tem uma arte própria (as vagas `arco-*` de [visual.md](../visual.md#vagas-de-ilustração)). A campanha é a perspectiva do Naruto, o dia da dualidade; a do Sasuke, a noite, está em design em [historia-sasuke.md](historia-sasuke.md).

Desde a v0.68.0, a História segue a **jornada do Naruto**: entra o que ele vive, presencia ou descobre. As lutas de outros personagens que ele não protagoniza (os duelos do Quarteto do Som, os Sannin em Tanzaku) viram cenas presenciadas. **Cada parada, na ordem, com categoria, acontecimento, mecânica e recompensa, está em [cronologia.md](cronologia.md)**, a fonte única. Os roteiros das lutas (falas, formas, fases) seguem [roteiro.md](roteiro.md).

- Cada estágio é uma sequência fixa de paradas; a última luta de cada um é o chefe. Depois do chefe pode vir uma cena (o adeus ao Haku, os três Sannin, a volta a Konoha).
- Categorias das paradas: combate, chefe, **presenciado** (reação de Naruto a uma situação que viveu ou observou), **passagem** (cena com avanço direto), **narrativo** (2 reações do Naruto), **treino** (minijogo; às vezes dá um marco), descanso e tesouro. A tela do evento mostra a categoria.
- Os marcos do roteiro concedem níveis, pontos de talento e técnicas. O jogador distribui os pontos na árvore do Naruto ([progressão](progressao.md#história) e [roteiro](roteiro.md)).

## Vitórias especiais

- **Teste do sino**: **derrota inevitável, em campo** (v0.70.0). Ninguém pega o sino: o Kakashi derruba a Sakura (75% do HP dele), o Sasuke (50%) e o Naruto (25%, ou na rodada 5), e a luta termina. A tela diz "Lição", não "Derrota"; não gasta Vontade do Fogo nem encerra a run, e a equipe recebe o avanço da lição e recupera todo o HP e chakra. Detalhes em [roteiro.md](roteiro.md#exemplo-o-teste-do-sino).
- **Orochimaru na Floresta da Morte**: aguentar 4 rodadas, ou levar o HP dele a 80%, vence.
- **Haku**: aos 20% de HP, Haku protege Zabuza e encerra a luta. Inari e os moradores aparecem na despedida.
- **Kabuto**: só cai com o Rasengan. A técnica está disponível no combate e permanece com Naruto ao vencê-lo (finalizador, [roteiro.md](roteiro.md#condições-de-vitória)).
- **Hospital**: aguentar 5 rodadas de pé, ou levar o HP do Sasuke a 50%, vence (o Kakashi interrompe).
- **Kimimaro**: na rodada 4, ou com o Kimimaro a 50%, o Lee chega e manda o Naruto seguir: a luta termina como vitória.
- **Vale do Fim**: com Sasuke a 20%, os golpes se chocam e a luta conta como concluída. Naruto cai inconsciente, Sasuke poupa o amigo e parte. A jornada termina com o retorno a Konoha.
- As outras lutas se vencem derrubando todos os inimigos.

## Capítulos

Os quatro arcos se dividem em **onze capítulos** (`chapters` em cada estágio de `stages.ts`; nome e abertura em `strings/jornada.ts`, `chapters`). Cada capítulo abre com uma página: a arte da primeira parada, o nome e uma a três linhas de narração. A trilha mostra a **prancha** do capítulo atual ([contrato visual](../visual/run-historia.md#prancha)). O capítulo sai da posição da parada: o save não guarda nada a mais.

| Arco | Capítulos (paradas) |
|---|---|
| Academia e País das Ondas | A bandana (5), Na estrada das Ondas (6), A ponte (3) |
| Exame chunin | A floresta (4), As preliminares (5), O dia da invasão (4) |
| Os Sannin | Na estrada com o Jiraiya (4), A aposta (4) |
| Vale do Fim | O Sasuke foi embora (5), Um a um (4), O vale (3) |

## Cenas em quadros

Uma cena pode ter **quadros de abertura** (`panels` no evento): cada um com a própria arte, quem está nele e uma linha. Um toque avança; a escolha fica no último quadro, o principal. No Instantâneo e com menos movimento, as linhas dos quadros entram juntas no pergaminho do principal. Os textos são do jogo, curtos, sem reproduzir falas da obra.

### Vagas de arte

Cada cena, cada quadro, cada parada de luta e cada [fala de roteiro](roteiro.md#faça-ações) pode apontar para uma **vaga** (`art`). A imagem da vaga é `public/img/cenas/historia/<vaga>.webp` (lista e formato no `LEIAME.md` da pasta). Sem o arquivo, a cena usa a arte do arco e a fala usa o corte comum. Para preencher uma vaga já declarada, basta pôr a imagem na pasta.

## Passagens

Uma **passagem** é uma cena curta em quadros com uma opção de avanço (categoria `passage`). O funeral do Terceiro, Sasuke acordando e Gaara protegendo Lee são passagens narrativas. A promessa a Sakura e as despedidas de Chōji, Neji, Shikamaru e Kiba têm provisões fixas previstas na [cronologia](cronologia.md).

### Quadros extras

Um **quadro extra** é uma passagem fora da trilha (`extra` na parada): depois de viver a parada, a prancha mostra o botão dele na faixa "Ver quadro extra", até o fim do arco. Abrir ou não abrir não muda nada na run.

| Quadro extra | Parada que libera |
|---|---|
| Naruto e Sasuke depois do treino | Subir na árvore |
| O Inari | Ataque à casa do Tazuna |
| O treino do Chidori | O mês de treino |
| Shikamaru × Temari | Naruto × Neji |
| Chōji e Jirobo | O Chōji fica para trás |
| Neji e Kidomaru | Um a um |

A revisão retoma saves pela parada equivalente, incluindo a etapa no meio de cenas encadeadas. A escolha de Lee × Gaara fica registrada se já aconteceu na ordem anterior.
