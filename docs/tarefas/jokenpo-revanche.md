---
objetivo: No jokenpô do Arcade, o empate não encerra mais o evento - joga-se de novo até alguém ganhar, como no minijogo da Campanha.
escopo: ["src/core/progression.ts", "src/sim/roletaRunner.ts", "src/data/strings/ptBR.ts", "prototype/roleta/screens/event.ts", "tests/progression.test.ts", "docs/roleta/campanha.md", "docs/base/progressao.md", "docs/tarefas/jokenpo-revanche.md", "CHANGELOG.md", "package.json", "package-lock.json"]
fora: ["src/data/balance*", "src/data/roleta/**", "src/core/jornada/**", "prototype/jornada/**", "prototype/styles/**"]
pronto: ["npm run check verde", "teste do empate que repete até decidir", "sim:origens antes e depois (Aventureiro e Ninja Experiente) na tabela do resumo, sem compensar nada", "evento jokenpô no UI Lab e no protótipo: empate mostra o aviso e libera as mãos de novo"]
agente: claude
superficie: ["run-arcade"]
aprovado: 2026-12-05
---

# Jokenpô do Arcade: empate joga de novo

## Pedido
"Gostaria de fazer o mesmo comportamento do jokenpô da Campanha no modo Arcade (empatou, joga de novo)."

## Contexto
- Arcade: `playJokenpo` (`src/core/progression.ts:224`) faz uma rodada; empate dá `draw` sem efeito ("Empate. Nada acontece."). Regra em `docs/roleta/campanha.md#jokenpô`.
- Campanha e História: o minijogo `rps` (`prototype/jornada/minigames.ts:116`) repete no empate (`docs/jornada/run.md#minijogos`).
- Vitória dá +2 estágios (`jokenpoWinStages`); derrota dá a desvantagem de ação na próxima luta. Com o empate repetindo, o resultado passa de 1/3 vitória, 1/3 empate e 1/3 derrota para 1/2 e 1/2. Mexe pouco na vitória do bot (evento de peso 20), mas é balanceamento: a tabela de antes e depois vai no resumo e nada se compensa.

## Plano (skill nova-mecanica)
1. Core: `playJokenpo` continua uma rodada pura (a tela precisa mostrar cada mão); o comentário e o doc passam a dizer que o empate joga de novo.
2. Teste: a sequência empate → vitória e empate → derrota termina com um único resultado decisivo.
3. Simulação: o bot do Arcade (`roletaRunner`) repete até decidir; `sim:origens` antes e depois.
4. Protótipo (`jokenpoFlow`): no empate, mostra "Empate! Escolha de novo." e libera as três mãos; só o resultado final conta no histórico da run (`addJokenpo`), e as conquistas de 3 vitórias e 3 derrotas seguem contando partidas decididas.
5. Docs: tabela do Jokenpô em `docs/roleta/campanha.md`.
6. Hotfix v0.98.1 (decisão do usuário, 05/12/2026): sai junto com `bingo-ficha-tinta`; esta branch leva a versão e a linha do `CHANGELOG.md` das duas.

## Fora do escopo
- Números do jokenpô (estágios, desvantagem), o peso do evento e o minijogo da Campanha. Visual do palco além do aviso de empate.

## Decisões para o usuário
- Empates intermediários não entram no contador `draw` do histórico da run: só o resultado final conta (aprovado pelo usuário, 05/12/2026).

## Achados
