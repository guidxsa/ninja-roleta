---
objetivo: Corrigir as issues 66, 169, 185, 209, 210 e 214 - filtros e conquistas do Registro, texto do leitor de tela, música aberta do disco, arte baixada à toa e a linha de elemento vazia.
escopo: ["prototype/registry.ts", "prototype/bingoSheet.ts", "prototype/jornada/relics.ts", "prototype/jornada/index.ts", "prototype/roleta/common.ts", "prototype/roleta/screens/lobby.ts", "prototype/art.ts", "prototype/audio.ts", "prototype/styles/shinobi/jornada-modos.css", "src/data/jornada/achievements.ts", "tests/registroEBugs.test.ts", "docs/base/perfil.md", "docs/base/plataforma.md", "docs/registro.md", "docs/tarefas/registro-e-bugs.md", "changelog.d/registro-e-bugs.md"]
fora: ["src/core/**", "src/state/**"]
pronto: ["npm run check verde", "Registro: os filtros do Livro Bingo e das Relíquias duram enquanto a janela está aberta", "Histórico: História e Campanha mostram as conquistas do próprio modo e as comuns", "lobby do Arcade e tela da História baixam só a panorâmica", "a música toca com o prototipo.html aberto do disco", "leitor de tela sem ponto duplo; ficha sem afinidade sem a linha Elemento"]
agente: claude
superficie: ["menus"]
aprovado: 2026-12-10
---

# Registro e bugs das issues

## Pedido
"Resolva os que podem ser resolvidos que você indicou" (issues 66, 169, 185, 209, 210 e 214).

## Achados
