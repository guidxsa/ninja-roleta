---
objetivo: Centralizar a revelação da equipe, facilitar a leitura da carta da Campanha no desktop e alinhar o Moveset à tipografia Shinobi.
escopo: ["prototype/styles/jornada.css", "prototype/styles/jornada-run.css", "prototype/styles/jornada-moves.css", "prototype/art.ts", "prototype/jornada/mapTable.ts", "docs/visual/run-campanha.md", "docs/visual/componentes/moveset.md"]
fora: ["src/**", "prototype/styles/tokens.css", "prototype/styles/shinobi/mapa-arvore.css"]
pronto: ["revelação centralizada no desktop com Continuar junto da equipe", "carta completa a 1920 × 950 e 1920 × 1080, com rolagem interna em janelas baixas", "selos, símbolos e legenda legíveis em 2K e 4K", "título e ação do Moveset em fonte HUD, ajuda em fonte de corpo", "capturas antes e depois no UI Lab e npm run check verde"]
agente: codex
superficie: ["run-campanha", "componentes/moveset"]
aprovado: 2026-12-06
---

# Legibilidade das telas da Campanha

## Pedido

Centralizar “Sua equipe”, facilitar a leitura dos símbolos e da legenda em 4K, enquadrar a carta em Full HD e padronizar a fonte do Moveset.

## Plano

1. Centralizar a revelação dentro da área de jogo e dimensionar o botão Continuar pela composição.
2. Usar a altura disponível na carta do desktop com um piso de legibilidade. Escalar selos, ícones e legenda com a unidade da interface, reforçando as formas de Elite e Tesouro.
3. Aplicar os papéis tipográficos da Base no Moveset.
4. Conferir `jornada.path.reveal*`, `jornada.map`, `jornada.map:mid`, `jornada.map:stage2`, `jornada.moveset:path` e variantes no UI Lab, incluindo celular, desktop, widescreen e menos movimento.

## Fora do escopo

Geração de mapas, mecânicas, saves, Árvore de Talentos e reestilização da Ficha. A estrutura, os seletores de interação e os `data-*` das telas seguem seus contratos.
