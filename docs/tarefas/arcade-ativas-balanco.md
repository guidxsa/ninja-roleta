---
objetivo: Trazer para perto da meta as origens do Arcade que passaram dela com as ativas de momento, com os números aprovados pelo usuário (Rotação, Vontade do fundador e Selamento).
escopo: ["src/data/roleta/balance.ts", "src/data/strings/roleta.ts", "tests/balanceamento.test.ts", "tests/roleta.test.ts", "docs/roleta/combate.md", "docs/base/proposta-habilidades.md", "docs/tarefas/arcade-ativas-balanco.md"]
fora: ["src/core/**", "src/data/balance.ts", "src/data/jornada/**", "prototype/**", "scripts/**", "docs/processo/**"]
pronto: ["os três números aprovados no jogo", "tabela de antes e depois (sim:origens, 300 runs, seed 2) no registro", "npm run check e check:meta verdes", "PR para o staging"]
agente: claude
superficie: nenhuma
aprovado: 2026-12-22
---

# Balanço das ativas de momento do Arcade

## Pedido
"vamos balancear as quatro origens acima da meta". Com a tabela das alavancas na mão, o usuário respondeu "Sim, aplica 1 a 3".

## Contexto
Item 60 de [decisoes.md](../decisoes.md): no Ninja Experiente, Senju (72%), Prodígio (65%), Hyuuga (64%) e Uzumaki (57%) passaram da meta (50 ±5) com as ativas do PR #282.

## Plano
1. Hyuuga: a Rotação corta 1 golpe (eram 2).
2. Senju: a Vontade do fundador cura 10% do HP (eram 20%).
3. Uzumaki: o Selamento dura 1 rodada, 2 no nível 7 (eram 2 e 3).
4. Textos das dicas, testes e docs; medir de novo e registrar.

## Fora do escopo
O Prodígio: o excesso dele vem dos Portões automáticos, não da ativa. A medida e a proposta vão ao usuário à parte. O Aventureiro acima da meta (item 54) também não entra.

## Decisões para o usuário
O que fazer com o Senju, que ainda fica acima da faixa, e com o Prodígio (item 60).

## Achados
Nenhum.
