---
objetivo: Trocar a faixa de título com árvores (cena do Time 7 e cabeçalho da luta da Jornada) por selo e letra de mão numa tira de papel, tirar a sombra do centro da arte das cenas e paradas e unificar a fonte das opções do evento.
escopo: ["prototype/jornada/scene.ts", "prototype/jornada/index.ts", "prototype/jornada/battle.ts", "prototype/styles/shinobi/cenas.css", "prototype/styles/shinobi/jornada-cena.css", "prototype/styles/shinobi/jornada-run.css", "prototype/styles/shinobi/jornada-titulo.css", "prototype/styles/jornada-battle.css", "prototype/styles/jornada-combat.css", "prototype/styles/jornada.css", "prototype/styles/scenes.css", "prototype/styles/wide-desktop.css", "prototype/styles/index.css", "public/img/shinobi/cabecalho-esq.png", "public/img/shinobi/cabecalho-dir.png", "public/reserva/**", "docs/visual/run-historia.md", "docs/visual/run-campanha.md", "docs/visual/combate.md", "docs/visual.md", "docs/tarefas/jornada-titulo.md", "changelog.d/jornada-titulo.md"]
fora: ["src/**", "prototype/roleta/**", "prototype/lab/**", "scripts/**", "tests/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (jornada.event, jornada.event:first, jornada.battle, jornada.battle:elite, jornada.battle:boss, jornada.end:story-victory, jornada.rest, jornada.treasure) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "nenhum texto do título coberto por ornamento em nenhuma largura (o 'At' de 'Ataque à casa do Tazuna' aparece inteiro)", "o número da rodada (data-round) segue visível no cabeçalho da luta", "texto com contraste AA"]
agente: codex
superficie: ["run-historia", "run-campanha", "combate"]
aprovado: 2026-11-30
---

# Título da cena e da luta, sombra da arte e fonte das opções

## Pedido
Reavaliação das telas do #152 contra o guia visual, "principalmente esse título com umas arvorezinhas". O usuário aprovou a proposta e pediu para delegar ao Codex ("Sim, delega").

## Contexto
A faixa `.chapter-banner` (abertura do Time 7, `prototype/jornada/scene.ts`) e o cabeçalho `.jbattle .jb-head` (luta da Jornada, `prototype/jornada/battle.ts`) usam a mesma regra em `prototype/styles/shinobi/cenas.css`: papel com duas árvores pintadas nas pontas (`img/shinobi/cabecalho-esq.png` e `cabecalho-dir.png`), de 19/11, anterior ao guia. Problemas vistos no UI Lab:
- **Cobre conteúdo**: a árvore da esquerda cobre o "At" de "Ataque à casa do Tazuna" na luta (1440px) e esconde o rótulo "História" inteiro no evento; no celular, o rótulo se sobrepõe ao nome do estágio (issue #151). Fere "Cada peça no seu espaço" (`docs/visual.md`).
- **Fonte fora do guia**: o título usa `--shinobi-serif` (Georgia), que não é nenhum papel de fonte do guia (`docs/visual.md`, Tipografia).
- **Ornamento sem ligação** com o que acontece na tela (Princípios: coerência).
- **Rótulo redundante**: "História" é texto fixo no TS (`scene.ts`), fora dos arquivos de strings, e repete o óbvio.
- **px soltos** (`13px`, `9px 17px`, `15px`) em vez de `--fs-*` e `--sp-*`.

Também, da reavaliação:
- A vinheta das cenas (`.jc-arc-art::after` em `shinobi/jornada-cena.css`) e das paradas (`.jstage-bg.jstage-arc` em `shinobi/jornada-run.css`) escurece o **centro** da ilustração; o guia diz "nenhuma sombra no centro de uma ilustração" (Acabamento: arte limpa). O texto já está no pergaminho.
- As opções do Time 7 usam Georgia e as do evento comum usam `--font-hand` (desde o #152). Opção é leitura: `--font-body`.

## Plano
1. **Título da cena** (`.chapter-banner`): tira de papel com o **número do arco num selo** (`ARC_NUMERALS[run.stageIndex]`, o mesmo da trilha e da faixa de arcos) e o **nome do arco em letra de mão** (`--font-hand`). Sai o rótulo "História" e saem as árvores. `sceneScreen` recebe o numeral (campo opcional novo, por exemplo `chapterSeal`), e o `eventStop` passa o valor. Espaços e tamanhos por token. No celular, selo e nome lado a lado, sem sobreposição (resolve a #151).
2. **Cabeçalho da luta** (`.jb-head`): a mesma tira, sem as árvores. O ícone do tipo da luta vai num selo à esquerda, o nome em letra de mão no meio e a Rodada (`[data-round]`) à direita, dentro da tira. Elite e chefe mantêm o chip do tipo (`.jb-kind`). Nada cobre o texto em nenhuma largura.
3. **Imagens**: `cabecalho-esq.png` e `cabecalho-dir.png` saem do uso e vão para `public/reserva/cabecalho/`, com um `LEIAME.md` curto, como `public/reserva/portao-pergaminhos/`. Se o build ou um teste exigir que a imagem siga em `public/img/`, deixe-a lá e diga no resumo.
4. **Arte limpa**: a vinheta das cenas e das paradas escurece só as **bordas**. O centro da arte fica sem véu, e o `brightness` geral pode subir enquanto o pergaminho continuar legível (AA) e separado da arte.
5. **Opções**: as do Time 7 e as do evento comum em `--font-body`, com o mesmo filete vermelho e o mesmo carimbo da escolhida.
6. **Docs**: `docs/visual/run-historia.md` (Cena narrativa: título do capítulo, quadro, opções), `docs/visual/combate.md` (cabeçalho da luta), `docs/visual/run-campanha.md` se as paradas mudarem nela, `docs/visual.md` se a Base mudar, e o fragmento `changelog.d/jornada-titulo.md`.

## Briefing visual (só no contrato delegado ao Codex)
- **Siga**: `docs/visual.md` (Base: Princípios, Materiais, Tipografia e ornamentos, Fundamentos, Acabamento, "Cada peça no seu espaço") e os contratos `run-historia`, `run-campanha` e `combate`. Use o Impeccable e a skill `revisar-visual`.
- **Referência de dentro do jogo**: a legenda da arte na trilha (`.jtrail-art figcaption` com `.seal`, em `trail()` de `prototype/jornada/index.ts`) e a faixa de arcos (`.jarc-n`). O título novo deve parecer da mesma família.
- **Cenários**: os do campo `pronto`, mais `jornada.trail` para comparar com a legenda da trilha.
- **Não mudam** (contrato com o código): `.chapter-banner`, `.jb-head`, `[data-round]`, `.jb-kind`, `.jbattle`, `.jcene`, `.jc-*`, `.jstaged`, `.jstage-bg`, `.jreport*`, `data-arc`, todos os `data-choice`, `.btn.primary`. Classe nova pode entrar; as existentes não saem nem mudam de nome.
- Cor, fonte e duração só por token; cantos e chanfro em `::before`/`::after`; nada de `--shinobi-serif` nas peças desta tarefa.

## Fora do escopo
- A troca da Georgia (`--shinobi-serif`) no resto do jogo (nomes de lutador, títulos de estágio e outras peças): vai para uma issue com `precisa-decisao`.
- A luta do Arcade.
- O layout do combate além do cabeçalho.

## Decisões para o usuário
- **Agente:** o Codex faz tudo, inclusive o pequeno trecho de TS (`scene.ts`, `index.ts`, `battle.ts`), como na tarefa anterior, por pedido do usuário. O `check:escopo` vai avisar da área do Claude; é esperado.

## Achados
