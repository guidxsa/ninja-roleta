---
objetivo: A ficha de cartaz do Livro Bingo volta a ser legível dentro da janela do Registro, com a tinta escura do papel sobre o papel creme, no painel do PC e na tela cheia do celular.
escopo: ["prototype/styles/**", "docs/visual/componentes/livro-bingo.md", "docs/tarefas/bingo-ficha-tinta.md"]
fora: ["prototype/*.ts", "prototype/roleta/**", "prototype/jornada/**", "prototype/lab/**", "src/**", "tests/**", "scripts/**", "public/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "meta.registry.bingo:sheet-* (arcade, ondas, exame-boss, sannin-boss, resgate-boss, campanha-elite) a 390, 1024, 1280 e 1920 px com nome, descrição, técnicas, atributos, elemento e registro em tinta escura legível (WCAG AA sobre o papel)", "lista do Livro Bingo e o resto da janela do Registro sem mudança (chumbo e osso)", "ids, data-* e classes do TS sem mudança"]
agente: codex
superficie: ["componentes/livro-bingo", "menus"]
aprovado: 2026-12-05
---

# Ficha do Livro Bingo legível (tinta do papel)

## Pedido
O usuário abriu o Livro Bingo na versão publicada (v0.98.0, desktop, Arcade › Genin do Som) e a ficha à direita está quase invisível: texto claro sobre o papel creme. Pediu para corrigir e ver o visual antes de aprovar.

## Contexto
- A janela do Registro virou chumbo na tarefa `menus-chumbo`: `prototype/styles/shinobi/menus-chumbo.css:151` (`.registry-window .modal-body.registry`) redefine `--paper-ink` para `--shinobi-bone` e `--paper-muted` para `--sh-ouro-1`, para o texto ficar claro sobre o chumbo.
- A ficha (`.bingo-sheet` em `prototype/styles/shinobi/bingo.css`) continua em papel (`background: var(--paper)`, e o painel do PC `.registry .bingo-panel` também), como manda a Base: o Livro Bingo e a ficha de cartaz são objetos de papel (`docs/visual.md#materiais`, `docs/visual/componentes/livro-bingo.md`, decisões item 56). Ela herda a tinta clara da janela, e o resultado é osso e ouro sobre creme.
- Os valores originais do papel estão em `prototype/styles/tokens.css:41-44` (`--paper`, `--paper-2`, `--paper-ink`, `--paper-muted`).

## Briefing visual
- Superfície: `docs/visual/componentes/livro-bingo.md` (a ficha fica em papel) e a janela dos Menus em `docs/visual/menus.md` (a lista e a moldura continuam em chumbo).
- Devolver à ficha (`.bingo-sheet`, o painel `.bingo-panel` e a tela cheia `.bingo-overlay`) a tinta do papel, sem cor solta: por exemplo, um par de tokens fixos para a tinta do papel em `tokens.css` que a ficha reaplica, ou outro caminho só por tokens. A janela do Registro e as outras janelas de chumbo continuam com a tinta clara.
- Conferir também o título manuscrito, o chip do grau (comum, elite em ouro, chefe em vermelho), o chip do elemento, as dicas das técnicas, o X da ficha e a sombra do cabeçalho fixo, que usam `--paper-ink`/`--paper-muted`.
- Cenários do UI Lab: `meta.registry.bingo:sheet-*` e `meta.registry.bingo:arcade`, `:story`, `:path`, `meta.registry.bingo:arcade-lobby`; celular (390) e PC (1024 a 1920). Fotos pela skill `revisar-visual`.
- Não mudam: `data-esc-close`, `data-foe`, `data-group`, `data-bingo-mode`, `data-close`, `.bingo-open`, `.bingo-panel`, `.bingo-overlay`, `.bingo-sheet`.

## Fora do escopo
- Redesenho da ficha ou da lista; as imagens de fundo dos arcos (`bingo-*`); outras janelas de chumbo.

## Decisões para o usuário
- Nenhuma: a ficha fica em papel, como já decidido (item 56).

## Achados
