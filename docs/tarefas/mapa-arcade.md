---
objetivo: O mapa do Arcade volta ao layout do PC de antes do PR #182, com a legenda logo abaixo do anel e sem "Vencida", estações sem nome, dica nas etapas que já passaram e o centro do anel fazendo o mesmo que o botão principal.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/event.ts", "prototype/roleta/session.ts", "prototype/roleta/screens/end.ts", "prototype/lab/fixtures/roleta.ts", "prototype/lab/scenarios/roleta.ts", "prototype/styles/shinobi/arcade-piloto.css", "src/data/strings/roleta.ts", "tests/roletaLegenda.test.ts", "docs/visual/run-arcade.md", "docs/tarefas/mapa-arcade.md", "changelog.d/mapa-arcade.md"]
fora: ["src/core/**", "src/data/balance*", "src/data/roleta/**", "prototype/jornada/**", "scripts/**"]
pronto: ["npm run check verde", "no PC, a Ficha, o anel e a trilha nas mesmas posições de antes do PR #182 (fotos de roleta.map e roleta.map:fight em 1024, 1280, 1440 e 1920 px)", "legenda numa fileira logo abaixo do anel, no PC e no celular, sem encostar no anel nem na trilha (1024 × 720 incluso)", "legenda sem o item Vencida", "estações do anel sem o nome da categoria", "estação e evento já passados abrem a dica com o vilão, o que a etapa deu e o evento com o resultado", "sem a categoria e a recompensa embaixo do anel", "a dica de cada categoria da legenda mostra os vilões encontrados e os que faltam", "clicar no centro do anel faz o mesmo que o botão principal (Girar o evento, Revelar oponente ou Lutar)", "sem rolagem horizontal nem erro no console em 360, 390, 768, 1024, 1280 e 1440 px"]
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

Terceira rodada (03/12/2026): "Os eventos pré luta é para mostrar o resultado também, não sei se está mostrando"; "retirar essa parte aqui" (a categoria e a recompensa embaixo do anel, com print); "adicionar na legenda da ajuda dos vilões os vilões encontrados/possíveis de encontrar". O registro da etapa guardava só o nome do evento: passa a guardar o resultado (`eventResult`), por isso entram `screens/event.ts` e `session.ts` no escopo. A dica da categoria com os vilões do Livro Bingo (`categoryTip`) estava nesse bloco e passa para a legenda.

Quarta rodada (03/12/2026): "nos testes do lab ui que eu vi não parece ter mostrado o resultado do evento. E também mostrava (nada além da vitória) na descrição do histórico do vilão [...] sempre vai ter uma recompensa na abertura do baú". No jogo, o espólio sempre grava a relíquia ou o XP (conferido numa run do protótipo, `?seed=3`): o lab montava as etapas vencidas com o registro vazio. A fixture do Arcade passa a gravar o evento, o resultado e a relíquia como o jogo grava, e o `roleta.map:fight` marca o evento do passo atual. Na mesma conferência, a dica da estação repetia o resultado do evento (ele entra nos itens da etapa): passa a aparecer só na linha do evento.

Quinta rodada (03/12/2026): "no UI Lab parece que o vilão também mostra o que foi recebido no evento anterior, não é pra ser assim. É para mostrar apenas a recompensa pós batalha". O registro da etapa misturava o que o evento deu com a recompensa da luta. Agora o que o evento deu (o efeito e os níveis do XP dele) fica só em `eventResult`, e os itens guardam só o pós-luta; o relatório do fim da run (`screens/end.ts`) mostra o resultado na linha do evento.

## Contexto
- Causa da quebra: o #182 pôs a legenda em `grid-area: key`, mas a grade do mapa que vale no PC (a do fim de `arcade-piloto.css`, da tarefa arcade-medalhao) não tem essa área. A grade cria linhas implícitas, a Ficha encolhe e o anel e a trilha saem do centro. Comparado no UI Lab: `183ca6d` (antes) × `9284522` (depois).
- `docs/visual/run-arcade.md` ("O anel do mapa", "Legenda do anel", "Detalhes"); `prototype/roleta/common.ts` (`pilotArena`, `pilotLegend`); `prototype/roleta/screens/map.ts`.
- A roda já gira com o toque no centro (`spin-face` em `common.ts`); o centro do anel passa a seguir o mesmo padrão.
- Revê uma decisão da tarefa legenda-arcade ("estações sem dica"): agora só as etapas que já passaram têm dica, com o detalhe delas; a explicação do símbolo continua na legenda.

## Plano
1. CSS: a legenda ganha uma faixa própria na grade do mapa no PC, logo abaixo do anel, e o anel desconta a altura dela. Sem o nome sob as estações.
2. `pilotLegend()`: sem o item Vencida (sai `legendDone` e `legendTips.done` das strings e do teste).
3. `pilotArena()`: estação vencida e evento que já aconteceu ganham a dica (título com a etapa e o vilão; corpo com o que a etapa deu e o evento). As que ainda não passaram seguem sem dica.
4. `map.ts`: sem a categoria e a recompensa embaixo do anel; o centro do anel aciona o botão da faixa (Girar o evento, Revelar oponente ou Lutar), com o cursor de clique; o teclado segue no botão.
5. Terceira rodada: o evento grava o resultado no registro da etapa (`eventResult`), e a dica do evento e da estação o mostram; a dica de cada categoria da legenda usa `categoryTip` (frase, Livro Bingo e a grade dos vilões).
6. Quarta rodada: a dica da estação não repete o resultado do evento; a fixture do lab (`labLog`) grava o registro das etapas como o jogo, e `roleta.map:fight` ganha `eventDone`.
7. Quinta rodada: `screens/event.ts` tira dos itens o que entrou durante o evento e o guarda em `eventResult`; a dica da estação mostra só a recompensa da luta; a janela da etapa no relatório mostra o resultado junto do evento.
8. Fotos do UI Lab (skill revisar-visual) de `roleta.map`, `roleta.map:fight`, `roleta.map:boss` e `roleta.map:cycle2`, mais 1920 px, comparadas com o antes.
9. `docs/visual/run-arcade.md` e o fragmento `changelog.d/mapa-arcade.md`.

## Fora do escopo
- O resto do Arcade (roletas, luta, espólio, fim da run), a História e a Campanha.
- Textos das dicas fora as da legenda e das estações.
- Qualquer regra ou número.

## Decisões para o usuário
- O CSS (o lugar da legenda e o conserto da grade) é da área do Codex. É o mínimo para destravar a tela; o acabamento fino pode ir ao Codex depois.

## Achados
