# Run do Arcade

> Implementada na v0.46.0 (Arcade enxuto II). Dados em `src/data/roleta/` (`villains.ts`, `balance.ts`, `index.ts`, `relics.ts`); regras em `src/core/roleta/run.ts`. O combate está em [combate.md](combate.md). A campanha antiga (ordem fixa, blocos, exame chunin, guru e Lição do clã) ficou como reserva: [campanha.md](campanha.md) e [reserva/README.md](../reserva/README.md).

O Arcade é o modo rápido: um ciclo curto de lutas sorteadas, sem história, que se repete cada vez mais forte.

## Ciclo

Um ciclo tem 6 lutas: **2 genin → 2 chunin → 1 jounin → 1 chefe**. Cada luta sorteia um vilão da categoria do passo, sem repetir no mesmo ciclo.

| Categoria | Vilões | Depois da vitória |
|---|---|---|
| Genin | Mizuki, Genin da Areia, Genin do Som, Genin da Folha, Bandido, Capanga do Gatō, Renegado da Névoa, Ninja da Grama, Ninja da Chuva | Roleta de relíquia (pesos Genin) |
| Chunin | Haku, Jirobo, Kidomaru, Tayuya, Sakon, Irmãos Demônio, Dosu, Zaku, Kin | Roleta de relíquia (pesos Chunin) |
| Jounin | Zabuza, Gaara, Kabuto, Kimimaro, Neji | Roleta de relíquia (pesos Jounin) |
| Chefe | Orochimaru | Baú do chefe (só no modo infinito) |

- Antes de **cada** luta gira a roleta de eventos; depois de cada vitória, o XP do vilão e a roleta de relíquia (o chefe abre o baú no modo infinito).
- **Etapa em três tempos** fora da luta (tarefas arcade-enxuto, 02/12/2026, e arcade-medalhao, 03/12/2026; só a apresentação, as regras não mudam): o mapa mostra a categoria e o evento pendente, sem o vilão; **Girar o evento** já gira a roleta de eventos; o resultado termina em **Continuar**, que volta ao mapa com o vilão revelado no medalhão e **Lutar**; depois da vitória, o **espólio** reúne numa tela só os níveis da luta e, fora o chefe, a relíquia da vitória (o baú abre com um toque) e termina em **Seguir**. A escolha de melhoria de técnica, quando houver, continua numa tela própria, e o chefe abre o baú do chefe.
- **Abandonar run** (no mapa e na luta, com confirmação): a run termina, conta como abandonada no histórico e vai para a tela de fim.
- **A vitória recupera HP e chakra por inteiro** (v0.61.0; na v0.59.0 a cura vinha no começo da luta). O que acontece entre as lutas chega na seguinte: a Akatsuki que tira metade do HP e do chakra faz o jogador entrar ferido. A run começa cheia.
- **Força dos vilões por categoria** (`villainPower`, × HP e ataques, calibrado pela simulação): Genin, Chunin e Jounin ×1, Chefe ×0,9. Por cima, a **força do caminho** do Arcade (`difficultyPower`, v0.92.0: Aventureiro 1,43, Ninja Experiente 1,06; [combate.md](combate.md#chakra-e-itens)). Por cima, a **forma do chefe** (`villainShape`, v0.81.0): HP ×0,85 e ataques ×1,1, para a luta ficar mais curta e mais perigosa (no total, HP ×0,765 e ataques ×0,99).
- **Bolsa inicial** (`startBag`, v0.81.0): a run começa com 1 Kit médico e 1 Pílula de soldado.
- **Chefe**: do 2º ciclo em diante (modo infinito, só no Ninja Experiente), vencer abre o **baú**: escolher 1 entre 3 relíquias de chefe. O chefe do 1º ciclo encerra a run sem baú (pedido do usuário, 03/12/2026).
- O Orochimaru do Arcade volta da derrota no máximo **1 vez** (`villains.insaneRevivesCap`), nos dois caminhos, porque o ciclo é curto.

### Vilões vindos da Jornada

Desde a v0.47.0, o sorteio também traz fichas só do Arcade (`roletaExtraVillains` em `src/data/roleta/villains.ts`), adaptadas dos inimigos da Jornada ([inimigos.md](../jornada/inimigos.md)) para o combate enxuto, com o retrato de lá. As fichas dos outros vilões estão em [viloes.md](../base/viloes.md).

| Vilão | Categoria | HP | Chakra | Speed | Tai/Nin/Gen | Res. física/mental | XP | Técnicas | Passiva |
|---|---|---|---|---|---|---|---|---|---|
| Bandido | genin | 70 | 0 | 9 | 8/0/0 | 7/6 | 70 | Porrete (8), Emboscada (5×2) | — |
| Capanga do Gatō | genin | 65 | 0 | 8 | 9/0/0 | 6/6 | 70 | Porrete (8), Golpe de katana (11, 75%) | — |
| Renegado da Névoa | genin | 80 | 14 | 11 | 7/9/3 | 8/8 | 70 | Kunai (8), Projétil d'Água (10, 4 ck) | — |
| Ninja da Grama | genin | 85 | 14 | 11 | 9/8/4 | 9/8 | 70 | Kunai (8), Lâmina de Grama (10, 4 ck) | — |
| Ninja da Chuva | genin | 80 | 16 | 11 | 8/7/9 | 8/9 | 70 | Agulhas do guarda-chuva (5×2), Clone da chuva (genjutsu 9, 4 ck) | — |
| Irmãos Demônio | chunin | 100 | 10 | 12 | 10/4/0 | 11/9 | 100 | Garra de corrente (9) | Cada ataque vale por 2 golpes com 60% do dano, numa roleta só |
| Dosu | chunin | 95 | 18 | 10 | 9/11/5 | 10/10 | 100 | Kunai (8), Onda do Som (11, 5 ck) | — |
| Zaku | chunin | 90 | 18 | 11 | 7/12/4 | 9/9 | 100 | Kunai (8), Ondas de ar (12, 5 ck) | — |
| Kin | chunin | 85 | 18 | 12 | 7/6/12 | 9/12 | 100 | Kunai (8), Sinos ilusórios (genjutsu 9, 4 ck) | — |
| Kimimaro | jounin | 190 | 30 | 14 | 14/6/4 | 16/12 | 220 | Dança dos ossos (7×3, 3 ck), Broca de osso (15, 4 ck) | Marca da maldição |
| Neji | jounin | 160 | 28 | 14 | 14/6/4 | 14/13 | 200 | Punho Gentil (11, 95%), 64 Palmas (4×4, 8 ck) | — |

## Modo infinito

- O modo infinito existe **só no Ninja Experiente** ([decisões](../decisoes.md), item 53). Nos dois caminhos, vencer o chefe do 1º ciclo é a **vitória da run** (histórico e conquistas); no Aventureiro a run termina aí. No Ninja Experiente, a tela de vitória pergunta se o jogador quer continuar no modo infinito, com **Seguir para o ciclo 2** e **Nova run**. Qualquer avanço além do fim original conta como vitória: o histórico mostra a etiqueta **Infinito · ciclo N** e o perfil guarda o recorde ([perfil.md](../base/perfil.md#recorde-do-modo-infinito)).
- Uma run vencida continua vencida: sair, abandonar ou cair depois só atualiza até onde chegou (ciclo e lutas) ([perfil.md](../base/perfil.md#recorde-do-modo-infinito)).
- Cada ciclo novo volta aos genin com os vilões sorteados de novo e **mais fortes**: HP, ataques, resistências e dano × caminho × **(1 + 0,3 × ciclo)**, com o ciclo contando do 0 (`infinite.perCycle`; rascunho).
- **Piso do ciclo novo** (`infinite.floor`, proposta): cada status do vilão (HP, chakra, speed, ataques, resistências) é no mínimo o do **último chefe vencido** × Genin 1,05, Chunin 1,10, Jounin 1,18, Chefe 1,28. O kit (técnicas) não muda.
- Mantém tudo: nível, status, técnicas, relíquias, bolsa e Vontades do Fogo. Do 2º ciclo em diante, o próximo emenda sozinho.
- Cair a partir do ciclo 2 é "Vitória · fim do modo infinito": a run segue registrada como vitória, com o ciclo e as lutas alcançados.
- Recorde no perfil (`roleta`: ciclo e lutas vencidas) e conquistas: Sem descanso (ciclo 2), Roda da fortuna (ciclo 3) e Lenda da roleta (ciclo 5).

## Eventos

| Peso | Evento | Efeito |
|---|---|---|
| 10 | Invocação | Sem animal: sorteia um e ganha o **contrato** dele (relíquia). Com animal: ele sobe de nível |
| 10 | Velhinha agradecida | Uma relíquia Comum garantida (sem nenhuma para dar, XP como a roleta de relíquia). Até a v0.91: o vilão agia primeiro |
| 10 | Ramen do Ichiraku | +1 estágio em 2 status sorteados, sem repetir (taijutsu, ninjutsu, genjutsu, resistências, speed). Até a v0.91: o jogador agia primeiro |
| 10 | Akatsuki | Ver [campanha.md](campanha.md#akatsuki) |
| 25 | Treino | +60 de XP e a roleta de destaque de status |
| 20 | Jokenpô | Vitória: +2 estágios de status; derrota: o vilão age primeiro |
| 15 | Achou um item | Gira a roleta de itens |

## Recompensa

Desde a v0.59.0, a roleta de recompensa (status, XP, itens, jackpot) saiu. Depois de cada vitória (fora o chefe) gira a **roleta de relíquia**, sem escolha (`relicReward`):

1. **Raridade**: desde a v0.92.0 (aprovado pelo usuário), **só 2 raridades vizinhas** por categoria. Cada ciclo do modo infinito passa 10 pontos da mais baixa para a mais alta das duas (`cycleShift`), sem abrir uma terceira.

   | Categoria | Comum | Incomum | Rara |
   |---|---|---|---|
   | Genin | 75 | 25 | — |
   | Chunin | — | 65 | 35 |
   | Jounin | — | 35 | 65 |

2. **Relíquia**: uma das que o jogador ainda não tem, naquela raridade, com peso igual. Raridade esgotada sai da roleta; com as duas esgotadas, cai para a raridade vizinha que ainda tem relíquia; sem nenhuma para sortear, vale XP (`rewards.xpPct`).

O **chefe** continua com o **baú** (escolher 1 entre 3 relíquias de chefe), só no modo infinito. Status e itens agora vêm dos eventos pré-luta e dos níveis.

## Itens

| Item | Peso | Efeito |
|---|---|---|
| Vontade do Fogo | 12 | +1 revive |
| Pergaminho de experiência | 22 | +100 de XP |
| Pílula de soldado | 20 | Consumível: +50% do chakra |
| Kit médico | 20 | Consumível: limpa os efeitos e cura 15% |
| Selo explosivo | 18 | Consumível: 15 de dano, sem roleta |
| Moeda viciada | 8 | Gira de novo uma roleta fora da luta |

Bolsa: até 3 de cada consumível (o excedente vira 30 de XP). A Ferramenta ninja, os amuletos e os Pesos de treino viraram relíquias; a Bomba de fumaça saiu (a esquiva agora é passiva).

## Relíquias

O catálogo é o mesmo da Jornada, e cada relíquia diz em que modo sai ([reliquias.md](../jornada/reliquias.md#modos)). No Arcade, elas saem da **roleta de relíquia** depois da vitória e do **baú do chefe** (só no modo infinito), e não há relíquia inicial.

- Os efeitos no Arcade têm números próprios (menos lutas, um lutador só); as de equipe, ryō, clones, talento e mercador ficam só na Jornada.
- Exclusivas do Arcade: Ferramenta ninja, Amuleto de velocidade, Amuleto de resistência e os Contratos das cobras e das lesmas.
- O **Contrato dos sapos** e os **Pesos de treino** saem nos dois modos, com efeitos diferentes. No Arcade são a invocação do sapo e +1 de taijutsu a cada 2 vitórias (v0.78.0; antes, a mecânica de equipar e tirar).
- Só saem relíquias que a origem pode usar (filtro de compatibilidade, v0.78.0): bônus de um tipo de ataque pede uma técnica de dano desse tipo ([reliquias.md](../jornada/reliquias.md)).
- Contratos: um animal por vez. Com um contrato, os outros não saem.
- A barra de relíquias aparece no painel do jogador e na ficha; a dica mostra o efeito no Arcade.

## Caminhos e histórico

- Caminhos: os da base ([campanha.md](campanha.md#caminhos)).
- **Lobby** (`prototype/roleta/screens/lobby.ts`): o card Arcade do Portão abre o lobby antes das roletas. Os dois cards são os dois caminhos: **Aventureiro** (`spin`) e **Ninja Experiente** (`cycle`), cada um com o desempenho nele (runs, vitórias e melhor ciclo, `src/state/arcadeLobby.ts`). O caminho de cada card vem de `balance.difficulty.cards` e não fica salvo. O card do Ninja Experiente fica **travado** (cadeado, motivo na dica) até a primeira vitória como Aventureiro no Arcade; a liberação fica no perfil ([perfil.md](../base/perfil.md#ninja-experiente-liberado)). As últimas runs, as conquistas e o Livro Bingo ficam no Registro; o desempenho de cada card é um atalho para o Histórico do Arcade só com as runs daquele caminho. O **Jogar** de cada card segue para o nome (só na primeira vez) e as roletas da origem, que mostram o caminho escolhido. O fim da run (Nova run ou abandono) volta ao lobby; o Voltar do lobby, ao Portão.
- Histórico (`runs_v1`): a run só entra no histórico ao **Começar a run**, depois das roletas da origem; re-rolar ou sair durante o sorteio não deixa registro. Os registros novos guardam o ciclo e as lutas vencidas (`cycle`, `fights`); as abas Histórico e Origens mostram "Ciclo N · X lutas". Os registros da campanha antiga continuam mostrando a etapa.
