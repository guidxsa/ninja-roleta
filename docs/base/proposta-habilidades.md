# Proposta: habilidades comuns aos três modos e ativas de volta ao Arcade

> **Desenho aprovado pelo usuário em 15/12/2026** ([decisoes.md](../decisoes.md), item 60). Ainda não implementado: o próximo passo é o estudo com simulação ([abaixo](#estudo)). Os números deste arquivo são ponto de partida; os finais saem da simulação, contra a meta (Aventureiro 75, Ninja Experiente 50, ±5).

## Pedido

O Arcade perdeu as habilidades ativas na v0.92.0 ("rápido e explosivo", item 40) e os movimentos ficaram menos diversos. O usuário quer um meio-termo: **ação ativa do jogador sem ser algo maçante**. E pediu que as habilidades sejam **comuns aos outros modos**, mesmo com implementação e balanceamento diferentes em cada um.

## Princípio: a mesma habilidade, um volume por modo

Cada origem ou classe tem um **catálogo de habilidades** com o mesmo nome, a mesma identidade e a mesma decisão para o jogador nos três modos. O que muda por modo é a implementação e os números:

| Camada | Igual nos três modos | Muda por modo |
|---|---|---|
| Nome e identidade | Esforço é o Esforço; o Manto é o Manto | — |
| A decisão do jogador | **Quando** usar (o momento), não **se** usar | — |
| Regra de uso | A ativa **não gasta a vez** e sai **uma por turno**, como o item da bolsa ([jornada/combate.md](../jornada/combate.md#turno)) | — |
| Limite | — | Arcade: **usos por luta**. História e Campanha: chakra e espera (já é assim) |
| Efeito e números | — | Cada modo calibra pela própria meta e pelo próprio ritmo de luta |
| Evolução | — | Arcade: nos níveis 4 e 7. História e Campanha: pela árvore de talentos |

O núcleo comum (acerto, dano, efeitos, barreiras) segue a proposta de unificação das regras de combate, que ainda vai virar tarefa própria.

## O que tornava as ativas antigas maçantes

Entre a v0.80.0 e a v0.91.0, o Arcade usava os kits completos do clássico. O problema era o excesso de botão e de conta, não a ativa em si:

| Problema de antes | Regra nova no Arcade |
|---|---|
| Ativa com manutenção: ligar, pagar a cada rodada, desligar (Sharingan, Byakugan) | **Nenhuma ativa com manutenção.** O que fica sempre aceso continua passiva |
| Várias ativas por origem | **Uma ativa por origem**, que evolui nos níveis 4 e 7 |
| Ativa que gastava a vez e competia com o ataque | A ativa **não gasta a vez** |
| Usar toda rodada virava rotina | **1 uso por luta, 2 no nível 7** |
| Técnicas que só diferiam no número | Técnicas com **papéis** diferentes e uma **combinação** entre elas |

## O desenho

1. **A passiva continua automática.** Ela é o piso: quem nunca toca na ativa ainda joga bem.
2. **Uma ativa de momento por origem.** No Arcade, várias ativas viram **mini-roletas de risco** (Forçar os Portões, Pílulas do clã, Esforço), que são a identidade do jogo.
3. **Aviso do golpe forte do vilão.** A intenção do vilão já é sorteada no fim da rodada anterior ([viloes.md](viloes.md#regras-de-combate-dos-vilões)). A tela mostra só a intenção perigosa ("Zabuza prepara o Dragão de água"). Isso dá sentido a Defender e às ativas de resposta (Rotação, Selamento, Fera), sem botão novo.
4. **Técnicas com papel.** Cada origem tem 3 técnicas além do Taijutsu básico: uma **barata e certeira**, uma de **efeito** e um **finalizador**, que fica mais forte se o efeito estiver no alvo. São cerca de 6 botões no turno (3 técnicas, o básico, Defender e Concentrar), mais a ativa, perto da Jornada.

## Catálogo de habilidades por origem ou classe

A coluna Jornada mostra o que já existe na História e na Campanha ([classes.md](../jornada/classes.md#ativas-de-classe), [talentos.md](../jornada/talentos.md)) e onde a mesma habilidade entraria. As classes que ainda não existem na Jornada (item 11 de [decisoes.md](../decisoes.md)) entram com a mesma identidade.

| Origem ou classe | Habilidade comum | Arcade (proposta) | História e Campanha |
|---|---|---|---|
| Comum | **Esforço** | Vira botão (hoje é automático na 1ª rodada): roleta de +3, +5 ou +7 nos ataques por 3 rodadas | Já é a ativa: +3 por 3 turnos, com chakra e espera |
| Akimichi | **Expansão** e **Pílulas do clã** | Expansão no momento escolhido; no nível 7, Pílulas em roleta (verde, amarela, vermelha: mais força e mais risco) | Com a classe Akimichi (item 11) |
| Inuzuka | **Fera de quatro patas** | 2 rodadas de speed, esquiva e Dupla alta | Com a classe Inuzuka (item 11) |
| Prodígio | **Portões** e **Forçar o portão** | Os Portões continuam abrindo pelo HP; a ativa é **Forçar**: roleta que abre o próximo portão agora, com chance de ferir a si mesmo | Portões já são a ativa; Forçar pode entrar como talento |
| Uchiha | **Sharingan** e **Cópia** | O Sharingan continua aceso; a ativa é a **Cópia**: usa a última técnica do vilão contra ele | O Sharingan já é a ativa (fortalecimento); a Cópia pode entrar como talento |
| Hyuuga | **Byakugan** e **Rotação** | O Byakugan continua aceso; a ativa é a **Rotação**: o próximo golpe recebido cai pela metade e devolve dano | O Byakugan já é a ativa (postura); a Rotação existe como técnica de escudo |
| Uzumaki | **Selamento** | O jogador **escolhe qual técnica** do vilão selar | Com a classe Uzumaki (item 11) |
| Senju | **Vontade do fundador** | Cura 10% e limpa os efeitos | Com a classe Senju (item 11) |
| Jinchuuriki | **Manto** | Deixa de ligar sozinho a 50% do HP e vira botão | O Manto da Kyuubi já é ativa de classe do Naruto |

O Hyuuga mostra o princípio: o Byakugan é postura com manutenção na Jornada, onde a luta é longa, e passiva no Arcade, onde a luta é curta. É a mesma habilidade com outra implementação.

### Técnicas com papel e combinação (exemplos)

| Papel | Hyuuga | Uchiha |
|---|---|---|
| Barata e certeira | Punho Gentil | Grande Bola de Fogo |
| Efeito | Selo dos Pontos Vitais (Bloqueio de chakra) | Ilusão da Dor (Medo) |
| Finalizador, mais forte com o efeito no alvo | 64 Palmas, com bônus contra vilão bloqueado | Tsukuyomi, com bônus contra vilão com Medo |

A Jornada já tem combinações nas árvores ([talentos.md](../jornada/talentos.md)); a ideia é a mesma, com outros números.

## Estudo

Antes de qualquer número entrar no jogo, um estudo com simulação, sem mexer nos dados do jogo:

| Variante | Ativa no Arcade |
|---|---|
| A | Simples, 1× por luta (2× no nível 7) |
| B | Roleta de risco, como no catálogo acima (recomendada: reaproveita `useActive`, onde Forçar, Pílulas, Cópia e Selamento ainda estão, com testes) |
| C | Carrega com a luta (um medidor que enche ao dar e tomar dano) |

| Medida | Para quê | Alvo sugerido |
|---|---|---|
| Vitória por origem | A meta continua a mesma | Aventureiro 75, Ninja Experiente 50, ±5 |
| Rodadas por luta | Não perder o "rápido e explosivo" | 5 a 8 (chefe até 8) |
| **Vantagem da ativa** (bot que usa bem contra bot que nunca usa) | A ativa importa sem ser obrigatória | +5 a +10 pontos de vitória |
| Ativas usadas por luta | É momento, não rotina | 1 a 2 |

O resultado vai ao usuário com a tabela de antes e depois, para escolher a variante.

### Resultado da variante B no jogo (tarefa arcade-ativas, 15/12/2026)

O usuário pediu para implementar as recomendadas: a **variante B** entrou no Arcade com os números de partida, e o estudo virou a medida do jogo de hoje contra o novo (`npm run sim:origens -- --runs 300 --seed 2`, e `--sem-ativas` para o bot que nunca usa). Regras em [roleta/combate.md](../roleta/combate.md#kits).

| Origem | Aventureiro antes | depois | sem usar a ativa | Ninja Experiente antes | depois | sem usar a ativa | Ativas por luta (Av / NE) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Comum | 84% | 80% | 75% | 52% | 49% | 34% | 1,0 / 1,1 |
| Akimichi | 78% | 79% | 79% | 56% | 54% | 48% | 0,4 / 0,9 |
| Inuzuka | 90% | 85% | 86% | 55% | 56% | 56% | 1,0 / 1,4 |
| Prodígio | 81% | 88% | 85% | 55% | **65%** | 58% | 1,0 / 1,4 |
| Uchiha | 85% | 84% | 83% | 47% | 54% | 47% | 1,0 / 1,1 |
| Hyuuga | 83% | 89% | 77% | 56% | **64%** | 45% | 0,8 / 0,8 |
| Uzumaki | 81% | 83% | 76% | 51% | **57%** | 48% | 1,0 / 1,4 |
| Senju | 85% | 90% | 78% | 55% | **72%** | 51% | 0,3 / 0,6 |

Contra os alvos acima:
- **Vantagem da ativa** no Ninja Experiente: +15 (Comum), +6 (Akimichi), 0 (Inuzuka), +7 (Prodígio), +7 (Uchiha), +19 (Hyuuga), +9 (Uzumaki) e +21 (Senju). A Fera do Inuzuka quase não pesa; a Rotação e a Vontade do fundador pesam demais.
- **Meta**: no Ninja Experiente, Prodígio, Hyuuga, Uzumaki e Senju passam de 55%; no Aventureiro, quase todas já passavam de 80% antes. A média que a guarda da CI mede não mudou (83% e 57%, `check:meta` verde).
- **Rodadas por luta**: 4,0 a 8,8, como antes (o Uzumaki já passava de 8 no Ninja Experiente).
- **Ativas por luta**: perto de 1; o Akimichi e o Senju ficam abaixo, porque o bot só usa a Expansão e a Vontade do fundador com pouco HP.

Nesse PR os números não foram mexidos para voltar à meta. Em 22/12/2026 o usuário aprovou cortar a Rotação, a Vontade do fundador e o Selamento (tabela no [registro](../registro.md#balanço-das-ativas-de-momento-tarefa-arcade-ativas-balanco-22122026)); no mesmo dia, o Selamento voltou às 2 rodadas e os Portões automáticos do Prodígio ficaram mais tardios e mais caros ([registro](../registro.md#portões-do-prodígio-e-selamento-tarefa-arcade-portoes-balanco-22122026)); o que falta está no item 60 de [decisoes.md](../decisoes.md).

## Em aberto

- A habilidade do Senju (Vontade do fundador) é a mais genérica do catálogo.
- Se a História e a Campanha ganham o aviso do golpe forte também.
- Se Forçar (Prodígio) e Cópia (Uchiha) entram como talentos na Jornada, e em qual ramo.
