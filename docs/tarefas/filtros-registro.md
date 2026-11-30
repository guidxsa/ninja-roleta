---
objetivo: Os filtros de relíquias do Registro seguem a mesma ordem dos de conquistas e da navegação - Todas, Arcade, História e Campanha.
escopo: ["prototype/jornada/relics.ts", "docs/visual/menus.md", "docs/tarefas/filtros-registro.md", "changelog.d/filtros-registro.md"]
fora: ["src/**", "prototype/styles/**", "scripts/**"]
pronto: ["npm run check verde", "UI Lab meta.registry.relics:full em 360 e 1440 px com os filtros na ordem Todas, Arcade, História e Campanha"]
agente: claude
aprovado: 2026-11-30
superficie: ["menus"]
---

# Ordem dos filtros de relíquias no Registro

## Pedido
"Altere a ordem dos filtros." Achado da tarefa [textos-modos](textos-modos.md): nas relíquias, a ordem é "Todas, História e Campanha, Arcade"; nas conquistas e na navegação, é Arcade antes de História e Campanha.

## Plano
1. **`prototype/jornada/relics.ts`:** a lista dos filtros passa de `['all', 'jornada', 'roleta']` para `['all', 'roleta', 'jornada']`. Só a ordem dos botões muda: o filtro escolhido e o conteúdo, não.
2. **`docs/visual/menus.md`** (Registro): a ordem fica escrita, a mesma nos dois seletores.
3. **Changelog:** um fragmento curto.

## Fora do escopo
- O resto do Registro.

## Achados
