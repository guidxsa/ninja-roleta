---
objetivo: O Registro (Histórico, Livro Bingo, Relíquias e Conquistas) abre como janela por cima de qualquer tela, sem interromper a partida, já filtrado pelo modo do contexto.
escopo: ["prototype/registry.ts", "prototype/gate.ts", "prototype/shell.ts", "prototype/dom.ts", "prototype/back.ts", "prototype/bingoSheet.ts", "prototype/jornada/relics.ts", "prototype/styles/profile.css", "prototype/lab/**", "src/core/registro.ts", "src/data/strings/ptBR.ts", "tests/registro.test.ts", "tests/back.test.ts", "docs/base/perfil.md", "docs/visual.md", "docs/ui-lab/**", "changelog.d/registro-janela.md", "docs/tarefas/registro-janela.md"]
fora: ["src/core/roleta/**", "src/core/jornada/**", "src/data/balance*", "src/data/roleta/**", "src/data/jornada/**", "src/state/**", "scripts/**", "public/img/**", "prototype/roleta/**", "prototype/styles/shinobi/**"]
pronto: ["npm run check verde", "teste do último modo jogado em tests/registro.test.ts", "UI Lab: Registro aberto no Portão, no lobby do Arcade e no meio de uma run da História, em 390 e 1280 px, fecha e devolve à mesma tela", "Esc fecha uma camada por vez: ficha, depois a janela"]
agente: claude
aprovado: 2026-11-28
---

# Registro em janela

## Pedido
"As telas do registro (Histórico, Livro Bingo, Relíquias, Conquistas) é para ser possível abrir esses popups mantendo a tela original do jogo (devem mostrar o conteúdo de acordo com a tela selecionada, ex: se estiver no meio de uma run do modo história, deve mostrar os conteúdos relacionados e filtrados pelo modo história), é interessante o conceito de transformar em uma janela/diálogo/popup ao invés de uma tela propriamente."

Depois dos argumentos a favor e contra, o usuário decidiu (28/11/2026) que a janela vale também no Portão: "vamos seguir uma abordagem padronizada".

## Contexto
- Hoje o Registro é uma página do Portão (`registryScreen` em `prototype/registry.ts`, rotas `{ page }` em `prototype/gate.ts`). Aberto no meio de uma run pelo botão do cabeçalho ou pela lateral do PC, `navigateGate` pede confirmação e **encerra a partida** para mostrar a página.
- O Registro abre por quatro caminhos: a lateral do PC (`installSideNav`, visível também na partida), a barra de baixo do celular (`gate-nav`, item `registry`), o botão do cabeçalho (`#history-btn`) e os atalhos `[data-profile]` ("Ver todas" das conquistas).
- Os filtros por modo já existem: Histórico (Arcade, História, Campanha), Livro Bingo (as mesmas três seções) e Relíquias (Todas, Jornada, Arcade). As Conquistas não têm filtro: a página mostra as do Arcade por categoria e, no fim, a seção da Jornada.
- O modo em jogo já é conhecido no `gate.ts` (`activeNav` guarda o modo escolhido). As runs do Arcade (`runs_v1`) e da Jornada (`jornada_runs_v1`) guardam `updatedAt`, o que dá o último modo jogado.
- Regras de voltar e Esc em `docs/visual.md` ("Voltar e Esc"), com a regra do painel do PR #117 (`data-esc-close`).

## Plano
1. **Contexto**: função pura `lastPlayedMode(runs, jornadaRuns)` em `src/core/registro.ts`, que devolve `roleta`, `story` ou `path` pela run mais recente (`canon` vira História, `generic` vira Campanha) e o Arcade sem nenhuma run, com teste em `tests/registro.test.ts`. O contexto da janela é o modo em jogo; na entrada de um modo (lobby do Arcade, escolha da História, montagem da Campanha), esse modo; no Portão, o último jogado.
2. **Janela**: `openRegistry(page, opts)` em `prototype/registry.ts` monta o Registro numa janela (`openDialog`), com o selo, as quatro abas e o X. Trocar de aba troca o conteúdo dentro da mesma janela, sem empilhar. O conteúdo de cada seção continua o mesmo de hoje.
3. **Filtro inicial pelo contexto**: o Histórico abre no modo do contexto; o Livro Bingo, na seção do contexto (`bingoPage` já recebe o início); as Relíquias, em Arcade ou Jornada (`relicCollection` ganha o filtro inicial); as Conquistas ganham o mesmo seletor das Relíquias (Todas, Arcade, Jornada), começando pelo do contexto. O jogador troca à vontade.
4. **Sem interromper a partida**: os quatro caminhos abrem a janela direto, sem `navigateGate` e sem confirmação. As rotas `{ page }` do Portão e a camada `releasePage` saem; os itens do Registro na lateral e na barra de baixo deixam de marcar página atual. O "Continuar" de uma Jornada salva, dentro do Histórico, segue pela confirmação de sair da partida, como hoje.
5. **Esc e voltar, uma camada por vez**: no `openDialog` (`prototype/dom.ts`), o Esc aperta primeiro um `[data-esc-close]` visível dentro da janela (a ficha do Livro Bingo no painel ao lado) e só depois o fechar da janela. No celular, a ficha abre como janela por cima do Registro e fecha antes dele.
6. **Tamanho**: no PC, a janela ocupa quase toda a área principal, para caber a lista e a ficha lado a lado; no celular, a tela inteira. Só o CSS estrutural, em `prototype/styles/profile.css`; o acabamento visual fica para uma tarefa do Codex depois (`registro-janela-visual`).
7. **UI Lab**: os cenários `meta.registry.*` passam a abrir a janela por cima do Portão; um cenário novo abre o Registro no meio de uma run da História e outro no lobby do Arcade.
8. **Docs**: `docs/base/perfil.md` (como o Registro abre e o contexto), `docs/visual.md` (Registro e "Voltar e Esc"), o inventário de telas em `docs/ui-lab/` e o fragmento `changelog.d/registro-janela.md`.

## Fora do escopo
- O acabamento visual da janela (moldura, papel, transições): tarefa do Codex depois desta.
- O lobby do Arcade (dificuldade na coluna, cards), que vem numa tarefa própria.
- O conteúdo de cada seção: nada muda nas listas, fichas, números ou textos, além do seletor novo das Conquistas.
- Trocar o `window.confirm` do `navigateGate` pelo `confirmDialog` do jogo.

## Decisões para o usuário
- Decidido por ele: janela em todo lugar, também no Portão.
- Proposto aqui, para confirmar na aprovação: no Portão, a janela abre no último modo jogado (Arcade para quem nunca jogou), e as Conquistas ganham o seletor Todas, Arcade e Jornada.

## Achados
- Nenhum até aqui.
