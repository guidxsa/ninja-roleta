---
objetivo: Abrir o Moveset da Campanha em janela e a Ficha pelo cartão do integrante.
escopo: ["prototype/jornada/index.ts", "prototype/jornada/mapTable.ts", "prototype/jornada/moveset.ts", "prototype/jornada/teamSheet.ts", "prototype/styles/jornada-moves.css", "prototype/styles/jornada-run.css", "prototype/lab/scenarios/jornadaRun.ts", "src/data/strings/jornada.ts", "docs/visual/run-campanha.md", "docs/visual/componentes/moveset.md", "docs/ui-lab/SCREEN_INVENTORY.md"]
fora: ["src/core/**", "src/state/**", "prototype/jornada/battle.ts", "prototype/jornada/rootTreeScreen.ts"]
pronto: ["Moveset em janela sobre a mesa com Fechar e Salvar acessíveis", "cartões no desktop e retratos no celular abrem o membro escolhido", "mapa e escolha do jogador preservados ao fechar ou salvar", "UI Lab e npm run check verdes"]
agente: codex
superficie: ["run-campanha", "componentes/moveset"]
---

# Janelas da Campanha

O Moveset da Campanha usa a moldura de chumbo da Loja, com rolagem interna e Salvar centralizado. Tocar no cartão ou no retrato abre a Ficha no integrante correspondente. As ações da build continuam junto do líder. A Árvore de Talentos, o Moveset da História e as regras de jogo seguem seus fluxos atuais.
