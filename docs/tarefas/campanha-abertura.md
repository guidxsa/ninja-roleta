---
objetivo: As pinturas dos estágios da Campanha aparecem no card Continuar aventura, numa abertura de estágio em tela cheia e no cabeçalho do mapa.
escopo: ["prototype/jornada/index.ts", "prototype/styles/jornada-run.css", "prototype/lab/scenarios/jornadaRun.ts", "src/data/strings/jornada.ts", "tests/menusRetomada.test.ts", "docs/visual/menus.md", "docs/visual/run-campanha.md", "docs/registro.md", "docs/ui-lab/SCREEN_INVENTORY.md", "docs/tarefas/campanha-abertura.md", "changelog.d/campanha-abertura.md"]
fora: ["src/core/**", "src/state/**", "public/img/**", "prototype/jornada/campaignPlate.ts", "prototype/roleta/**"]
pronto: ["npm run check verde", "card com partida salva: a pintura do estágio atual e os losangos do estágio; sem partida salva, sem mudança", "abertura em tela cheia com a pintura, o nome do estágio e o botão Partir, no começo de cada estágio da Campanha", "cabeçalho do mapa com a faixa da pintura atrás do nome, com o texto legível", "História e Arcade sem mudança", "conferido no UI Lab a 360, 390, 1280 e 1440 px"]
agente: claude
superficie: ["menus", "run-campanha"]
aprovado: 2026-12-10
---

# Pinturas dos estágios no card, na abertura e no mapa

## Pedido
Jogando, o usuário não gostou das pinturas atrás das placas e pediu a arte do estágio no card de continuar. No estudo, escolheu a direção D (paradas como no Arcade), o card 1 (arte cheia) e os extras, com um fundo discreto em cada tela, e aprovou o contrato ("Aprovado"). São dois PRs: este e o `campanha-sumi` (as paradas).

## Plano
1. Card: `campaignCarouselMarkup` usa a arte do estágio salvo e ganha os losangos.
2. Abertura: `stageOpening`, chamada no laço da run quando o estágio ainda não tem parada feita.
3. Mapa: a faixa da pintura no `stageTitle` da Campanha.
4. Cenários, testes, contratos visuais e fragmento.

## Fora do escopo
- As paradas, a vitória e o fim da run (PR `campanha-sumi`).

## Achados
