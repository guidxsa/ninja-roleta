---
objetivo: Levar o carrossel aprovado no UI Lab à entrada do modo História em staging.
escopo: ["prototype/jornada/index.ts", "prototype/jornada/storyCover.ts", "prototype/lab/journey-card.css", "prototype/lab/scenarios/journey*.ts", "prototype/lab/scenarios/jornada.ts", "prototype/styles/index.css", "prototype/styles/tokens.css", "prototype/styles/shinobi/historia-capas.css", "docs/visual.md", "docs/jornada/run.md"]
fora: ["src/core/**", "src/state/**", "public/img/**"]
pronto: ["Entrada História usa as capas com e sem partida salva", "A janela do Naruto atualiza arte e descrição por arco e permite voltar à visão geral", "npm run check verde", "Publicação confirmada em staging"]
agente: codex
---

# Carrossel da História no jogo

O usuário viu as alterações no UI Lab e relatou que elas ainda faltavam em staging. A entrada do jogo deve usar as mesmas capas do cenário aprovado, com os atalhos de nova partida e retomada. Os cenários de comparação do UI Lab continuam disponíveis.

A verificação cobre a entrada pelo Portão, a confirmação ao recomeçar, os arcos na janela do Naruto e a capa do Sasuke. Regras e dados de jogo estão fora do escopo.
