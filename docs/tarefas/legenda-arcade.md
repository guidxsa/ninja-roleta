---
objetivo: O anel de estações do mapa do Arcade ganha uma legenda com o nome de cada ícone, a dica passa a abrir só na legenda, e toda dica do Arcade tem título e uma frase simples.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/battle.ts", "prototype/styles/**", "src/data/strings/roleta.ts", "src/data/strings/ptBR.ts", "tests/roletaLegenda.test.ts", "docs/visual/run-arcade.md", "docs/tarefas/legenda-arcade.md", "changelog.d/legenda-arcade.md"]
fora: ["src/core/**", "src/data/balance*", "src/data/roleta/**", "prototype/jornada/**", "prototype/lab/**"]
pronto: ["npm run check verde", "legenda visível no mapa, no celular e no desktop", "estações e eventos do anel sem dica; a dica abre no item da legenda", "nenhuma dica do Arcade com corpo vazio ou só um rótulo"]
agente: claude
superficie: ["run-arcade"]
aprovado: 2026-12-03
---

# Legenda do anel e revisão das dicas do Arcade

## Pedido
"Adicionar uma legenda na tela do cinturão. Nessa tela é pra ter uma legenda com o nome dos ícones. Ao selecionar o elemento na legenda o helper é ativado, apenas lá." e "uma revisão dos textos mostrados nos helpers. O ideal é que todos os helpers tenham um texto/descrição simples acompanhando."

Respostas do usuário: o "cinturão" é o anel de seis estações; a dica sai do anel e fica só na legenda; a revisão vale só para o Arcade.

## Contexto
- A primeira versão desta tarefa nasceu de um `staging` local 293 commits atrasado. A branch recebeu o `origin/staging` (merge) e o código foi refeito sobre o Arcade atual: o anel agora só existe no mapa e no aviso de ciclo novo (o evento pré-luta não tem mais anel), as estações usam os símbolos de perigo e já mostram o nome da categoria, e os eventos são pontos com o símbolo `preFight`.
- `docs/visual/run-arcade.md` ("O anel do mapa", "Detalhes") e `prototype/roleta/common.ts` (`pilotArena`, `categoryTip`, `clanSeal`).
- Levantamento das dicas do Arcade pelo UI Lab (todos os cenários `roleta.*` e `meta.sheet.roleta`) sobre o staging atual. Dicas fracas:
  - Selo do clã: o corpo é só a raridade ("Comum", "Clã", "Rara").
  - Consumíveis (luta e Ficha): descrição em minúscula e sem ponto ("devolve bastante chakra").
  - Concentrar com chakra cheio: "Recupera 0 de chakra."
  - Contrato de invocação na bolsa: "Invocação: Sapo. nível 1".
  - Categoria no mapa e no fim da run: o corpo é só "Relíquia da vitória.", "Baú do chefe." ou "Nada além da vitória.".
  - Estações do anel: título com o vilão e corpo só com a recompensa e o evento (saem, pelo pedido).

## Plano
1. Strings (`src/data/strings/roleta.ts`): legenda com nome e frase de cada ícone (Genin, Chunin, Jounin, Chefe, Evento, Vencida) e o título dela.
2. `prototype/roleta/common.ts`: `pilotLegend()`, uma lista de itens com ícone e nome, cada item com a dica; tirar `data-tip` das estações (o vilão, a recompensa e o evento vão para o texto do leitor de tela).
3. Mapa: a legenda logo abaixo do anel (no desktop, na última faixa da coluna do palco). CSS mínimo em `prototype/styles/`, só com tokens, no molde da trilha Evento → Luta.
4. Revisão das dicas listadas acima: textos novos nas strings e o ajuste de chamada no TS; a dica da categoria usa a mesma frase da legenda.
5. Teste `tests/roletaLegenda.test.ts`: todo item da legenda tem nome e frase terminada em ponto; consumíveis, selo do clã, Concentrar e contrato começam em maiúscula e terminam em ponto.
6. `docs/visual/run-arcade.md` (legenda, dica só na legenda) e fragmento `changelog.d/legenda-arcade.md`.

## Fora do escopo
- Dicas da História, da Campanha, do Portão e do Registro.
- Textos que já têm título e frase (técnicas, passivas, atributos, relíquias, elementos, ciclo, caminhos, bolsa).
- Legenda no aviso de ciclo novo (o anel aparece lá de passagem, sem legenda).
- Acabamento visual fino da legenda (fica para o Codex, se o usuário quiser, depois do merge).
- Qualquer regra ou número.

## Decisões para o usuário
- Ao tirar a dica das estações, o nome do vilão de cada estação, o que ela deu e o evento deixam de aparecer no anel (o rosto do vilão vencido continua; o detalhe segue na janela da etapa do fim da run).
- Itens da legenda: os quatro símbolos de perigo, o símbolo do evento e a marca de vencida.

## Achados
Nenhum fora do escopo. O `check:escopo` avisa que o CSS da legenda é da área do Codex: é o CSS mínimo previsto no plano (acabamento fino pode ir ao Codex depois).
