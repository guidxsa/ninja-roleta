---
objetivo: Encurtar o Domo do Jirobo e trazer a História no Aventureiro para a faixa de 70% a 80%, conforme a variante medida em 77,3%.
escopo: ["src/core/jornada/trail.ts", "src/core/jornada/run.ts", "src/core/jornada/battle.ts", "src/core/jornada/types.ts", "src/core/jornada/ai.ts", "src/data/jornada/stages.ts", "src/data/strings/jornada.ts", "prototype/jornada/battle.ts", "tests/roteiro.test.ts", "tests/uilab.test.ts", "tests/jornada*.test.ts", "docs/jornada/cronologia.md", "docs/jornada/roteiro.md", "docs/jornada/inimigos.md", "docs/visual/combate.md", "docs/tarefas/historia-ritmo.md", "changelog.d/historia-ritmo.md"]
fora: ["prototype/styles/**", "public/img/**", "src/core/roleta/**", "src/data/roleta/**", "src/data/jornada/generic.ts", "src/data/jornada/balance.ts", "scripts/check-meta.ts", "docs/processo/**"]
pronto: ["Domo da História permite um uso de Muralha de Terra por combate", "Ataque físico, ninja e mental dos inimigos multiplicado por 1,15 na Emboscada do Som e nas fases de Gaara, e por 1,30 no Vale do Fim", "História no Aventureiro dentro de 70% a 80% em 300 partidas com seed 2", "Mediana do Domo menor que a do staging de referência, com relatório de mediana e percentil 90", "npm run check e check:meta verdes", "PR para staging"]
agente: claude
aprovado: 2026-12-13
superficie: ["combate"]
---

# Ritmo e desafio da História

## Contexto

Depois da revisão narrativa, o bot conclui 256 de 300 partidas da História no Aventureiro. No Domo, a duração mediana é 42 rodadas e o percentil 90 é 54. A Muralha aparece sete vezes na mediana e absorve 430 de dano.

A variante escolhida para aprovação concluiu 232 de 300 partidas e reduziu o Domo a 26 rodadas na mediana e 31 no percentil 90.

## Mudanças propostas

1. Limitar Jirobo a uma Muralha de Terra por tentativa do Domo da História. O limite vale para a IA e aparece como indisponibilidade da técnica após o uso. O Domo de Terra e o Clone de Terra continuam disponíveis.
2. Aplicar multiplicador de ataque inimigo de 1,15 na Emboscada do Som e nas fases de Gaara. No Vale do Fim, aplicar 1,30. Os multiplicadores entram no cálculo de força do encontro antes do arredondamento. O HP, as resistências e os gatilhos das cenas seguem os dados que já existem.
3. Repetir a simulação de 300 partidas com seed 2. Conferir o uso único e o reinício em nova tentativa. Jogar cenários de Domo, Gaara e Vale e verificar a combinação com o objetivo de cada confronto. Comparar a Campanha no Jirobo e os outros encontros da História para detectar efeitos fora das quatro paradas.

## Fora do escopo

Rebalanceamento de Arcade, Campanha e infinito. Revisão de talentos, itens ou narrativa. Alteração de arte, layout e meta da CI. Publicação de versão em produção.

## Integração (22/12/2026)

O código é do Codex (branch `feature/historia-ritmo-e-desafio`, 13/12/2026), que ficou sem PR. Com o projeto só no Claude Code, o usuário pediu a avaliação e aprovou a integração ("Pode integrar"). O Claude trouxe o commit para a `feature/historia-ritmo`, resolveu os conflitos em `registro.md` e `inimigos.md` e mediu de novo com quatro seeds: 86,5% → 79% (tabela no [registro](../registro.md#ritmo-e-desafio-da-história-tarefa-historia-ritmo-22122026)).

## Achados

Nenhum.
