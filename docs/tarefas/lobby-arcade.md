---
objetivo: Dar ao lobby do Arcade a mesma composição da História e da Campanha, com a dificuldade na coluna e dois cards embaixo do painel.
escopo: ["prototype/roleta/screens/lobby.ts", "src/data/strings/roleta.ts", "docs/visual.md", "docs/roleta/run.md", "changelog.d/lobby-arcade.md", "docs/tarefas/lobby-arcade.md"]
fora: ["src/core/**", "src/state/**", "prototype/styles/**", "public/img/**"]
pronto: ["npm run check verde", "UI Lab roleta.lobby, :mid e :full em 390 e 1440 px: dois cards embaixo do painel, dificuldade na coluna, Girar segue para a origem, o card do ciclo abre o Livro Bingo do Arcade"]
agente: claude
aprovado: 2026-11-28
---

# Lobby do Arcade na composição dos modos

## Pedido
"A tela de arcade ficou com um painel muito agradável na minha opinião, mas os cards aqui são organizados de forma diferente e não parecem ficar bem distribuídos como os outros modos. Estou pensando até se o modo/lugar onde pergunta a dificuldade do jogo é o mais intuitivo. E acredito que quanto menos fundo sem nada (conteúdo vazio) melhor."

Na conversa de 28/11/2026, o Claude propôs:
- a dificuldade na coluna, no lugar da "Dificuldade da Jornada";
- dois cards embaixo do painel: Girar a origem e o ciclo de seis lutas;
- as últimas runs e as conquistas no Registro em janela.

O usuário pediu a implementação da "tela de roleta" com autonomia: "parta para a implementação dos ícones e tela de roleta".

## Contexto
- Lobby atual (`prototype/roleta/screens/lobby.ts`): o pergaminho estreito da dificuldade e o Girar ficam embaixo do painel, com fundo vazio dos lados. A coluna tem Desempenho, Últimas runs e Conquistas, que um jogador novo vê como três avisos de "aparece aqui depois".
- Na História e na Campanha (`prototype/jornada/index.ts`, `pathSetupScreen`), a dificuldade fica na coluna e há dois `modeCard` embaixo do painel.
- O Registro abre em janela desde o PR #119 (`openRegistry`).

## Plano
1. Card **Girar a origem** (`data-choice="spin"`): o leque com os retratos das origens que a roleta sorteia (peso > 0) e o CTA Girar.
2. Card **Seis lutas por ciclo** (`data-choice="cycle"`): um adversário de cada luta do ciclo, do genin ao chefe, com o desempenho (runs, vitórias, melhor ciclo, origens vencidas) quando houver. Abre o Livro Bingo do Arcade no Registro e volta ao lobby.
3. A coluna fica com o pergaminho da dificuldade (o mesmo markup, `data-diff`, `#diff-desc`, `data-diff-stats`) e o Voltar. As últimas runs e as conquistas saem do lobby.
4. Docs (`docs/visual.md`, "Lobby do Arcade"; `docs/roleta/run.md`) e fragmento.

## Fora do escopo
- O acabamento visual: tarefa do Codex `lobby-arcade-visual`, depois deste PR. Ela cobre:
  - a dificuldade em quatro botões, que fica apertada na coluna;
  - as regras mortas de `.rlobby-start`, `.rlobby-stats`, `.rlobby-runs` e `.rlobby-ach` em `roleta-lobby.css`.
- `src/state/arcadeLobby.ts`: `lastRuns` e `recentArcadeAchievements` continuam com os testes, sem uso no lobby.

## Decisões para o usuário
- No celular, a dificuldade fica depois dos cards, como na História e na Campanha. No Arcade, o Girar começa direto, sem janela no meio. Se a dificuldade deve subir para antes dos cards no celular, é uma escolha do usuário.

## Achados
- Nenhum.
