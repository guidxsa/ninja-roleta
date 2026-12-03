---
objetivo: O mapa do Arcade volta ao layout do PC de antes do PR #182, com a legenda logo abaixo do anel e sem "Vencida", estações sem nome, dica nas etapas que já passaram e o centro do anel fazendo o mesmo que o botão principal.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/map.ts", "prototype/styles/shinobi/arcade-piloto.css", "src/data/strings/roleta.ts", "tests/roletaLegenda.test.ts", "docs/visual/run-arcade.md", "docs/tarefas/mapa-arcade.md", "changelog.d/mapa-arcade.md"]
fora: ["src/core/**", "src/data/balance*", "src/data/roleta/**", "prototype/jornada/**", "prototype/lab/**", "scripts/**"]
pronto: ["npm run check verde", "no PC, a Ficha, o anel e a trilha nas mesmas posições de antes do PR #182 (fotos de roleta.map e roleta.map:fight em 1024, 1280, 1440 e 1920 px)", "legenda numa fileira logo abaixo do anel, no PC e no celular, sem encostar no anel nem na trilha (1024 × 720 incluso)", "legenda sem o item Vencida", "estações do anel sem o nome da categoria", "estação e evento já passados abrem a dica com o vilão, o que a etapa deu e o evento", "clicar no centro do anel faz o mesmo que o botão principal (Girar o evento, Revelar oponente ou Lutar)", "sem rolagem horizontal nem erro no console em 360, 390, 768, 1024, 1280 e 1440 px"]
agente: claude
superficie: ["run-arcade"]
aprovado: 2026-12-03
---

# Mapa do Arcade: layout do PC, legenda e centro do anel

## Pedido
O usuário viu o staging (03/12/2026, depois do PR #182, `feature/legenda-arcade`): "esse último pr parece ter quebrado algumas telas", "mal formatada para PC (basta ver como era o padrão antigo)". E mais:
- "Não há a necessidade dos elementos em volta do cinturão estarem nomeados, já existe uma legenda. E essa legenda está pessimamente localizada."
- "Na legenda não precisa ter um campo 'vencida'. Ao passar por um elemento do cinturão, deve ser possível passar o mouse em cima dele e ver os detalhes do evento/luta que passou."
- "o clique no meio do círculo faz a mesma coisa que o botão de prosseguir. seja no fundo de evento ou o de luta, o centro do cinturão deve seguir esse padrão."

Resposta do usuário: primeiro a legenda à direita do anel no PC; depois de ver o resultado, "talvez a legenda em baixo fique melhor": a legenda vai para uma faixa logo abaixo do anel, e o anel do mapa no PC desconta a altura dela.

## Contexto
- Causa da quebra: o #182 pôs a legenda em `grid-area: key`, mas a grade do mapa que vale no PC (a do fim de `arcade-piloto.css`, da tarefa arcade-medalhao) não tem essa área. A grade cria linhas implícitas, a Ficha encolhe e o anel e a trilha saem do centro. Comparado no UI Lab: `183ca6d` (antes) × `9284522` (depois).
- `docs/visual/run-arcade.md` ("O anel do mapa", "Legenda do anel", "Detalhes"); `prototype/roleta/common.ts` (`pilotArena`, `pilotLegend`); `prototype/roleta/screens/map.ts`.
- A roda já gira com o toque no centro (`spin-face` em `common.ts`); o centro do anel passa a seguir o mesmo padrão.
- Revê uma decisão da tarefa legenda-arcade ("estações sem dica"): agora só as etapas que já passaram têm dica, com o detalhe delas; a explicação do símbolo continua na legenda.

## Plano
1. CSS: a legenda ganha uma faixa própria na grade do mapa no PC, logo abaixo do anel, e o anel desconta a altura dela. Sem o nome sob as estações.
2. `pilotLegend()`: sem o item Vencida (sai `legendDone` e `legendTips.done` das strings e do teste).
3. `pilotArena()`: estação vencida e evento que já aconteceu ganham a dica (título com a etapa e o vilão; corpo com o que a etapa deu e o evento). As que ainda não passaram seguem sem dica.
4. `map.ts`: o centro do anel aciona o botão da faixa (Girar o evento, Revelar oponente ou Lutar), com o cursor de clique; o teclado segue no botão.
5. Fotos do UI Lab (skill revisar-visual) de `roleta.map`, `roleta.map:fight`, `roleta.map:boss` e `roleta.map:cycle2`, mais 1920 px, comparadas com o antes.
6. `docs/visual/run-arcade.md` e o fragmento `changelog.d/mapa-arcade.md`.

## Fora do escopo
- O resto do Arcade (roletas, luta, espólio, fim da run), a História e a Campanha.
- Textos das dicas fora as da legenda e das estações.
- Qualquer regra ou número.

## Decisões para o usuário
- O CSS (o lugar da legenda e o conserto da grade) é da área do Codex. É o mínimo para destravar a tela; o acabamento fino pode ir ao Codex depois.

## Achados
