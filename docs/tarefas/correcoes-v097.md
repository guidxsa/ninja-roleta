---
objetivo: Corrigir os achados P1 e P2 da revisão de IA da release v0.97.0 antes da publicação, sem decisão de design.
escopo: ["src/state/runHistory.ts", "src/state/jornadaRuns.ts", "src/state/jornadaSave.ts", "prototype/dom.ts", "prototype/roleta/common.ts", "prototype/gate.ts", "prototype/shell.ts", "tests/runHistory.test.ts", "tests/jornadaRuns.test.ts", "tests/jornadaSave.test.ts", "tests/legacyDifficulty.test.ts", "docs/tarefas/correcoes-v097.md"]
fora: ["src/core/**", "src/data/**", "prototype/styles/**", "public/img/**"]
pronto: ["npm run check verde", "teste: registros e saves com dificuldade antiga carregam sem quebrar o Registro"]
agente: claude
superficie: ["menus", "run-arcade"]
aprovado: 2026-12-02
---

# Correções da revisão da v0.97.0

## Pedido
"Corrijo o bug grave do Registro e os médios numa branch antes de você publicar a v0.97.0?" — "Sim" (usuário, 02/12/2026). Revisão: comentário no PR permanente #93.

## Contexto
Achados da revisão (`codex exec review --base origin/master`) e a correção de cada um:
1. **Registro quebra com dificuldade antiga (P1).** Um registro com `easy`, `normal`, `hard` ou `hardcore` derruba o Histórico do modo. Na leitura (`src/state/`): no Arcade, a dificuldade que não existe mais sai do registro (como nos registros de antes da escolha de dificuldade, que já não mostram o chip nem contam no desempenho); na Jornada, onde o campo é obrigatório, vira Aventureiro, como o contrato `harness-dificuldade` permite. O save da História com dificuldade antiga também passa a Aventureiro (antes carregava com multiplicador inexistente).
2. **Roleta antiga mexe na run nova (P2).** As esperas de animação da roleta do Arcade (`motion.finished`, o esmaecer das peças) passam a respeitar a sessão, como o `sleep`: quem voltou ao Portão deixa o fluxo antigo parado.
3. **Esc no nome fecha a Ficha (P2).** O campo do nome é marcado com `data-esc-own`, e a janela deixa o Esc para ele.
4. **Esc e toque fora com a barra de ferramentas aberta (P2).** Com a folha aberta, o Esc e o toque fora só a fecham: o Esc não chega ao voltar da tela, e o clique do toque fora não aciona o controle de baixo. A folha aberta por clique também não fecha mais quando o mouse sai do topo (isso só vale para a faixa aberta pelo mouse passando): era o que deixava o clique de fora chegar ao controle.

## Fora do escopo
- Os achados P3 (desbloqueio do Ninja Experiente gravado na vitória, filtros do Livro Bingo e das Relíquias entre abas, chave do save na doc do UI Lab): issues próprias.
- CSS do fundo da folha de ferramentas (área do Codex).

## Decisões para o usuário
- Nenhuma: são correções do comportamento já aprovado.

## Achados
- P3 em issues: #168 (desbloqueio do Ninja Experiente), #169 (filtros do Registro), #170 (chave do save na doc do UI Lab).
- Sem fragmento em changelog.d: os quatro bugs nasceram no lote da v0.97.0 e nunca chegaram à produção.
