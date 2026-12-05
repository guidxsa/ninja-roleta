---
objetivo: Os quatro cards de caminho (Arcade e Campanha, Aventureiro e Ninja Experiente) deixam de mostrar o leque de retratos (origens, inimigos do ciclo, classes e silhuetas); o card Ninja Experiente da Campanha perde o selo "+1 relíquia", e a janela "Classe aleatória" ganha o emblema do ninja sorteado (silhuetas com a interrogação).
escopo: ["prototype/modeCard.ts", "prototype/roleta/screens/lobby.ts", "prototype/jornada/index.ts", "prototype/styles/shinobi/jornada-modos.css", "prototype/styles/roleta-lobby.css", "src/data/strings/jornada.ts", "prototype/lab/**", "tests/**", "docs/visual/menus.md", "docs/ui-lab/**", "docs/tarefas/cards-sem-leque.md", "changelog.d/cards-sem-leque.md"]
fora: ["src/core/**", "src/data/balance*", "public/**", "prototype/styles/shinobi/menus-chumbo.css", "prototype/styles/shinobi/cards-etiqueta.css", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "roleta.lobby:full e jornada.path.setup:full sem leque nos quatro cards, com a placa, o carimbo, a ação e o desempenho (Arcade) no lugar", "card Ninja Experiente da Campanha sem o selo de relíquia; a janela Classe aleatória continua dizendo a recompensa", "jornada.path.random mostra o emblema do sorteio na janela", "teste do modeCard sem retratos", "ids, data-* e classes do TS sem mudança, fora o leque que sai"]
agente: claude
superficie: ["menus"]
aprovado: 2026-12-04
---

# Cards de caminho sem leque (estrutura)

## Pedido
Arcade: "remoção dos visuais de classe e inimigo nos cards". Campanha: "remoção dos visuais de classe"; "No card Ninja Experiente adicionar o ícone de suspense/ninja aleatório na ficha de descrição que abre ao clicar no card e remova esse +1 relíquia no card, isso já deve ser descrito no pop-up descritivo."

## Contexto
O `modeCard` de capa recebe `cover.portraits`: `originFan()` e `cycleFan()` no Arcade (`roleta/screens/lobby.ts`), `classFan()` e `mysteryFan()` na Campanha (`jornada/index.ts`). O Ninja Experiente da Campanha leva `note: G.randomBonusBadge` ("+1 relíquia"). A janela `randomClassDialog` já diz "Recompensa: +1 relíquia comum".

## Plano
1. `modeCard`: `cover.portraits` opcional; sem ele, o card não desenha `.mode-cover-portraits`.
2. Arcade e Campanha passam sem retratos; saem `originFan`, `cycleFan` e `classFan`, e o CSS que só servia a eles.
3. Campanha: sai o `note` do card Ninja Experiente e a string `randomBonusBadge`.
4. `randomClassDialog`: o emblema do sorteio (`mysteryFan`, silhuetas com "?") no alto da janela, decorativo (`aria-hidden`), com CSS mínimo; o acabamento é da tarefa fundos-cards (Codex).
5. Teste do `modeCard`, cenários do UI Lab conferidos, `docs/visual/menus.md` e o fragmento do changelog.

## Fora do escopo
- Os fundos novos, a posição da placa e a composição dos cards sem leque: tarefa `fundos-cards`, do Codex, depois do merge desta.
- A recompensa do sorteio (regra).

## Achados
