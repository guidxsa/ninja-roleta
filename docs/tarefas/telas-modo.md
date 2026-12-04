---
objetivo: Telas de modo (Arcade e Campanha) com a ação certa nos cards, o desempenho do caminho como atalho para o histórico dele e sem o ícone de informação solto; cenário do UI Lab para a origem já sorteada.
escopo: ["prototype/roleta/screens/lobby.ts", "prototype/modeCard.ts", "prototype/registry.ts", "prototype/jornada/index.ts", "src/data/strings/**", "prototype/lab/scenarios/roleta.ts", "prototype/lab/fixtures/roleta.ts", "prototype/styles/shinobi/jornada-modos.css", "tests/**", "docs/visual/menus.md", "docs/roleta/run.md", "docs/ui-lab/**", "changelog.d/telas-modo.md", "docs/tarefas/telas-modo.md"]
fora: ["src/core/**", "src/data/balance*", "public/img/**"]
pronto: ["npm run check verde", "cenário roleta.origin:rolled no UI Lab", "atalho do histórico abre o Registro no Arcade, no caminho do card"]
agente: claude
superficie: ["menus"]
aprovado: 2026-12-03
---

# Telas de modo: ação, histórico e informação

## Pedido
Fotos do staging no PC (Arcade, História, Campanha) e do celular (resumo da origem). Nas palavras do usuário: o "histórico das runs" "seria mais interessante se fosse um botão que de fato levasse ao histórico dessa run, nos dois cards", "o botão deve chamar jogar ou invés de girar", e a Campanha "tem um ícone informativo no painel principal sem motivo algum". O resto do pedido (arte, distribuição, definição, fonte) é visual e vai na segunda parte, delegada ao Codex.

## Plano
1. **Arcade, cards dos caminhos**: a ação passa de "Girar" para "Jogar" (string nova; o `spin` da roleta não muda).
2. **Desempenho do caminho como botão**: hoje "18 runs · 2 vitórias · ciclo 1" é um texto dentro do card, que já é um `<button>` (botão dentro de botão não vale). O card passa a ter o botão principal e, ao lado dele, um botão próprio de histórico (`data-history="adventurer|expert"`). O clique abre o Registro na página Histórico, modo Arcade, com a lista filtrada pelo caminho do card. O `historyTab` ganha esse filtro por caminho, e o Registro mostra um controle para limpar o filtro. Card bloqueado: sem botão de histórico. Os ids `spin` e `cycle` não mudam.
3. **Campanha**: sai o ⓘ do subtítulo do painel. A frase "Três estágios, um chefe sorteado em cada" fica. Os nomes dos estágios continuam para o leitor de tela.
4. **UI Lab**: cenário `roleta.origin:rolled`, com a origem já sorteada (medalhão, nome, chips, Re-rolar e Começar a run), para conferir o espaçamento no celular antes e depois.
5. CSS mínimo para o botão novo funcionar; o acabamento é da segunda parte.
6. Docs: `docs/visual/menus.md` (cards de caminho e atalho do histórico), `docs/roleta/run.md` ("Caminhos e histórico") e o inventário do UI Lab. Fragmento `changelog.d/telas-modo.md`.

## Fora do escopo
- Arte nova, distribuição dos cards, definição dos painéis e fonte da etiqueta "Aventureiro" no card de continuar: ficam na parte 2, `feature/telas-modo-arte`, delegada ao Codex depois deste merge.
- A tela da História: só arte, então também fica na parte 2.
- O peso das imagens: tarefa separada.

## Decisões para o usuário
- O histórico filtrado por caminho mostra só as runs do Arcade daquele caminho. As da História e da Campanha não entram.

## Achados
