---
objetivo: Ligar o modo infinito no Ninja Experiente do Arcade e da Campanha. Depois do chefe final, o jogo pergunta se o jogador quer continuar. Qualquer avanço além do fim original conta como vitória, com a etiqueta de infinito no histórico e o recorde no perfil.
escopo: ["src/data/roleta/balance.ts", "src/data/jornada/balance.ts", "src/data/strings/**", "src/core/roleta/**", "src/core/jornada/run.ts", "src/state/**", "prototype/roleta/**", "prototype/jornada/index.ts", "prototype/registry.ts", "prototype/lab/**", "tests/**", "docs/roleta/**", "docs/jornada/**", "docs/base/perfil.md", "docs/ui-lab/**", "changelog.d/infinito-experiente.md", "docs/tarefas/infinito-experiente.md"]
fora: ["AGENTS.md", "scripts/check-meta.ts", "prototype/styles/**", "public/**", "docs/visual.md", "src/data/balance.ts"]
pronto: ["npm run check verde", "npm run check:meta verde e sem mudança na vitória até o fim original", "teste: o Ninja Experiente vencido segue de ciclo no Arcade e na Campanha; o Aventureiro e a História não", "teste: a run que passa do fim original fica como vitória, com o ciclo alcançado", "no navegador: a vitória do Ninja Experiente pergunta se quer continuar, e o histórico mostra a etiqueta de infinito"]
agente: claude
aprovado: 2026-11-28
---

# Continuar no infinito do Ninja Experiente

## Pedido
PR 3 do redesenho da dificuldade ([decisões](../decisoes.md), item 53). O usuário decidiu, em 28/11/2026:
- o "continuar?" depois do chefe final existe só no Ninja Experiente;
- no infinito, os inimigos ficam mais fortes a cada ciclo, reaproveitando a escala que o Hardcore usava;
- "qualquer avanço além do final original é marcado como vitória, mas também tem uma tag de modo infinito e registra o recorde";
- o Arcade continua só em memória: o recorde fica no perfil local que já existe.

## Contexto
- O PR 2 (#130) deixou o infinito desligado: `infinite.difficulty` é `null` em `src/data/roleta/balance.ts` e `src/data/jornada/balance.ts`.
- **O que já existe:**
  - a tela de vitória do Arcade (`prototype/roleta/screens/end.ts`) e a da Campanha (`prototype/jornada/index.ts`) já oferecem "Seguir para o ciclo N" quando o infinito vale;
  - o recorde já fica no perfil (`recordRoletaReach`, `recordJornadaReach`) e aparece com a etiqueta "Recorde!";
  - a vitória não se desfaz quando a run cai depois (`runHistory`, `jornadaRuns`).
- **O que falta:**
  - ligar o infinito no Ninja Experiente;
  - deixar claro na vitória que é uma escolha (continuar ou encerrar);
  - pôr a etiqueta de infinito nas runs do histórico que passaram do fim original.
- A escala por ciclo (`r.infinite.perCycle` e `j.infinite.enemyCycleMult`) não muda. A meta da profundidade do infinito fica para os modificadores (PR 6): aqui só se mede.

## Plano
1. **Dados.** `infinite.difficulty: 'expert'` no Arcade e na Jornada. A História continua sem infinito, porque `canContinueCycle` já exige a Campanha.
2. **Vitória do Ninja Experiente.** Uma linha curta pergunta se o jogador quer continuar no infinito, com os dois botões que já existem ("Seguir para o ciclo 2" e "Nova run" no Arcade; "Seguir" e "Voltar ao início" na Campanha). No Aventureiro, a linha diz que o infinito é do Ninja Experiente.
3. **Etiqueta de infinito no histórico.** No Registro, a run que passou do fim original ganha o chip "Infinito", com o ciclo alcançado, no Arcade e na Campanha.
4. **Recorde.** Continua o melhor ciclo no perfil. Confiro que o Aventureiro não o altera, já que só o Ninja Experiente passa do ciclo 1.
5. **Testes:**
   - o infinito com os dados reais, sem a chave de teste do PR 2;
   - o Aventureiro e a História não seguem de ciclo;
   - a vitória continua vitória depois de cair no ciclo 2;
   - a etiqueta e o recorde.
   - A chave que os testes e o UI Lab usavam para ligar o infinito sai.
6. **Simulação.** `sim-origens --ciclos 5` e `sim-jornada 300 2 5`, para medir a profundidade do infinito (onde o bot cai), registrada no `registro.md` sem meta.
7. **Docs e changelog:**
   - `docs/roleta/run.md` e `docs/jornada/run.md` perdem a nota de "até o PR 3";
   - `docs/base/perfil.md` ganha a etiqueta;
   - o inventário do UI Lab acompanha;
   - fragmento `changelog.d/infinito-experiente.md`.

## Fora do escopo
- O cadeado do Ninja Experiente (PR 4).
- O visual da vitória, dos cards e da coluna (PR 5, Codex). Aqui o texto e o chip usam as classes que já existem.
- Os modificadores por ciclo e a meta da profundidade (PR 6).
- Qualquer número da escala do infinito ou da vitória até o fim original.

## Decisões para o usuário
- **Sem janela nova:** o "continuar?" é a linha na tela de vitória com os botões que já existem. A alternativa seria uma janela de confirmação, que acrescenta um toque.
- **Nome da etiqueta:** "Infinito · ciclo N".

## Achados
- Nenhum ainda.
