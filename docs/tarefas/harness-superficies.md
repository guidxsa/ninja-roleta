---
objetivo: Ligar cada contrato de tarefa ao contrato visual de superfície que ela segue (campo superficie:), com conferência no check:escopo e nos fluxos de visual e revisão.
escopo: ["AGENTS.md", "docs/processo/tarefa-modelo.md", "docs/processo/delegacao.md", "docs/processo/revisao.md", ".claude/skills/revisar-visual/SKILL.md", ".github/pull_request_template.md", "scripts/check-escopo.ts", "tests/checkEscopo.test.ts", "docs/visual.md", "docs/tarefas/harness-superficies.md"]
fora: ["prototype/**", "src/**", "public/**"]
pronto: ["npm run check verde", "testes novos do check:escopo para o campo superficie (válido, inválido, ausente com interface no diff)", "contrato desta tarefa com o próprio campo superficie"]
agente: claude
aprovado: 2026-11-30
superficie: nenhuma
---

# Campo superficie no contrato de tarefa

## Pedido
O usuário aprovou a divisão da direção visual em contratos por superfície ([contratos-visuais](contratos-visuais.md), PR #141) e o campo `superficie:`, que liga cada tarefa ao contrato visual que ela segue: "sim, segue com o campo superficie". É uma tarefa de processo, numa branch `feature/harness-*`, e o merge é do usuário.

## Contexto
- **Contratos de superfície:** estão em `docs/visual/` (`menus`, `run-arcade`, `run-historia`, `run-campanha`, `combate`, `componentes/roleta`, `componentes/arvore-talentos`, `componentes/moveset`, `componentes/livro-bingo`, `componentes/minigames`), e a Base é o `docs/visual.md`.
- **`check:escopo`:** já lê o frontmatter do contrato (`parseContrato`) e já avisa sobre a área do agente.

## Plano
1. **Campo `superficie:` no modelo** (`docs/processo/tarefa-modelo.md`):
   - uma lista com os nomes dos contratos, sem `.md` e a partir de `docs/visual/` (por exemplo `["menus", "componentes/roleta"]`), ou `base` para o `docs/visual.md`;
   - `nenhuma` quando a tarefa não mexe em interface (core, balanceamento, processo);
   - um texto curto sobre o uso: a tarefa segue o contrato visual e, se mudar a superfície, atualiza o contrato no mesmo commit.
2. **`scripts/check-escopo.ts`:**
   - **Erro:** um nome em `superficie` que não existe em `docs/visual/`.
   - **Aviso:** o diff mexe em interface (`prototype/**` fora de `prototype/lab/**`, ou `public/img/**`) e o contrato não tem `superficie`, ou tem `nenhuma`.
   - Os nomes válidos vêm da lista de arquivos de `docs/visual/`, passada para a função (que continua pura).
   - Testes em `tests/checkEscopo.test.ts`.
3. **`AGENTS.md`:**
   - **Escopo:** o contrato diz a superfície.
   - **Interface:** a direção está na Base e nos contratos de superfície.
   - **Revisão:** confere também o contrato da superfície.
4. **Processo e skill:**
   - **`docs/processo/delegacao.md`:** o briefing visual cita a superfície.
   - **`docs/processo/revisao.md`:** quem revisa confere o PR contra o contrato da superfície.
   - **Skill `revisar-visual`:** confere as fotos contra o contrato da superfície, e não só contra o `docs/visual.md`.
   - **Modelo de PR:** uma linha "Superfície".
5. **`docs/visual.md`:** uma frase dizendo que o contrato de tarefa aponta a superfície no campo `superficie:`.
6. **Nomes dos modos no `AGENTS.md`** (aprovado pelo usuário nesta tarefa): Arcade, História e Campanha no lugar de Roleta, Jornada como modo e Caminho Ninja. "Jornada" fica como o sistema comum da História e da Campanha e nos nomes de código.

## Fora do escopo
- Mudar os contratos de superfície em si.
- Os textos do jogo.
- Os nomes antigos em `docs/jornada/` e `docs/roleta/`, que ficam para outra tarefa.

## Decisões para o usuário
- **Aviso, não erro:** a falta de `superficie` só avisa. Só um nome que não existe dá erro, para não travar o loop das issues, cujo contrato é gerado da issue.
- **Nomes dos modos no `AGENTS.md`:** o usuário pediu que a troca entre nesta tarefa.

## Achados
