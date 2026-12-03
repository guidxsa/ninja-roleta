---
objetivo: Revisão visual e acabamento do mapa do Arcade depois do PR #184 (anel, legenda, dicas, centro clicável e ficha do vilão), do celular ao widescreen, seguindo o contrato run-arcade.
escopo: ["prototype/styles/shinobi/arcade-piloto.css", "prototype/styles/shinobi/arcade-run.css", "prototype/styles/campaign.css", "docs/visual/run-arcade.md", "docs/tarefas/mapa-arcade-arte.md", "changelog.d/mapa-arcade-arte.md"]
fora: ["prototype/roleta/**", "prototype/lab/**", "src/**", "tests/**", "scripts/**", "public/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (scripts/revisar-visual.ts) de roleta.map, roleta.map:fight, roleta.map:boss, roleta.map:cycle2 e roleta.notice em 360, 390, 768, 1024, 1280 e 1440 px, com e sem movimento, sem rolagem horizontal nem erro no console", "no PC, depois de Revelar oponente (1024 × 720 a 1920 × 1080, também 1366 × 800 com vilão de passiva), a ficha do vilão não cobre o nome nem os números", "a legenda, o anel e o botão sem encostar entre si em nenhum tamanho", "o centro do anel parece clicável no mouse e no foco, sem virar um botão a mais", "ids, data-* e classes do TS sem mudança"]
agente: codex
superficie: ["run-arcade"]
aprovado: 2026-12-03
---

# Mapa do Arcade: revisão da arte

## Pedido
Depois do PR #184 ("Mapa do Arcade: layout do PC, legenda abaixo do anel e centro clicável"), o usuário pediu: "leve as correções para a staging e revise a arte". O #184 entrou no staging com um CSS mínimo, feito pelo Claude; esta tarefa é o acabamento, na área do Codex (AGENTS.md, "Tarefa com as duas partes").

## Contexto
- Contrato visual: `docs/visual/run-arcade.md` ("O anel do mapa", "Legenda do anel", "Etapas que já passaram", "Centro do anel", "Desktop", "Detalhes"). Base: `docs/visual.md`.
- Tarefa anterior: `docs/tarefas/mapa-arcade.md`. O que o #184 fez: a legenda numa faixa própria logo abaixo do anel (grade `'ninja key'` no PC; no celular, entre o anel e a etapa), sem o nome sob as estações, sem o bloco de categoria e recompensa embaixo do anel, dicas nas etapas que já passaram, dica das categorias da legenda com a grade de vilões do Livro Bingo (`categoryTip`), e o centro do anel (`.rpilot-portal-go`) que aciona o botão da faixa.

## Briefing visual
**Cenários do UI Lab** (`npm run lab`, depois `npx tsx scripts/revisar-visual.ts <ids>`): `roleta.map`, `roleta.map:fight` (etapas vencidas, com evento e relíquia no registro), `roleta.map:boss`, `roleta.map:cycle2`, `roleta.notice`. Para o estado depois de Revelar oponente, clique no centro do anel em `roleta.map:fight` (ou no botão Revelar oponente).

**O que revisar e melhorar**
1. **Legenda** (`.rpilot-key`, `.rpilot-key-item`): o acabamento das marcas no molde da trilha Evento → Luta (`.rmap-step`), a relação com o anel e o botão, e a quebra no celular (em 390 px fica 4 + 1, desequilibrado). Hoje o CSS é o mínimo do #184, no fim de `arcade-piloto.css`.
2. **Ritmo vertical do mapa no PC**: anel, legenda, botão e Abandonar run, de 1024 × 720 a 1920 × 1080. O anel desconta a faixa da legenda em `--pilot-size` (`.arcade-stage.arcade-pilot.rmap`); ajuste se a composição pedir.
3. **Centro clicável** (`.rmap .rpilot-portal.rpilot-portal-go`): hoje só um aro dourado no hover. Precisa ler como clicável no mouse (e no foco do botão da faixa, se fizer sentido), com menos movimento respeitado.
4. **Dicas** (cartão de chumbo, `#tip-box.tip-branch`): a dica das categorias da legenda tem frase, contagem e uma grade de 9 retratos ou "?" (`.ctip-grid`, `.ctip-v`); confira tamanho, legibilidade e posição, no celular e no PC. As dicas de estação vencida e de evento passado são curtas.
5. **Ficha do vilão depois de Revelar oponente** (`.rfoe-sheet`, `.rpilot-foe`): achado do PR #183 — em 1366 × 800, com vilão que tem passiva, o retrato cobre o nome e os primeiros números. Corrigir sem tirar informação.
6. **CSS morto**: o bloco embaixo do anel saiu do HTML (`.rmap-intro`, `.rmap-cap`, `.rmap-before`). Apague as regras deles em `arcade-piloto.css`, `arcade-run.css` e `campaign.css`, se nada mais usar (confira com busca no `prototype/`).

**Não mudam** (contrato com o TS): `.rmap`, `.rmap-sealed`, `.rmap-revealed`, `.rmap-scene`, `.rmap-next`, `.sticky-cta`, `.rpilot-arena`, `.rpilot-portal`, `.rpilot-portal-go`, `.rpilot-orbit`, `.rpilot-events`, `.rpilot-event`, `.rpilot-station` (e `.done`, `.current`, `.todo`, `.boss`), `.rpilot-key`, `.rpilot-key-item`, `.rfoe-sheet`, `.rpilot-foe`, `.foes`, `data-choice`, `data-tip`, `data-foe-open`, `aria-*`.

**Regras**: só tokens (`var(--...)`), cantos retos e chanfro em `::before`/`::after`, ícones do `ICONS`, contraste AA, menos movimento. Se a superfície mudar, atualize `docs/visual/run-arcade.md`. Fragmento `changelog.d/mapa-arcade-arte.md` só se quem joga notar.

## Fora do escopo
TS, lógica, textos das dicas, regras e números; as roletas, a luta, o espólio e o fim da run.

## Achados
