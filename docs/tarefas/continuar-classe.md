---
objetivo: A lâmina "Partida salva" do card da Campanha mostra a classe do jogador naquela run (e o elemento, quando houver), além do capítulo e do progresso.
escopo: ["prototype/jornada/index.ts", "prototype/styles/shinobi/jornada-modos.css", "src/data/strings/jornada.ts", "prototype/lab/**", "tests/**", "docs/visual/menus.md", "docs/tarefas/continuar-classe.md", "changelog.d/continuar-classe.md"]
fora: ["src/core/**", "src/data/balance*", "src/state/**", "public/**", "prototype/modeCard.ts", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "jornada.path.setup:saved mostra a classe e o elemento da run na lâmina de continuar, no celular e no PC", "cenário do UI Lab com uma run Uchiha (ou Hyuuga) salva para conferir a classe sem elemento escolhido", "teste da linha de classe (Comum com elemento, Uchiha, Hyuuga e Prodígio)", "ids, data-* e classes do TS sem mudança"]
agente: claude
superficie: ["menus"]
aprovado: 2026-12-04
---

# Classe no card de continuar

## Pedido
"Na tela de continuação de run mostre também a classe do jogador daquela run."

## Contexto
A lâmina "Partida salva" (`addCampaignProgress` em `prototype/jornada/index.ts`) mostra a dificuldade, o capítulo, o estágio, o ciclo e o progresso. A run guarda a classe em `run.classId` (`common`, `uchiha`, `hyuuga`), o elemento do protagonista em `run.elements[run.hero]` e, no Uchiha, o `secondElement`. Os nomes das classes já estão em `genericStart.classes`.

## Plano
1. Uma linha de classe na lâmina, acima do capítulo: ícone do elemento + "Uchiha · Fogo" (Comum: "Comum · Água"; Prodígio: "Comum · Prodígio"; Hyuuga: só "Hyuuga"). Textos em `src/data/strings/jornada.ts`.
2. Uma função pura pequena que monta o rótulo, com teste.
3. CSS mínimo para a linha caber na composição atual da lâmina; o acabamento, se precisar, fica para o Codex.
4. Cenário do UI Lab com uma run de outra classe salva; `docs/visual/menus.md` e o fragmento do changelog.

## Fora do escopo
- O fundo do card (tarefa fundos-cards-estudo) e a composição da lâmina.
- O card da História e o Arcade (a run do Arcade não é salva).

## Decisões para o usuário
- O elemento aparece junto da classe, porque na Campanha ele define a build tanto quanto a classe.

## Achados
