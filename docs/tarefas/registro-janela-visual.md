---
objetivo: Dar à janela do Registro (Histórico, Livro Bingo, Relíquias e Conquistas) o acabamento do tema Shinobi, no celular e no PC, nos temas Sumi e Pergaminho.
escopo: ["prototype/styles/profile.css", "prototype/styles/wide-desktop.css", "prototype/styles/shinobi/bingo.css", "prototype/lab/**", "docs/visual.md", "changelog.d/registro-janela-visual.md", "docs/tarefas/registro-janela-visual.md"]
fora: ["src/**", "prototype/*.ts", "prototype/jornada/**", "prototype/roleta/**", "public/img/**", "tests/**"]
pronto: ["npm run check verde", "fotos do UI Lab antes e depois em 390 e 1280 px, nos temas Sumi e Pergaminho", "nenhuma classe, id ou data-* da lista do briefing mudou"]
agente: codex
---

# Acabamento da janela do Registro

## Pedido
O usuário pediu que o Registro abrisse como janela por cima de qualquer tela, inclusive no Portão, e que o acabamento do Codex viesse logo em seguida (28/11/2026). A estrutura entrou no PR #119 (`feature/registro-janela`), com um CSS mínimo.

## Contexto
- `prototype/registry.ts`, `openRegistry`: monta `.modal.registry-window > section.modal-body.registry.profile`, que contém:
  - o `.registry-head`, com o selo (`.seal`, o kanji da seção), o `h1` e o X (`[data-close]`);
  - as abas `.registry-tabs`, com `[data-page]` e `aria-current`;
  - os seletores `.registry-filters`: `.history-modes [data-mode]` e `.desk-filters [data-filter]` no Histórico, `.ach-modes [data-ach-mode]` nas Conquistas;
  - o conteúdo `.profile-body`.
- CSS estrutural de hoje em `prototype/styles/profile.css`, no bloco "Registro em janela":
  - no celular, tela inteira;
  - no PC, até 1320 px de largura e 92% da altura;
  - o seletor `.modal.registry-window > .registry`, para vencer o `body.mode-jornada .modal-body`.
- Livro Bingo:
  - no PC, a ficha abre em `.bingo-panel` ao lado da lista, dentro da janela;
  - no celular, a ficha abre em `.bingo-overlay`, uma janela por cima, na camada 60;
  - estilos em `prototype/styles/shinobi/bingo.css`.
- Direção visual: `docs/visual.md` (Registro, Livro Bingo, painéis `.parchment`, nuvens, cantos retos e chanfro em `::before`/`::after`) e `DESIGN.md`.

## Briefing visual
Arquivos e telas:
- `profile.css`, `shinobi/bingo.css` e `wide-desktop.css`;
- a janela do Registro sobre o Portão, sobre o lobby do Arcade e sobre uma run da História.

Cenários do UI Lab para conferir, em 390 × 844 e 1280 × 800, nos temas Sumi e Pergaminho:
- `meta.registry.history`, `meta.registry.history:full`, `meta.registry.history:open`, `meta.registry.history:story-run`;
- `meta.registry.bingo:full`, `meta.registry.bingo:sheet-arcade-boss`, `meta.registry.bingo:arcade-lobby`;
- `meta.registry.relics:full`, `meta.registry.achievements:full`.

O que melhorar e por quê:
1. **A janela parece uma folha solta.** Ela precisa da moldura e do papel do tema, como as outras janelas grandes do jogo, sem perder a área de leitura. O cabeçalho com o selo e o X deve se ler como a capa do Registro.
2. **Abas e seletores.** As quatro abas são a navegação da janela; os seletores de modo, um nível abaixo. Hoje os dois têm o mesmo peso. Deixe clara a hierarquia (aba de seção, depois o filtro), com alvos de pelo menos 44 px.
3. **Ficha do Livro Bingo dentro da janela (PC).** O `.bingo-panel` usa `position: sticky` com a altura da tela (`100vh`). Dentro da janela, a altura e a rolagem devem seguir a janela, com a lista e a ficha lado a lado sem cortes.
4. **Abrir e fechar.** Uma transição curta e coerente com as outras janelas, respeitando `prefers-reduced-motion`.
5. **Limpeza.** Retire as regras do Registro como página, que ficaram mortas: `body.at-gate main:has(.registry)` e `body.at-gate main:has(.bingo-panel:not([hidden]))` em `profile.css` e `wide-desktop.css`.
6. **Celular.** Tela inteira, com o X sempre ao alcance, o respiro das bordas seguras (`env(safe-area-inset-*)`) e a barra de baixo do Portão coberta pela janela.

Não mudam (o TS consulta):
- as classes `.registry-window`, `.registry`, `.registry-head`, `.registry-tabs`, `.registry-filters`, `.profile-body`, `.history-modes`, `.desk-filters`, `.ach-modes`, `.bingo-book`, `.bingo-panel`, `.bingo-overlay`, `.bingo-open`, `.run-row` e `.run-head`;
- os atributos `data-page`, `data-mode`, `data-filter`, `data-ach-mode`, `data-bingo-mode`, `data-close`, `data-esc-close` e `data-choice`;
- `aria-current`, `aria-pressed`, `aria-modal`;
- o HTML gerado pelo TS. Só o CSS e os cenários do UI Lab mudam.

## Plano
1. Fotografar os cenários acima (antes).
2. Acabamento em `profile.css` e `shinobi/bingo.css`; limpeza em `wide-desktop.css`.
3. Fotografar de novo (depois) e conferir com a skill `revisar-visual`.
4. `docs/visual.md` (Registro) e o fragmento `changelog.d/registro-janela-visual.md`.

## Fora do escopo
- Qualquer mudança em TS, no conteúdo das seções ou nos textos.
- O lobby do Arcade.

## Decisões para o usuário
- Nenhuma.

## Achados
- Nenhum até aqui.
