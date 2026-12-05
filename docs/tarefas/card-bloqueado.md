---
objetivo: O caminho bloqueado (Ninja Experiente no Arcade e na Campanha) vira um card próprio "Bloqueado", com o motivo na dica, no lugar do card do caminho com o cadeado no canto.
escopo: ["prototype/modeCard.ts", "prototype/roleta/screens/lobby.ts", "prototype/jornada/index.ts", "prototype/styles/shinobi/jornada-modos.css", "src/data/strings/roleta.ts", "src/data/strings/jornada.ts", "src/data/strings/ptBR.ts", "prototype/lab/**", "tests/**", "docs/visual/menus.md", "docs/ui-lab/**", "docs/tarefas/card-bloqueado.md", "changelog.d/card-bloqueado.md"]
fora: ["src/core/**", "src/data/balance*", "public/**", "prototype/styles/shinobi/menus-chumbo.css", "prototype/styles/shinobi/cards-etiqueta.css", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "roleta.lobby (primeiro acesso) e jornada.path.menu:locked mostram o card Bloqueado, com o motivo na dica (mouse, foco e toque) e no leitor de tela", "o card Bloqueado continua com o data-choice e o aria-disabled, e o choose segue ignorando o clique", "teste do modeCard para o card bloqueado"]
agente: claude
superficie: ["menus"]
aprovado: 2026-12-04
---

# Card Bloqueado (estrutura)

## Pedido
"Quando um modo está bloqueado substitua o card por um card Bloqueado (arte própria) que tem uma dica do motivo de estar bloqueado."

## Contexto
Hoje o `modeCard` com `locked` desenha o card do caminho inteiro (leque de silhuetas, nome, selo) e só troca a ação por um cadeado com "Bloqueado". Dois lugares usam: o Ninja Experiente do Arcade (`roleta/screens/lobby.ts`) e o da Campanha (`jornada/index.ts`). Os motivos já existem (`expertLocked` em `roleta.ts` e `jornada.ts`).

## Plano
1. `modeCard`: com `locked` num card de capa, monta o card Bloqueado: `mode-card--locked`, fundo próprio (`modeCoverBackground` com `data-cover-mode="locked"`), um emblema de cadeado grande, o título "Bloqueado" e, menor, o nome do caminho. O motivo vai na dica (`tip`) e num `sr-only`. Mantém `data-choice` e `aria-disabled`.
2. Texto "Bloqueado" nas strings (hoje está escrito no `modeCard`).
3. CSS mínimo em `jornada-modos.css` para o card ficar de pé; a arte é da tarefa seguinte, do Codex.
4. Teste e cenários do UI Lab (conferir se `roleta.lobby` e `jornada.path.menu:locked` já mostram o bloqueio). `docs/visual/menus.md` e o fragmento do changelog.

## Fora do escopo
- A arte do card Bloqueado, a composição do card do Aventureiro e o tamanho dos carimbos: tarefa `card-bloqueado-arte`, do Codex, depois do merge desta.
- A regra de liberação do Ninja Experiente.

## Decisões para o usuário
- O card mostra o nome do caminho bloqueado em letra menor, abaixo de "Bloqueado", para dizer o que está fechado.

## Achados
