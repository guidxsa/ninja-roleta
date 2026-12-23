---
objetivo: O projeto passa a ser feito só com o Claude Code; regras, docs, skills, scripts e testes deixam de mandar usar o Codex.
escopo: ["AGENTS.md", "CLAUDE.md", ".gitignore", ".codex/**", ".claude/hooks/stop-check.sh", ".claude/skills/**", ".github/**", "docs/processo/**", "docs/visual/combate.md", "docs/tarefas/arvore-circular.md", "docs/tarefas/arcade-lobby.md", "docs/tarefas/historia-campanha.md", "docs/tarefas/harness-so-claude.md", "scripts/delegar.ts", "scripts/check-regras.ts", "scripts/check-escopo.ts", "scripts/metricas.ts", "scripts/metricas-relatorio.ts", "tests/delegar.test.ts", "tests/checkRegras.test.ts", "tests/checkEscopo.test.ts", "tests/metricas.test.ts", "package.json"]
fora: ["src/**", "prototype/**", "public/**", "CHANGELOG.md"]
pronto: ["nenhuma instrução vigente manda usar o Codex", "npm run check verde", "PR para o staging, com merge do usuário"]
agente: claude
superficie: nenhuma
---

# Só o Claude Code

## Pedido
"O projeto agora está usando apenas o claude code. Corrija os rastros do codex, as documentações e instruções gerais que contrariam esse fato e me mostre durante a sessao as decisoes que eu preciso tomar."

## Decisões do usuário (22/12/2026)
1. **Imagens**: o usuário gera na ferramenta que preferir; o Claude escreve a instrução, integra, registra e confere.
2. **Revisão de IA da release**: um subagente do Claude, sem o contexto da conversa, só para informar.
3. **`AGENTS.md`** continua a fonte única; o `CLAUDE.md` o importa.
4. **`feature/historia-ritmo-e-desafio`** (trabalho do Codex sem PR): fica intacta e é avaliada depois desta tarefa.

## Plano
1. Apagar o guia do Codex, a delegação (doc, script, teste e comando) e o `.codex/hooks.json`.
2. `AGENTS.md`: tirar a divisão por área e a delegação; o Claude faz também o visual.
3. Skills, modelos, `docs/processo/`, workflow das issues e `.gitignore`.
4. `check:escopo` sem o aviso `area-do-agente`; `check:regras` sem a cópia de skill para o Codex e com a lista protegida atual; métricas sem a coluna de revisões do Codex.

## Fora do escopo
Histórico: `docs/registro.md`, `CHANGELOG.md`, contratos antigos (`agente: codex`), o corpo do `plano-harness.md`, créditos de arte e nomes de teste que citam uma revisão do Codex. Eles contam o que aconteceu; só saiu o link para o doc apagado.

## Achados
Nenhum.
