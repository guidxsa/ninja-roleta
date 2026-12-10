---
objetivo: No PC, a recompensa da Campanha dá destaque ao baú (bem maior) e leva o registro da luta para a coluna da equipe; a vitória sobre o chefe e a escolha da relíquia viram uma tela só.
escopo: ["prototype/jornada/index.ts", "prototype/jornada/mapTable.ts", "prototype/styles/jornada-run.css", "prototype/lab/scenarios/jornadaRun.ts", "src/data/strings/jornada.ts", "tests/campanhaRecompensa.test.ts", "docs/visual/run-campanha.md", "docs/registro.md", "docs/ui-lab/SCREEN_INVENTORY.md", "docs/tarefas/campanha-recompensa.md", "changelog.d/campanha-recompensa.md"]
fora: ["src/core/**", "src/state/**", "public/img/**", "prototype/jornada/relicChest.ts", "prototype/roleta/**"]
pronto: ["npm run check verde", "PC: o baú ocupa o lado direito (perto de 400 px a 1440 × 900), com a relíquia e o botão no pé", "PC: o registro da luta (ryō, XP, pontos, nível, rodadas) abaixo da equipe, e o que cada ninja recuperou no cartão dele", "chefe: vitória e as três relíquias na mesma tela; fechar o jogo antes de escolher não perde a vitória nem a escolha", "celular: a mesma tela de antes, com a relíquia do chefe abaixo dos ganhos", "conferido no UI Lab a 360, 1280 e 1440 px"]
agente: claude
superficie: ["run-campanha"]
aprovado: 2026-12-10
---

# Recompensa da Campanha: o baú como protagonista

## Pedido
"Pelo menos na versão do PC a tela de recompensa deveria ser reorganizada mostrando um destaque maior para o baú, um tamanho maior e o registro de recompensa em algum outro lugar." No [estudo](https://claude.ai/artifact/XqGR4XJWN7fyBmKm6s4Ker), o usuário escolheu: "A, juntando o chefe".

## Plano
1. `campaignVictory` recebe o resumo da luta, junta a escolha do chefe e devolve a run.
2. A coluna da equipe ganha o registro e a recuperação de cada um.
3. CSS do baú grande, só no PC.
4. Cenários, teste, contrato visual e fragmento.

## Fora do escopo
- O celular e a História.

## Achados
