---
objetivo: Arcade no PC com a roda no centro e a legenda à direita, o medalhão do resultado ao fim de toda roda, a Ficha igual durante a origem e a etapa em três tempos (medalhão da categoria → roleta do evento → medalhão com o vilão).
escopo: ["prototype/roleta/**", "prototype/wheel.ts", "prototype/shell.ts", "prototype/art.ts", "prototype/lineageEmblems.ts", "prototype/styles/**", "src/data/strings/roleta.ts", "src/core/roleta/run.ts", "tests/roleta.test.ts", "public/img/evento/**", "public/reserva/evento-opcoes/**", "prototype/lab/scenarios/roleta.ts", "tests/uilab.test.ts", "docs/roleta/run.md", "docs/visual/run-arcade.md", "docs/visual/componentes/roleta.md", "docs/tarefas/arcade-medalhao.md", "changelog.d/arcade-medalhao.md"]
fora: ["src/data/balance*", "src/data/roleta/**", "prototype/roleta/screens/battle.ts", "prototype/roleta/screens/end.ts", "prototype/jornada/**", "scripts/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "regras, sorteios e recompensas iguais (mesma seed, mesmo resultado)", "no PC, a roda da origem e a do evento ficam no centro da área do jogo, com a legenda numa coluna à direita", "os ícones das fatias têm uma cor só", "toda roda termina no medalhão do resultado com Continuar, inclusive a última da origem", "a Ficha da origem tem o mesmo alto da Ficha da run, e a página Bolsa não se espreme", "no mapa, antes do evento: medalhão grande da categoria, sem ficha do vilão nem coluna à direita, com o evento pendente marcado", "depois do evento: o medalhão volta com o retrato do vilão e os dados dele embaixo, e o botão Lutar", "fotos do UI Lab (roleta.origin, roleta.map, roleta.map:fight, roleta.event.*) em 390, 1024, 1280 e 1440 px sem rolagem horizontal nem erro no console"]
agente: claude
superficie: ["run-arcade", "componentes/roleta"]
aprovado: 2026-12-03
---

# Arcade: roda no centro, medalhão e etapa em três tempos

## Pedido
O usuário revisou o staging (03/12/2026) e apontou seis pontos:
1. A roleta fica muito deslocada para a direita, e os ícones das fatias mudam de cor (preto numas, branco noutras).
2. A roleta parece pequena, com muito espaço vazio.
3. Não fica claro que o passo atual é o evento antes da luta contra o Genin. A ficha do vilão aparece antes da hora, um desenho que ele já tinha reprovado.
4. Trocar entre Técnicas e Bolsa na Ficha antes do fim do sorteio inicial mostra a Ficha diferente.
5. Nas roletas, a legenda deve ficar do lado direito.
6. Ao terminar a roleta, mostrar o medalhão de novo.

Na [maquete](https://claude.ai/artifact/B2dwf7z6dkYZ8AG5EPtXmC) ele pediu, para o mapa: "sem ficha de vilão selado. Quando a tela for o medalhão, ele ocupa grande parte da tela sem o elemento à direita. O próximo passo é evento? Libera a roleta de eventos com a legenda ao lado na direita. Acabou o evento, volta para o design de medalhão com o vilão destacado." Depois: "parece correto. me mostre o resultado inicial, vou analisar localmente antes de aprovar".

## Contexto
- `docs/visual/run-arcade.md`: a proposta G (a ficha do vilão sai do medalhão ao abrir o mapa) e a ficha do clã na margem da origem são trocadas por esta tarefa.
- O fluxo da etapa está em `prototype/roleta/run.ts`; o mapa em `screens/map.ts`, o evento em `screens/event.ts` e a origem em `screens/origin.ts`.
- A cor do ícone da fatia vinha do contraste com a fatia (`sliceInk` em `prototype/wheel.ts`); o Comum é bege (`clanPaint`).

## Plano
1. **Etapa em três tempos** (só a apresentação): o mapa abre com o medalhão da categoria e o evento pendente marcado, sem ficha do vilão; **Girar o evento** abre a roleta; o resultado do evento termina em **Continuar**, que volta ao mapa com o retrato do vilão no medalhão, os dados dele embaixo e **Lutar**.
2. **Roda no centro, legenda à direita** (PC): a origem e o evento ganham três colunas iguais nas laterais (Ficha, roda, legenda), e a roda fica maior. O clã sorteado não ganha cartão na margem no PC.
3. **Ícones das fatias** numa cor só (osso), com contorno escuro; o Comum passa a pedra.
4. **Medalhão do resultado** grande, na cor da fatia, ao fim de toda roda, inclusive a última da origem.
5. **Ficha da origem** com o mesmo alto da run (vida, chakra e alinhamento).
6. Docs: `docs/roleta/run.md` (o fluxo da etapa) e `docs/visual/run-arcade.md`, `docs/visual/componentes/roleta.md`. Fragmento `changelog.d/arcade-medalhao.md`.

## Rodadas seguintes (03/12/2026)
- Pedidos do usuário ao testar: centro na área útil (a Ficha fixa; na origem, a tela toda), kunai sem cobrir o título, a roda não acende a legenda, resumo da origem só com técnicas, o ícone `preFight` do Codex, medalhão do evento antes do evento, ficha do vilão no molde da Ficha do ninja, baú aberto no Instantâneo.
- **Regra** pedida pelo usuário: o baú do chefe só no modo infinito (do 2º ciclo em diante). A meta de vitória mede até o fim do 1º ciclo, então ela não muda; o infinito do Ninja Experiente perde a relíquia de chefe do 1º ciclo.

## Fora do escopo
- A luta, o espólio, o fim da run, a História e a Campanha.
- Números, sorteios e recompensas, fora o baú do chefe (acima).

## Decisões para o usuário
- A tarefa mexe em layout e CSS, área do Codex. O Claude fez tudo para o usuário ver o resultado local antes de aprovar; o acabamento pode ir ao Codex depois.
- Volta um toque por etapa (o Continuar do evento antes do medalhão com o vilão), pelo fluxo pedido.

## Achados
