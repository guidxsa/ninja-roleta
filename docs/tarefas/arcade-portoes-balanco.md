---
objetivo: Trazer o Prodígio do Arcade para a meta pelos Portões automáticos e devolver ao Selamento do Uzumaki as rodadas de antes, com os números aprovados pelo usuário.
escopo: ["src/data/roleta/balance.ts", "src/data/strings/roleta.ts", "tests/balanceamento.test.ts", "tests/roleta.test.ts", "docs/roleta/combate.md", "docs/base/fundamentos.md", "docs/base/proposta-habilidades.md", "docs/tarefas/arcade-portoes-balanco.md"]
fora: ["src/core/**", "src/data/balance.ts", "src/data/jornada/**", "prototype/**", "scripts/**", "docs/processo/**"]
pronto: ["os dois ajustes aprovados no jogo", "tabela de antes e depois no registro", "npm run check e check:meta verdes", "PR para o staging"]
agente: claude
superficie: nenhuma
aprovado: 2026-12-22
---

# Portões do Prodígio e Selamento do Uzumaki no Arcade

## Pedido
"Aplicar os dois", em resposta à proposta com a tabela das variantes.

## Contexto
Item 60 de [decisoes.md](../decisoes.md), depois da tarefa [arcade-ativas-balanco](arcade-ativas-balanco.md).

## Plano
1. Prodígio: os Portões automáticos abrem com 50/35/25/15% do HP (eram 60/45/30/15) e custam 2% do HP por portão aberto a cada rodada (era 1%).
2. Uzumaki: o Selamento volta a 2 rodadas, 3 no nível 7 (eram 1 e 2 desde a tarefa anterior).
3. Dica, testes e docs; medir e registrar.

## Fora do escopo
Os multiplicadores dos Portões (`src/data/balance.ts`, divididos com o clássico), a chance de Forçar e o Senju.

## Decisões para o usuário
O Senju, que segue em 60% no Ninja Experiente (item 60).

## Achados
Nenhum.
