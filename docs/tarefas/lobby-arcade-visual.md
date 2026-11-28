---
objetivo: Acabamento do lobby do Arcade na composição nova (dificuldade na coluna e dois cards), para ficar da mesma família da História e da Campanha.
escopo: ["prototype/styles/roleta-lobby.css", "prototype/styles/shinobi/**", "prototype/lab/**", "docs/visual.md", "changelog.d/lobby-arcade-visual.md", "docs/tarefas/lobby-arcade-visual.md"]
fora: ["src/**", "prototype/*.ts", "prototype/roleta/**", "prototype/jornada/**", "public/img/**", "tests/**"]
pronto: ["npm run check verde", "o lobby do Arcade com a mesma grade e o mesmo ritmo da História e da Campanha em 390, 768, 1280 e 1440 px", "nenhuma classe, id ou data-* da lista do briefing mudou"]
agente: codex
---

# Acabamento do lobby do Arcade

## Pedido
O usuário achou que os cards do lobby do Arcade "não parecem ficar bem distribuídos como os outros modos" e pediu menos fundo vazio (28/11/2026). A estrutura nova entrou no PR #121 (`feature/lobby-arcade`), com o mesmo CSS de antes. Esta tarefa faz o acabamento.

## Contexto
- `prototype/roleta/screens/lobby.ts` monta `.screen.gate.jgate.jhub.rlobby` com:
  - `.gate-main`: o `.gate-banner` (letreiro `.jlogo`, a arte `.gate-hero` e a frase `.rlobby-tag`) e `nav.gate-modes` com dois `button.mode-card` (`modeCard`):
    - `data-choice="spin"`: "Girar a origem", com o leque `.jarc-fan.jclass-fan` dos retratos das origens;
    - `data-choice="cycle"`: "Seis lutas por ciclo", com o leque `.jarc-fan.jclass-fan.rlobby-cycle-fan` dos seis adversários.
  - `.gate-aside`: `.difficulty-box.parchment` (`h3`, `.segmented` com `[data-diff]`, `#diff-desc`, `[data-diff-stats]` e o aviso do Hardcore) e o `.jstart-back` (`data-choice="back"`).
- Modelo a seguir: a Campanha (`jornada.path.setup`) e a História (`jornada.story.pick`), com a mesma casca `.jhub`.
- CSS de hoje: `prototype/styles/roleta-lobby.css`, que ainda traz as regras do lobby antigo.

## Briefing visual
Cenários do UI Lab para conferir, em 390 × 844, 768 × 1024, 1280 × 800 e 1440 × 900, nos temas Sumi e Pergaminho:
- `roleta.lobby`, `roleta.lobby:mid` e `roleta.lobby:full`;
- para comparar, `jornada.path.setup` e `jornada.story.pick`.

O que melhorar e por quê:
1. **A dificuldade apertada na coluna.** Os quatro botões numa linha ficam espremidos. Faça como a "Dificuldade da Jornada" na coluna da Campanha (2 × 2), com o Difícil marcado em marfim sobre laca, que já é o estilo do Arcade.
2. **Os dois cards.** A mesma altura, o mesmo ritmo e o mesmo leque da Campanha.
   - O leque das origens tem sete retratos e o do ciclo, seis. Eles precisam caber sem cortar rosto no celular.
   - No leque do ciclo, o chefe (o último) pode ganhar um destaque discreto, como a moldura de chefe do Livro Bingo.
3. **Limpeza.** As regras do lobby antigo ficaram mortas: `.rlobby-start`, `.rlobby-spin`, `.rlobby-stats`, `.rlobby-totals`, `.rlobby-diffs`, `.rlobby-runs`, `.rlobby-run*` e `.rlobby-ach`. Retire o que não for mais usado.
4. **Sem fundo vazio.** Nada de faixa escura sem conteúdo entre o painel, os cards e a coluna, no desktop largo (1440) e no notebook (1280).

Não mudam (o TS consulta):
- as classes `.rlobby`, `.gate-banner`, `.gate-main`, `.gate-aside`, `.gate-modes`, `.mode-card`, `.difficulty-box`, `.jlogo`, `.rlobby-tag`, `.rlobby-cycle-fan` e `.jstart-back`;
- os atributos `data-choice` (`spin`, `cycle`, `back`), `data-diff`, `#diff-desc` e `data-diff-stats`;
- o HTML gerado pelo TS. Só o CSS e os cenários do UI Lab mudam.

## Plano
1. Fotografar os cenários acima (antes), se o sandbox deixar. Se o esbuild do UI Lab não rodar, siga sem as fotos: o Claude fotografa.
2. Acabamento em `roleta-lobby.css` (e em `shinobi/` se a casca `.jhub` pedir um ajuste só para `.rlobby`).
3. `docs/visual.md` ("Lobby do Arcade") e o fragmento `changelog.d/lobby-arcade-visual.md`.

## Fora do escopo
- A ordem no celular (a dificuldade depois dos cards) está em aberto com o usuário. Não mude.
- O painel (a arte `arcade`) e o Portão.

## Decisões para o usuário
- Nenhuma nesta tarefa.

## Achados
- Nenhum até aqui.
