---
objetivo: Levar ao Arcade a variante B das ativas (uma ativa de momento por origem, várias em roleta de risco), com os números de partida recomendados, e medir o efeito na vitória sem compensar nada sozinho.
escopo: ["src/core/roleta/battle.ts", "src/data/roleta/kits.ts", "src/data/roleta/balance.ts", "src/data/strings/roleta.ts", "src/data/strings/ptBR.ts", "src/sim/roletaRunner.ts", "scripts/sim-origens.ts", "prototype/roleta/screens/battle.ts", "prototype/roleta/common.ts", "prototype/lab/**", "tests/roleta*.test.ts", "tests/balanceamento.test.ts", "tests/uilab.test.ts", "docs/roleta/combate.md", "docs/base/proposta-habilidades.md", "docs/visual/combate.md", "docs/balanceamento/benchmark.md", "changelog.d/arcade-ativas.md", "docs/tarefas/arcade-ativas.md"]
fora: ["src/core/jornada/**", "src/data/jornada/**", "src/data/balance.ts", "src/data/roleta/villains.ts", "src/data/roleta/techniques.ts", "prototype/jornada/**", "scripts/check-*.ts", "docs/processo/**"]
pronto: ["cada origem do sorteio tem a sua ativa de momento (Comum, Akimichi, Inuzuka, Prodígio, Uchiha, Hyuuga, Uzumaki e Senju), sem gastar a vez, com 1 uso por luta e 2 no nível 7", "o aviso do golpe forte do vilão aparece na luta", "testes com seed de cada ativa nova e dos usos", "tabela de antes e depois (sim:origens, 300 runs, seed 2, nos dois caminhos) com o bot que usa e o que nunca usa", "nenhum número ajustado para voltar à meta; fora da meta, as alavancas vão ao usuário", "npm run check verde", "PR para o staging"]
agente: claude
superficie: ["combate"]
aprovado: 2026-12-15
---

# Ativas de volta ao Arcade (variante B)

## Pedido
"pode implementar as recomendadas", sobre o plano do estudo das ativas ([proposta](../base/proposta-habilidades.md), item 60 de [decisoes.md](../decisoes.md)). As recomendadas são a **variante B** (ativas em roleta de risco) e os **números de partida** propostos.

## Contexto
- Substitui o contrato do estudo (`arcade-ativas-estudo`): em vez de simular A, B e C sem mudar o jogo, a B entra no jogo e a medida compara o jogo de hoje com o novo (bot que usa e bot que nunca usa).
- O motor ainda tem as ativas antigas (`useActive`) e a tela já desenha botões de ativa com os usos que sobram (os kits guardados de Nara, Yamanaka e Aburame).
- Desde a v0.92.0, a passiva das origens do sorteio faz tudo sozinha (`auto`), com os números calibrados do Arcade (`roletaBalance.auto`).

## Plano
1. **Dados**: o kit ganha a lista `manual` (o que a passiva fazia sozinho e agora sai pelo botão, com os mesmos números do Arcade) e as ativas novas. Números de partida num bloco novo `roletaBalance.actives`, marcado como proposta.
2. **Core**: as ativas manuais não gastam a vez nem chakra, têm 1 uso por luta e 2 no nível 7.

   | Origem | Ativa | O que faz |
   |---|---|---|
   | Comum | Esforço | Roleta de +3, +5 ou +7 nos ataques, pelas rodadas de hoje |
   | Akimichi | Expansão | A de hoje, no momento escolhido. No nível 7, as **Pílulas do clã** em roleta substituem a Pílula automática |
   | Inuzuka | Fera de quatro patas | 2 rodadas (3 no nível 7) |
   | Prodígio | Forçar o portão | 60% de abrir o próximo portão já; na falha, perde 10% do HP. Os Portões continuam abrindo pelo HP |
   | Uchiha | Cópia | Chance de copiar a última técnica de dano do vilão (50%, 65% e 80% pelo tomoe). Deixa de ser automática |
   | Hyuuga | Rotação | Desde o nível 1: os próximos 2 golpes recebidos caem pela metade e a metade volta para o vilão. Deixa de ser automática |
   | Uzumaki | Selamento | O jogador escolhe qual técnica do vilão selar. Deixa de ser automático na 1ª rodada |
   | Senju | Vontade do fundador | Cura 20% do HP (com o bônus da Força vital) e limpa os efeitos |

   E o **aviso do golpe forte**: quando a próxima ação sorteada é a técnica mais forte do vilão, a luta avisa.
3. **Bot e simulação**: decisões para as ativas novas; a política "nunca usa"; e a opção `--sem-ativas` no `sim:origens`, para medir a vantagem da ativa.
4. **Testes** com seed; os testes das passivas que viraram botão passam a usar o botão.
5. **Tela**: os botões já existentes, com o Selamento por técnica, e o aviso do golpe forte como estado do vilão. Só a estrutura: o acabamento visual fica para o Codex, depois.
6. **Docs**: `combate.md` (turno, kits e tela), a proposta, o contrato visual do combate, o registro com a simulação, `decisoes.md` e o fragmento do changelog.

## Fora do escopo
- O Manto do Jinchuuriki continua automático: a simulação por origem não sorteia jinchuuriki.
- As técnicas com papel e combinação.
- A Jornada.
- O acabamento visual (Codex).
- **Compensar o balanceamento**: se a vitória sair da meta, a tabela e as alavancas vão ao usuário.

## Decisões para o usuário
- Os números de partida acima, escolhidos sem simulação prévia.
- A Rotação desde o nível 1 (antes, a automática só vinha no nível 4).
- As Pílulas em roleta no lugar da Pílula automática do Akimichi no nível 7.
- O Hyuuga ficou sem despertar no nível 4 (a Rotação, que vinha no 4, agora vem pelo botão desde o 1).

## Resultado
- Simulação de antes e depois no [registro](../registro.md) e na [proposta](../base/proposta-habilidades.md): no Ninja Experiente, Senju (72%), Prodígio (65%), Hyuuga (64%) e Uzumaki (57%) passam da meta; nada foi compensado, e as alavancas estão no item 60 de [decisoes.md](../decisoes.md). `check:meta` verde (a média do Arcade não mudou).
- Testes que mudaram porque a passiva virou botão (`tests/balanceamento.test.ts` e `tests/roleta.test.ts`): os de Esforço, Expansão e Pílula, Fera, Cópia, Rotação, Selamento e o de "nenhuma origem tem botão de ativa", que agora conferem a ativa de cada origem.

## Achados
- Os três desencontros de docs anotados em `docs/tarefas/habilidades-comuns.md` e no PR #281 seguem sem issue.
