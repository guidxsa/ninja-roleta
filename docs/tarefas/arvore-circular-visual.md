---
objetivo: Acabamento da árvore em círculo do Comum na linguagem do estudo da Campanha (chumbo, traço dourado, selos em losango), no celular e no desktop, e tirar o CSS morto do rascunho.
escopo: ["prototype/styles/**", "prototype/lab/**", "docs/visual/componentes/arvore-talentos.md", "docs/tarefas/arvore-circular-visual.md", "changelog.d/arvore-circular-visual.md"]
fora: ["src/**", "prototype/jornada/**", "prototype/roleta/**", "tests/**", "public/img/**"]
pronto: ["npm run check verde", "fotos do UI Lab (jornada.talents:raizes, :raizes-centro, :raizes-inicio e jornada.talents:uchiha) em 360, 390, 768, 1024, 1280 e 1440 px, com e sem movimento, sem rolagem horizontal nem erro no console", "estados legíveis: aprendido em ouro, dá para aprender em vermelho, próximo passo em contorno, névoa, caminho fechado", "pontos de talento legíveis (contraste AA)", "CSS do rascunho (.jt-draft, .jt-core) removido (issue #218)", "ids, data-* e classes do TS sem mudança"]
agente: codex
superficie: ["componentes/arvore-talentos"]
aprovado: 2026-12-05
---

# Árvore em círculo (acabamento)

## Pedido
O usuário escolheu, no estudo da run da Campanha, a árvore em chumbo com traço dourado e pediu para ver as telas finalizadas pelo Codex.

## Briefing visual
- **Seguir**: `docs/visual.md` (Base: chumbo, filete dourado, losango como forma da Campanha) e `docs/visual/componentes/arvore-talentos.md`. Referências: [estudo v2](https://claude.ai/artifact/Y3zCLwBdWFAH7Z9a6RhME9) (seção "Árvore em raízes") e o [protótipo por classe](https://claude.ai/artifact/U87UAquHYTfHJ4NsnyJmq6).
- **Arquivos**: `prototype/styles/jornada-tree.css` (e `shinobi/mapa-arvore.css`, onde ficam os temas).
- **O que fazer**: mesa de chumbo com anéis dourados discretos; selos em losango por estado; o avançado com aro duplo; encontro, confluência e centro maiores; rota sugerida em tracejado vermelho; mapa pequeno e botões de zoom e centralizar em placa de chumbo; detalhe em placa chanfrada à direita (desktop) e em gaveta no pé (celular), com Pede e Abre e o Aprender preso no pé; tema da classe só no traço e no símbolo do centro.
- **Não mudar**: `data-node`, `data-zoom`, `data-center`, `data-route`, `data-learn`, `data-tab`, `data-branch`, `.jt-root`, `.jt-mini`, `.jt-detail`, `st-*`, `is-route`.
- **Cenários**: `jornada.talents:raizes`, `jornada.talents:raizes-centro`, `jornada.talents:raizes-inicio`; e `jornada.talents:uchiha` para conferir que a tela de abas não quebrou.

## Fora do escopo
TS das telas, regra, outras classes em raízes.

## Achados
