---
objetivo: Corrigir os achados da revisão local do Codex sobre o Registro em janela (PR #119), todos sem decisão de design.
escopo: ["prototype/registry.ts", "prototype/dom.ts", "prototype/jornada/minigamesTimed.ts", "prototype/jornada/index.ts", "prototype/jornada/host.ts", "prototype/jornadaHost.ts", "prototype/roleta/run.ts", "prototype/roleta/session.ts", "tests/settings-lastmode.test.ts", "docs/base/perfil.md", "changelog.d/registro-ajustes.md", "docs/tarefas/registro-ajustes.md"]
fora: ["src/**", "prototype/styles/**", "public/img/**"]
pronto: ["npm run check verde", "teste do último modo nas preferências", "UI Lab: Livro Bingo depois de trocar de aba abre uma ficha só; filtros mantêm o foco"]
agente: claude
aprovado: 2026-11-28
---

# Ajustes do Registro em janela

## Pedido
"Faça a verificação com o Codex [...] e tem autonomia de autocorreção, autofix dos problemas de natureza sem decisão" (usuário, 28/11/2026). A revisão local (`codex review --commit bb8355a`) achou os pontos abaixo.

## Contexto
Achados da revisão (P2 e P3), com a correção de cada um:
1. **Fichas duplicadas (P2).** Voltar ao Livro Bingo somava um ouvinte de clique por visita, porque o corpo era reaproveitado. Cada troca agora monta um corpo novo.
2. **Minijogo de tempo correndo com a janela aberta (P2).** No `runTicks`, o relógio para enquanto uma janela que não contém o minijogo está aberta e volta de onde estava.
3. **Jornada não terminada não contava como último modo (P2).** As preferências ganham `lastMode`, gravado ao girar no Arcade e ao começar ou retomar uma Jornada (`host.played`). O histórico de runs fica como reserva para quem ainda não tem o campo.
4. **Filtros misturados (P3).** O Livro Bingo, as Relíquias e as Conquistas começam no modo do contexto, e o do Histórico não muda o das outras seções.
5. **Foco do teclado ao trocar filtro (P3).** Os seletores só são montados ao trocar de seção; ao trocar o filtro, só o `aria-pressed` muda.
6. **Foco ao fechar (P3).** Se quem abriu sumiu de vista (o botão do cabeçalho recolhe), o foco volta pela alça do cabeçalho (`.top-grip`).
7. **Rolagem da tela de trás (P3).** É CSS: vai para o acabamento do Codex (`registro-janela-visual`), que já mexe no `profile.css`.

## Fora do escopo
- O item 7 (CSS), no acabamento do Codex.

## Decisões para o usuário
- Nenhuma: são correções do comportamento já aprovado.

## Achados
- Nenhum.
