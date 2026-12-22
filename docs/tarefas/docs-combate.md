---
objetivo: Fazer os docs de combate e os comentários dos dados baterem com o código de hoje, só no texto, sem mudar regra nem número.
escopo: ["docs/base/fundamentos.md", "docs/base/viloes.md", "docs/jornada/combate.md", "docs/jornada/inimigos.md", "src/data/roleta/techniques.ts", "src/data/roleta/kits.ts", "src/data/roleta/villains.ts", "docs/tarefas/docs-combate.md"]
fora: ["src/core/**", "prototype/**", "tests/**", "scripts/**", "docs/processo/**", ".claude/**"]
pronto: ["npm run check verde", "nenhum valor de dado alterado (diff de src/ só em comentário)", "issues abertas para os achados fora do escopo", "PR para o staging"]
agente: claude
superficie: nenhuma
aprovado: 2026-12-15
---

# Docs de combate em dia com o código

## Pedido
O usuário pediu para conferir se os docs batem com o código e para explicar o combate de cada modo. A análise achou textos desatualizados, e ele mandou seguir com a correção, considerando também o que a sessão da nuvem fez no mesmo dia (PRs #281 e #282, ativas de volta ao Arcade).

## Contexto
- `docs/roleta/combate.md` está em dia: foi reescrito no PR #282 e confere com `src/data/roleta/` (técnicas, passivas, ativas).
- `docs/base/fundamentos.md` ainda descreve o Arcade de antes da v0.92.0 (clone, barreiras do jogador, Portões abertos com chakra) e traz o chakra do clássico sem dizer que é do clássico.
- `docs/jornada/combate.md:19` diz veneno de 6%; o código (`balance.effects.poison`) e o próprio doc, mais abaixo, dizem 5%.
- Achados do PR #281 que ficaram sem issue: `docs/base/viloes.md` descreve regras do clássico (reações, golpe carregado) sem marcar, e o Concentrar do vilão em 15% (no Arcade é 25%, `roletaBalance.villainChakra`); `docs/jornada/inimigos.md` não cita o `difficultyMult` e diz que o infinito da Campanha é "só no Hardcore".
- Comentários velhos nos dados: uma roleta para todos os golpes (`roleta/techniques.ts`, `roleta/villains.ts`), Expansão a 50% (`roleta/kits.ts`, o valor é 60%).

## Plano
1. Corrigir os textos acima, apontando para `docs/roleta/combate.md` e `docs/jornada/combate.md` em vez de repetir regra.
2. Corrigir os comentários dos dados, sem tocar em nenhum valor.
3. Abrir issues para o que é de processo ou mexe em dado (a skill `auditar-balanceamento` com a meta antiga; a configuração do Ninja Experiente que a História não usa).
4. `npm run check`, commit e PR para o staging.

## Fora do escopo
Regras e números, o código do combate, a interface e os arquivos de processo (a skill entra numa tarefa `feature/harness-*`).

## Decisões para o usuário
Nenhuma: só texto.

## Achados
- Dois comentários velhos em `src/data/jornada/balance.ts` (Portões sem custo de HP; meta 90/65/40/15) ficaram: na CI, o `check:regras` estrito trata qualquer mudança no arquivo como mudança de número. Corrigir junto da próxima tarefa que mexer nele.
- Skill `auditar-balanceamento` com a meta antiga (90/65/40/15): #283.
- `storyStageStrengthBy.expert` e `difficultyMult.story.expert` sem uso, porque a História só tem o Aventureiro: #284.
