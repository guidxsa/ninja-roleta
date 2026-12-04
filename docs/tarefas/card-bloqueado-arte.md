---
objetivo: Um padrão único de altura para o painel e os cards da Início, do Arcade, da História e da Campanha; arte do card Bloqueado, composição do card do Aventureiro da Campanha (escolha e continuar) e carimbos maiores nos cards de caminho, do celular ao widescreen.
escopo: ["prototype/styles/**", "prototype/modeCard.ts", "public/img/cenas/**", "docs/visual/menus.md", "docs/tarefas/card-bloqueado-arte.md", "changelog.d/card-bloqueado-arte.md"]
fora: ["prototype/roleta/**", "prototype/jornada/**", "prototype/lab/**", "src/**", "tests/**", "scripts/**", "public/img/ninja/**", "public/img/viloes/**", "public/img/jornada/**", "public/img/shinobi/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (scripts/revisar-visual.ts) de gate.home, jornada.story.pick, roleta.lobby, roleta.lobby:full, jornada.path.menu, jornada.path.menu:locked, jornada.path.setup e jornada.path.setup:saved (as duas lâminas) em 360, 390, 768, 1024, 1280 e 1440 px e também em 1920 × 1080, com e sem movimento, sem rolagem horizontal nem erro no console", "no PC, as quatro telas com o painel na mesma altura e a fileira de cards na mesma altura (medidas iguais nas fotos de 1280, 1440 e 1920 px)", "o card do Aventureiro sem miolo vazio: leque, nome e ação (ou capítulo, progresso e Continuar) ocupam o card", "carimbo do caminho visivelmente maior, proporcional ao nome", "card Bloqueado com arte própria, legível e distinto dos cards abertos", "imagem nova em WebP, até 400 KB cada", "ids, data-* e classes do TS sem mudança"]
agente: codex
superficie: ["menus"]
aprovado: 2026-12-04
---

# Card Bloqueado e composição dos cards de caminho (arte)

## Pedido
Sobre a Campanha no staging, em 2000 px: "a composição do primeiro card está mal diagramada, revise e melhore. Os símbolos dos dois cards estão pequenos." Depois, com fotos das quatro telas: "Eles claramente tão seguindo padroes diferentes de altura entre os cards. Gostaria de algo padronizado". E: "Quando um modo está bloqueado substitua o card por um card Bloqueado (arte própria) que tem uma dica do motivo de estar bloqueado."

## Contexto
A estrutura do card Bloqueado entra antes, na tarefa [card-bloqueado](card-bloqueado.md) (Claude): `mode-card--locked`, fundo `data-cover-mode="locked"`, emblema de cadeado, título "Bloqueado" e o nome do caminho menor. Esta tarefa faz a arte.

## Briefing visual
0. **Padrão de altura** (`gate.home`, `roleta.lobby`, `jornada.story.pick`, `jornada.path.setup`): hoje, em 2000 × 1000, a Início e a História têm o painel alto (até ~75% da tela) e cards baixos (~310 px), enquanto o Arcade e a Campanha têm o painel em ~55% e cards de ~520 px. Definir uma regra só (mesma altura do painel e mesma altura da fileira de cards, em tokens ou variáveis comuns) e aplicar nas quatro telas, do 1024 ao 1920 px; no celular, a mesma lógica vertical. Registrar a regra em `docs/visual/menus.md`.
1. **Card do Aventureiro da Campanha** (`jornada.path.setup`, `jornada.path.setup:saved`): no PC largo, o leque de três retratos fica pequeno no meio, e o nome e a ação ficam nos cantos, com um miolo vazio. Na lâmina de continuar, o bloco de capítulo, progresso e Continuar flutua no meio-esquerdo. Recompor as duas lâminas para ocupar o card, com hierarquia clara, do celular a 1920 px.
2. **Carimbos** (`modeStamp` dentro de `.mode-cover-caption`, `menus-chumbo.css`): o kanji do caminho está pequeno perto do nome. Aumentar nos cards do Arcade e da Campanha.
3. **Card Bloqueado** (`roleta.lobby`, `jornada.path.menu:locked`): arte própria para o fundo (`.mode-cover-background[data-cover-mode="locked"]`) e para o emblema do cadeado, na identidade chumbo, dourado e vermelho, que diga "fechado" sem parecer erro.

Não mudam: `data-choice`, `data-cover`, `data-history`, `aria-disabled`, `.mode-card--locked`, `.mode-cover-hit`, `.mode-cover-history`, `.mode-card--split`, `.sticky-cta`, `.primary`.

## Fora do escopo
Texto, a regra de liberação e a estrutura do card (tarefa card-bloqueado).

## Achados
