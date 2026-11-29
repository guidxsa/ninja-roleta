# Caminho Ninja

> Implementadas na v0.36.0 ([README.md](README.md)). Dados em `src/data/jornada/generic.ts` e `events.ts`.

A run que aproveita o **mapa ramificado** ([run.md](run.md#mapa-ramificado)): o jogador escolhe o caminho, com encontros variados. Escolher a classe é o Aventureiro, e a Classe aleatória, o Ninja Experiente ([run.md](run.md#caminhos)). Protagonista de uma classe ([classes.md](classes.md)) e 2 suportes com classe sorteada entre as liberadas (inclusive a do protagonista), ficha e nome sorteados ([classes.md](classes.md#suportes-genéricos-versão-suporte)).

## Estrutura

- 3 estágios, cada um com um mapa de 12 linhas e um **chefe sorteado no começo da run** (aparece no topo do mapa).
- As lutas das 3 primeiras linhas saem de um pool mais leve.
- Vencer o chefe: equipe cheia e 1 de 3 relíquias de chefe (uma pode ser a evolução da inicial), como na História.
- Vencer o 3º chefe: a run pode seguir no [modo infinito](run.md#modo-infinito), de volta ao estágio 1 com chefes e mapa sorteados de novo e os inimigos mais fortes a cada ciclo.

## Pools por estágio

| Estágio | Lutas leves (linhas 0–2) | Lutas | Elites | Chefes (um sorteado) |
|---|---|---|---|---|
| 1 · Terras de ninguém | 2 bandidos · capanga e bandido · renegado da Névoa · ninja renegado | 3 bandidos · 2 capangas e bandido · renegado da Névoa e bandido · ninja renegado e capanga | Irmãos Demônio · 2 ninjas renegados e renegado da Névoa | Zabuza · Haku |
| 2 · Vilas em guerra | ninja da Grama · ninja da Chuva e bandido · ninja do Som | 2 da Grama · 2 da Chuva · Som e Grama · renegado, Chuva e bandido | Trio da Chuva · Dosu, Zaku e Kin · Kabuto e ninja do Som | Gaara · Neji |
| 3 · Rastro do Som | ninja do Som e bandido · cobra · 2 ninjas renegados | 2 do Som e cobra · 2 cobras · Som, renegado e Som | Jirobo · Kidomaru e Tayuya · Sakon e cobra | Orochimaru · Kimimaro |

Fichas: [inimigos.md](inimigos.md).

### Inimigos novos (v0.94.0)

Aprovados em 17/11/2026 ([proposta-fichas.md](proposta-fichas.md#parte-1--inimigos-novos-no-caminho-ninja)): cada estágio ganhou 1 chefe, 2 elites e 2 lutas.

| Estágio | Lutas novas | Elites novas | Chefe novo |
|---|---|---|---|
| 1 | 2 samurais errantes · caçador da Névoa e bandido | Zōri e Waraji · 2 caçadores da Névoa | **Gatō, Zōri e Waraji** |
| 2 | 2 genins da Areia · genin da Areia e ninja da Grama | Yoroi e Misumi · 3 genins da Areia | **Kankurō, a Karasu e Temari** |
| 3 | 2 guardas do esconderijo · guarda e cobra | Tayuya e 3 Doki · 2 guardas e Kidōmaru | **Sakon (nível 2)** |

- **Guarda-costas** (`protects` na ficha): o Zōri e o Waraji tomam todos os golpes de alvo único no Gatō; a Karasu toma 30% dos golpes no Kankurō. Técnica em área passa.
- **O Gatō foge** quando o Zōri e o Waraji caem: a luta acaba em vitória (roteiro da luta, `encounters` em `src/data/jornada/generic.ts`).
- **Dois corpos**: a 50% do HP, o Ukon se separa do Sakon e entra na luta.
- **Itachi e Kisame**: elite rara do estágio 3, 10% de chance de tomar o lugar da elite sorteada (nunca no 1º ciclo do Aventureiro). Vence quem derruba os dois ou resiste 6 rodadas (vitória `survive`). Derrubar os dois deixa uma relíquia rara no lugar da relíquia de elite.
- Os retratos usam desenhos parecidos (bandido, Haku, genins do Exame, Kabuto disfarçado, Uchiha, Zabuza) até haver os próprios.

## Eventos

Saem do **desconhecido** (50% das vezes). Um evento não repete na mesma run enquanto houver outro novo. Alguns lembram o Roleta.

| Evento | Escolhas |
|---|---|
| A velhinha | Ajudar (+1 kit de HP e marca *ajudou a velhinha*) · Seguir (+15 ryō) |
| Barraca de ramen | Pagar (15 ryō, +60 de HP, +18 de chakra) · De graça se ajudou a velhinha (igual) · Treinar (+20 XP) |
| Treino na clareira | Kunai no alvo: +1 ponto de talento e +30 XP (perdeu: +30 XP) · Treino pesado (+60 XP, equipe perde 15% do HP) |
| Jokenpô | Jogar: relíquia rara (perdeu: +10 ryō) · Vender o pergaminho (+20 ryō) |
| O guru | Pagar 40 ryō: +2 pontos de talento · Pegar o sino: +1 ponto de talento · Ir embora |
| Mantos de nuvem vermelha | O clone verdadeiro: +40 ryō (perdeu: equipe perde 30% do HP) · Fugir (equipe perde 15% do HP) |
| Achado | +1 Pílula de reanimação · +50 XP |
| Contrato de invocação | Selos: relíquia de evento (perdeu: equipe perde 10% do HP) · +6 de HP máximo da equipe |
| Mercador de mau agouro (má sorte) | Aceitar a barganha (+35 ryō e a [maldição do mercador](run.md#loja)) · Selos: +20 XP (perdeu: a maldição) |
| Santuário na estrada | Purificar-se (só com a maldição: tira a maldição) · Rezar (+30 de HP e +9 de chakra em cada um) |

- Opção com custo em ryō só aparece com ryō suficiente.
- Perder HP em evento nunca derruba ninguém (fica pelo menos 1).
