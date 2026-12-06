---
objetivo: Corrigir as divergências verificadas na revisão da v0.99.0.
escopo: ["prototype/jornada/rootTreeScreen.ts", "prototype/lab/scenarios/jornadaRun.ts", "src/state/jornadaSave.ts", "src/data/strings/jornada.ts", "tests/raizes.test.ts", "tests/jornada.test.ts", "docs/visual/componentes/arvore-talentos.md", "docs/visual/run-historia.md", "docs/jornada/talentos.md", "docs/jornada/proposta-arvore.md"]
fora: ["src/core/**", "src/data/jornada/**", "prototype/jornada/battle.ts", "prototype/styles/battle.css"]
pronto: ["rota recomendada abre a ficha inclusive na névoa", "save do rascunho preserva técnicas compradas", "textos e conclusão da medição batem com os dados", "testes anteriores de combate seguem passando", "npm run check verde"]
agente: codex
superficie: ["componentes/arvore-talentos"]
---

# Consistência da Campanha para a v0.99.0

O cartão da rota sugerida abre a ficha do alvo e mantém a névoa no mapa. A migração trata técnicas concedidas pelos núcleos removidos e mantém as compradas normalmente. Os textos mostram os números registrados no jogo e a conclusão da medição identifica as classes fora da faixa na amostra.

Restaurar as verificações de combate que eram independentes do rascunho. O código e as regras do combate e o balanceamento ficam fora.
