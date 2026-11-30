---
objetivo: Atualizar a skill Impeccable de 4.9.0 para 4.12.1 e fixar a versão nova no skills-lock.json.
escopo: ["skills-lock.json", "AGENTS.md", "docs/tarefas/harness-impeccable.md"]
fora: ["src/**", "prototype/**", "public/**", ".codex/hooks.json", "PRODUCT.md", "DESIGN.md", ".impeccable/**"]
pronto: ["npm run check verde", "skill instalada no Claude Code e no Codex na 4.12.1", "os launchers que o .codex/hooks.json chama continuam no mesmo caminho"]
agente: claude
superficie: nenhuma
---

# Impeccable 4.12.1

## Pedido
"Atualize o impeccable local."

## Contexto
O AGENTS.md (seção Skill de terceiros) manda atualizar o Impeccable só numa tarefa de processo, com o `skills-lock.json` novo no mesmo commit (risco aceito em 27/11/2026, #54). A versão local era a 4.9.0; a última tag é a `skill-v4.12.1` (30/11/2026).

## Plano
1. `npx skills update impeccable -p -y` no clone: a skill vai para `.agents/skills/impeccable/`, e `.claude/skills/impeccable` vira um link para ela (os dois ficam fora do git).
2. O `skills-lock.json` novo (hash e commit `e133001`) entra nesta branch.
3. O AGENTS.md passa a citar a 4.12.1.
4. Os hooks do Codex não mudam: `scripts/impeccable` e `scripts/impeccable.cmd` seguem no mesmo caminho.

## Fora do escopo
- O contexto de design (`PRODUCT.md`, `DESIGN.md`, `.impeccable/`): o `doctor` da versão nova pode sugerir ajustes, que ficam para outra tarefa.
- Os hooks do Codex.

## Achados
