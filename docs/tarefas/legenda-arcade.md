---
objetivo: O anel de estações do mapa do Arcade ganha uma legenda com o nome de cada ícone, a dica passa a abrir só na legenda, e toda dica do Arcade tem título e uma frase simples.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/battle.ts", "prototype/tips.ts", "prototype/styles/**", "src/data/strings/roleta.ts", "src/data/strings/ptBR.ts", "tests/roletaLegenda.test.ts", "docs/visual/run-arcade.md", "docs/tarefas/legenda-arcade.md", "changelog.d/legenda-arcade.md"]
fora: ["src/core/**", "src/data/balance*", "src/data/roleta/**", "prototype/jornada/**", "prototype/lab/**"]
pronto: ["npm run check verde", "legenda visível no mapa, no celular e no desktop", "estações e eventos do anel sem dica; a dica abre no item da legenda", "nenhuma dica do Arcade com corpo vazio ou só um rótulo", "passivas, despertares e passivas de vilão diretas e sem números"]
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

- Segunda rodada, pedido do usuário: "Excesso de informação em algumas descrições também pode ser considerado um problema" e "Gosto dos textos escritos principalmente de passivas escritas de forma direta e sem números explícitos. Lembrando de como funcionam os textos de passivas de pokemon". Textos longos achados: passivas das origens (repetem os níveis 4 e 7 que a linha do Despertar já mostra), despertares com números, passivas de vilão com números e limites por caminho, selo dos Portões e das pílulas, escudo da Muralha, genjutsu de prisão, linha do elemento em cada técnica do vilão, botão do ciclo novo e natureza silenciosa.

## Plano
1. Strings (`src/data/strings/roleta.ts`): legenda com nome e frase de cada ícone (Genin, Chunin, Jounin, Chefe, Evento, Vencida) e o título dela.
2. `prototype/roleta/common.ts`: `pilotLegend()`, uma lista de itens com ícone e nome, cada item com a dica; tirar `data-tip` das estações (o vilão, a recompensa e o evento vão para o texto do leitor de tela).
3. Mapa: a legenda logo abaixo do anel (no desktop, na última faixa da coluna do palco). CSS mínimo em `prototype/styles/`, só com tokens, no molde da trilha Evento → Luta.
4. Revisão das dicas listadas acima: textos novos nas strings e o ajuste de chamada no TS; a dica da categoria usa a mesma frase da legenda.
5. Segunda rodada: passivas das origens sem os níveis e sem números; despertares e passivas de vilão sem números; selos de Portões e pílulas, escudo, prisão, ciclo novo e natureza silenciosa encurtados; a técnica do vilão perde a linha do elemento (o chip do elemento já diz); a Bolsa ganha uma frase antes da lista e os pesos guardados dizem o que fazem.
6. Teste `tests/roletaLegenda.test.ts`: todo item da legenda tem nome e frase terminada em ponto; consumíveis, selo do clã, Concentrar e contrato começam em maiúscula e terminam em ponto.
7. `docs/visual/run-arcade.md` (legenda, dica só na legenda) e fragmento `changelog.d/legenda-arcade.md`.

8. Terceira rodada, pedido do usuário ("parecem ter alguns conceitos desatualizados com o código do jogo", exemplo do Insano): cada texto conferido com `src/core/roleta/battle.ts`, `src/data/roleta/balance.ts` e `docs/roleta/combate.md`. Corrigidos: Insano (sem prazo de rodadas; revive uma vez), Enganador (perde a vez seguinte), Jinchuuriki (sem armadura de areia), Bisturi (sem sangramento), despertares do Comum 7, Akimichi, Inuzuka 7, Prodígio, Hyuuga e Uzumaki 7; técnica do vilão sem "Aprisionado" (o genjutsu sem dano dá Medo), sem golpe carregado e sem sangramento da lâmina; sai o selo de golpe carregado da ficha do vilão. A versão cruel das passivas volta ao texto original (não aparece em nenhum caminho).

## Fora do escopo
- Dicas da História, da Campanha, do Portão e do Registro.
- Textos comuns com a História e a Campanha (`S.tips.stats`, dica de elemento): ficam como estão, ver Achados.
- Números de dano, precisão e custo das técnicas do jogador e dos vilões (são o que se decide na luta).
- Legenda no aviso de ciclo novo (o anel aparece lá de passagem, sem legenda).
- Acabamento visual fino da legenda (fica para o Codex, se o usuário quiser, depois do merge).
- Qualquer regra ou número.

## Decisões para o usuário
- Ao tirar a dica das estações, o nome do vilão de cada estação, o que ela deu e o evento deixam de aparecer no anel (o rosto do vilão vencido continua; o detalhe segue na janela da etapa do fim da run).
- Itens da legenda: os quatro símbolos de perigo, o símbolo do evento e a marca de vencida.

## Achados
- As dicas de HP ("o fim do exame restaura tudo"), Res. física ("mais ao Resistir") e elemento ("disputas, escudos e estados elementais") vêm de textos comuns com a História e a Campanha (`src/data/strings/ptBR.ts`, `tips.stats` e `tips.element`) e citam mecânicas que o Arcade não tem. A abertura da issue foi negada nesta sessão; fica para o usuário abrir ou autorizar.
- Rotação do Hyuuga: `docs/roleta/combate.md` diz uma vez por luta no nível 4 e duas no 7, mas `autoRotation` (`src/core/roleta/battle.ts:808`) usa o nível do despertar do Byakugan (4) para liberar as duas, então são duas já no nível 4. O texto segue o doc; o código fica para decisão do usuário (issue não aberta pelo mesmo motivo). O `check:escopo` avisa que o CSS da legenda é da área do Codex: é o CSS mínimo previsto no plano (acabamento fino pode ir ao Codex depois).
