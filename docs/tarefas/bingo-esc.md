---
objetivo: No Livro Bingo do desktop, o Esc com a ficha de um inimigo aberta fecha só a ficha, não a página do Registro.
escopo: ["prototype/back.ts", "prototype/bingoSheet.ts", "tests/back.test.ts", "docs/visual.md", "changelog.d/bingo-esc.md", "docs/tarefas/bingo-esc.md"]
fora: ["src/**", "prototype/dom.ts", "prototype/registry.ts", "prototype/gate.ts", "prototype/styles/**"]
pronto: ["npm run check verde", "teste do Esc com painel aberto em tests/back.test.ts", "Livro Bingo a 1280 px: Esc fecha a ficha e o segundo Esc volta ao Início"]
agente: claude
aprovado: 2026-11-28
---

# Esc fecha a ficha do Livro Bingo

## Pedido
"No Livro Bingo, quando tem uma ficha de inimigo aberta, ao apertar o Esc ele volta para a tela de início ao invés de simplesmente fechar o form da ficha."

## Contexto
A partir de 1024 px, a ficha abre num painel ao lado da lista (`bingoPage` em `prototype/bingoSheet.ts`), e não numa janela. O Esc chega então ao `back.ts`, que não acha janela aberta (`aria-modal`) e fecha a camada de cima, a página do Registro, levando ao Início. No celular e no tablet a ficha é janela (`openDialog`) e o Esc já fecha só a ficha. A ordem do Esc está em `docs/visual.md` ("Voltar e Esc").

## Plano
1. `back.ts`: antes da camada de cima, o Esc procura um painel aberto na tela, marcado com `data-esc-close` e visível, e aperta esse botão.
2. `bingoSheet.ts`: o botão de fechar do painel lateral ganha `data-esc-close`.
3. Teste em `tests/back.test.ts`: com a página aberta e um painel visível, o Esc aperta o fechar do painel e não mexe no histórico.
4. `docs/visual.md`: a ordem do Esc passa a ser dica, campo, janela, painel aberto na tela e página. Fragmento `changelog.d/bingo-esc.md`.

## Fora do escopo
- Abrir o Registro como janela por cima da partida (tarefa própria, `registro-janela`). Quando ela vier, a janela do Registro vai precisar da mesma regra no `openDialog` (`dom.ts`).
- O voltar do navegador com o painel aberto continua fechando a página, como hoje.

## Decisões para o usuário
- Nenhuma.

## Achados
- Nenhum até aqui.
