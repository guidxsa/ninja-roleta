---
objetivo: Arcade fora do combate com um palco só (a barraca de festival com arte noturna por categoria), uma ficha única e completa e texto legível em todas as telas.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/origin.ts", "prototype/roleta/screens/map.ts", "prototype/roleta/screens/event.ts", "prototype/roleta/screens/rewards.ts", "prototype/roleta/screens/end.ts", "prototype/roleta/screens/*.ts", "prototype/art.ts", "prototype/wheel.ts", "prototype/wheelLabel.ts", "prototype/styles/**", "public/img/cenas/roleta*", "docs/visual/run-arcade.md", "docs/visual/componentes/roleta.md", "docs/visual.md", "docs/tarefas/arcade-visual.md", "changelog.d/arcade-visual.md"]
fora: ["src/**", "prototype/roleta/screens/battle.ts", "prototype/jornada/**", "prototype/lab/**", "scripts/**", "tests/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (roleta.lobby, roleta.origin, roleta.map, roleta.map:boss, roleta.event.akatsuki, roleta.event.training, roleta.event.summon, roleta.event.jokenpo, roleta.event.item, roleta.levelup, roleta.upgrade, roleta.notice, roleta.relic, roleta.chest, roleta.end:victory, roleta.end:defeat, meta.sheet.roleta) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "nenhuma tela do Arcade fora do combate mostra a mancha marrom com a vila desenhada", "a ficha do mapa, da origem e do fim mostra a passiva e as técnicas-chave", "nenhum texto abaixo de 12px e todo texto com contraste AA", "a luta do Arcade não muda"]
agente: codex
superficie: ["run-arcade", "componentes/roleta"]
aprovado: 2026-11-30
---

# Arcade fora do combate: palco, ficha e legibilidade

## Pedido
O usuário jogou uma partida do Arcade e achou "fichas incompletas, fundos genéricos feios, textos ilegíveis". Da avaliação das telas fora do combate, ele aprovou três grupos para o Codex (fundos e palco, ficha única completa, legibilidade) e escolheu o fundo **"Barraca + arte por categoria"**. Os textos dos eventos foram numa tarefa do Claude (`arcade-textos`, #156), já no staging. O combate fica para depois, com atenção especial.

## Contexto (avaliação de 30/11/2026, UI Lab a 1440 e 390 px)
- **Fundos**: a origem (`roleta.origin`) e a relíquia (`roleta.relic`) usam a barraca de festival (`shinobi/sorteios.css`: pilares, balcão, lanternas, cortina, a vila à noite). Evento, nível, aviso, melhoria e mapa caem na **mancha marrom rasgada com a silhueta da vila e um sol laranja**: o substituto das vagas `roleta-genin`, `roleta-chunin`, `roleta-jounin` e `roleta-boss`/`roleta-chefe` (`SCENE_ART` em `prototype/art.ts`, `rstage()` em `prototype/roleta/common.ts`), que estão vazias. No evento, a roda ainda ganha uma mini-barraca de lanternas própria por cima. O baú do chefe (`roleta.chest`) não tem palco.
- **Fichas**: três versões. A do mapa (papel, atributos em barras) não tem passiva nem técnicas e repete o nome ("Comum" no título e "Clã: Comum"). A da origem e do fim (laca, grade de atributos, passiva num chip pequeno) não tem técnicas. Só a janela Registro ninja (`meta.sheet.roleta`) é completa. O kit do Arcade é uma passiva que evolui com o nível e 2 ou 3 técnicas-chave (`AGENTS.md`, Modos).
- **Legibilidade**: rótulos das fatias da roda do evento pequenos, inclinados e claros sobre marrom; chips do vilão, "Relíquia da vitória" da trilha e o texto embaixo da ficha em 12px cinza sobre escuro; Georgia (`--shinobi-serif`) na placa da roda ("Jinchuuriki?"), no nome da relíquia e no botão Continuar; o cartão do resultado tem título em caixa alta numa moldura e texto noutra (caixa dentro de caixa) e, depois do #156, repete o nome do evento que já está no letreiro.
- **Baú**: cartões de laca para uma recompensa (o guia pede papel) e o efeito da relíquia só na dica, numa tela em que ele é a informação da escolha.

## Plano
1. **Palco único** (todas as telas de roleta, o mapa e o baú, no desktop; no celular, o mesmo palco no alto, mais baixo):
   - a **barraca de festival** da origem vira a moldura comum (`rstage`), e a mini-barraca de lanternas da roda do evento sai (uma barraca só);
   - dentro da barraca, a **arte noturna da categoria**: gere quatro ilustrações novas, uma por vaga (`public/img/cenas/roleta-genin.webp`, `roleta-chunin.webp`, `roleta-jounin.webp`, `roleta-chefe.webp`), cenário sem personagens, no estilo das artes atuais (`public/img/cenas/*.webp`: pintura anime, noite, tons frios com luz quente de lanterna) e do lugar da categoria (genin: Konoha e o campo de treino; chunin: a arena do Exame; jounin: a floresta; chefe: o Vale do Fim). Cerca de 2× o tamanho exibido, em `.webp`. O foco vai no `SCENE_ART`. Se não der para gerar, use a vila à noite da origem nas quatro e diga no resumo;
   - o baú do chefe ganha o mesmo palco.
2. **Ficha única**: uma versão resumida da ficha do Registro ninja, de papel, no mapa, na origem e no fim, com nome e retrato, nível, afinidade e caminho, HP, chakra e XP, os atributos, **a passiva** (nome e nível, detalhe na dica) e **as técnicas-chave** (nome e ícone, detalhe na dica). Sem repetir o nome no título e na linha do clã. No celular do mapa, os atributos podem sair da vista (como hoje), a passiva e as técnicas ficam.
3. **Legibilidade**:
   - rótulos das fatias da roda do evento no tamanho mínimo da escala e com contraste AA sobre a cor da fatia (ou, quando não cabem, só na legenda, como o contrato da roda permitir);
   - nada abaixo de `--fs-xs` (12px); os textos auxiliares em cinza sobre escuro sobem de contraste;
   - nas telas do Arcade fora do combate, sem `--shinobi-serif`: placa em letra de mão ou pincel, nome da relíquia em letra de mão, botões em `--font-hud` (issue #153 trata do resto do jogo);
   - cartão do resultado do evento: papel simples, sem o título repetido do evento e sem molduras internas; o texto do resultado é o foco.
4. **Baú do chefe**: cartões de papel com o nome, a raridade e o efeito à vista (a escolha precisa dele); o detalhe completo segue na dica.
5. **Docs**: `docs/visual/run-arcade.md` (palco, ficha, baú), `docs/visual/componentes/roleta.md` (rótulos), `docs/visual.md` (vagas `roleta-*` deixam de estar vazias) e o fragmento `changelog.d/arcade-visual.md`.

## Briefing visual (só no contrato delegado ao Codex)
- **Siga**: `docs/visual.md` (Base: Materiais, Tipografia, Fundamentos, Acabamento, "Cada peça no seu espaço", Vagas de ilustração) e os contratos `run-arcade` e `componentes/roleta`. Use o Impeccable e a skill `revisar-visual`.
- **Referência de dentro do jogo**: a barraca de `roleta.origin` e `roleta.relic` (é o que deve valer em todo o Arcade) e a janela `meta.sheet.roleta` (é a ficha que deve aparecer resumida).
- **Não mudam** (contrato com o código): `.rwheel`, `.rmap`, `.rb-desk`, `.rtrail`, `#slot`, `#detail`, `#hud`, `#cta`, `[data-detail]`, `.result-card`, `.sticky-cta`, as classes que `prototype/wheel.ts` consulta, o botão Girar e todos os `data-choice`, `data-sheet` e `data-opt`. Classe nova pode entrar; as existentes não saem nem mudam de nome.
- Não mexa na luta (`prototype/roleta/screens/battle.ts` e o CSS dela) nem nos textos (`src/data/strings/**`, que ficam com o Claude).
- Cor, fonte e duração só por token; cantos e chanfro em `::before`/`::after`.

## Fora do escopo
- O combate do Arcade.
- Os textos (já no #156).
- O lobby do Arcade, que está bom.

## Decisões para o usuário
- **Agente:** o Codex faz também o TS das telas do Arcade (ficha, palco), por pedido do usuário. O `check:escopo` vai avisar da área do Claude; é esperado.

## Achados
