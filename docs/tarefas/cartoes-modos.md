---
objetivo: Levar para staging os cards revisados dos modos e os dois saves da Campanha.
escopo: ["prototype/**", "public/img/cenas/*-lab-hd.webp", "src/data/strings/jornada.ts", "src/data/strings/roleta.ts", "src/state/jornadaSave.ts", "tests/jornada.test.ts", "docs/jornada/run.md", "docs/visual.md", "docs/ui-lab/SCREEN_INVENTORY.md"]
fora: ["src/core/**", "src/data/balance/**", ".github/**", "docs/processo/**"]
pronto: ["npm run check verde", "saves legados carregam na dificuldade correta", "cards e retomada conferidos no UI Lab"]
agente: codex
---

# Cards dos modos e saves da Campanha

O lote reúne as versões revisadas no UI Lab. Arcade e Campanha usam os pergaminhos com fundo próprio, títulos e leques responsivos. A Campanha mostra o progresso dentro de cada card e guarda uma aventura por dificuldade. Os experimentos da História incluem as capas e a navegação entre os arcos.

O save anterior da Campanha serve de origem para a dificuldade gravada nele quando ainda não existe um slot dedicado. Os testes cobrem esse caso e a conclusão de uma partida enquanto a outra continua salva.
