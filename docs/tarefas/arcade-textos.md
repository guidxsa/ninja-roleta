---
objetivo: Textos dos eventos do Arcade mais enxutos - descrição sem instrução, resultados curtos e sem exclamação, letreiro do evento com o nome do evento e o baú sem instrução.
escopo: ["src/data/strings/ptBR.ts", "src/data/strings/roleta.ts", "prototype/roleta/screens/event.ts", "prototype/roleta/screens/rewards.ts", "prototype/roleta/run.ts", "prototype/lab/scenarios/roleta.ts", "docs/visual/run-arcade.md", "docs/tarefas/arcade-textos.md", "changelog.d/arcade-textos.md"]
fora: ["src/core/**", "src/data/roleta/**", "prototype/styles/**", "public/**", "scripts/**"]
pronto: ["npm run check verde", "UI Lab: roleta.event.* com o letreiro 'Evento pré-luta' na roda e o nome do evento no resultado; roleta.chest sem a instrução"]
agente: claude
superficie: ["run-arcade"]
aprovado: 2026-11-30
---

# Textos dos eventos do Arcade

## Pedido
O usuário jogou uma partida do Arcade e achou os eventos "com textos exagerados". Da avaliação das telas do Arcade fora do combate, ele aprovou a lista de antes e depois dos textos ("Aprovada").

## Contexto
- Guia visual: botões simples e nada de instrução na tela (`AGENTS.md`, Interface).
- Os textos ficam em `src/data/strings/ptBR.ts` (`events`, `effects`, `ui`) e `src/data/strings/roleta.ts` (`run.chestPick`).

## Plano
1. Descrições dos eventos: Akatsuki, Achou um item, Treino, Ramen e Guru contam a cena em uma frase, sem "gire a roleta".
2. Resultados sem exclamação e mais curtos: Akatsuki, treino, técnica nova, guru, invocação, moeda, pesos, jokenpô e subida de nível. Ficam as exclamações dos picos ("Subiu de nível!", Sharingan).
3. Letreiro do evento (`eventScreen`): "Evento pré-luta" enquanto a roda gira, o nome do evento quando sai. Sai o `ui.towards` ("Ninja da Grama à frente") e o parâmetro do vilão.
4. Baú do chefe: sai "Toque numa relíquia para escolher." (`run.chestPick`).
5. Docs: `docs/visual/run-arcade.md` (letreiro e regra de texto). Fragmento do changelog.

## Fora do escopo
- O visual do Arcade (fundos, ficha, legibilidade): outra tarefa, delegada ao Codex.
- A escolha de relíquia do chefe da Jornada, que tem a mesma instrução (`jornada.relicPick`).

## Decisões para o usuário
- **Subida de nível:** a lista aprovada tirava o "Nível 2!" do texto. Ficou "Nível 2:" no começo, sem exclamação, porque a mesma linha vai para o que a etapa deu na trilha, onde não há o letreiro do nível.

## Achados
- A escolha de relíquia do chefe da Jornada também diz "Toque numa relíquia para escolher." (`src/data/strings/jornada.ts`).
