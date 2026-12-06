---
objetivo: Integrar e verificar o desenho aprovado da Campanha antes da próxima versão.
escopo: ["prototype/jornada/mapTable.ts", "prototype/jornada/index.ts", "prototype/jornada/teamSheet.ts", "prototype/jornada/moveset.ts", "prototype/jornadaHost.ts", "prototype/styles/jornada-run.css", "prototype/styles/jornada-moves.css", "prototype/lab/scenarios/jornadaRun.ts", "src/data/strings/jornada.ts", "tests/campanhaPiloto.test.ts", "docs/visual/run-campanha.md", "docs/visual/componentes/moveset.md", "docs/jornada/run.md", "docs/ui-lab/SCREEN_INVENTORY.md", "docs/ui-lab/ARCHITECTURE.md"]
fora: ["src/core/**", "src/state/**", "prototype/jornada/battle.ts", "prototype/styles/battle.css", "docs/visual/combate.md"]
pronto: ["mapa com legenda interativa e números laterais nas rotas", "coluna compacta, Ficha em janela estável e loja em janela", "recomendações usam saldo e regras atuais, com relíquia em primeiro lugar", "Salvar e dicas legíveis", "contratos, UI Lab e teste de retomada de run conferidos", "npm run check verde"]
agente: codex
superficie: ["run-campanha", "componentes/moveset", "componentes/arvore-talentos"]
aprovado: 2026-12-06
---

# Revisão visual da Campanha

Integrar as soluções aprovadas nos estudos da coluna, da Ficha, da loja e do mapa. Ajustar espaçamento, hierarquia, estados e documentação em desktop, 4K e celular, com revisão do Impeccable.

- A coluna resume HP e chakra e separa as ações do líder das compras. Ficha e loja são janelas. A árvore e o moveset continuam em telas próprias.
- A loja recomenda a relíquia mais cara que cabe no saldo, o tratamento quando alguém está ferido e o treino quando disponível. Relíquias abrem com o detalhe em foco. Tratamento e treino compram pelo atalho e atualizam os valores. Valem as regras e preços atuais.
- O mapa destaca o tipo selecionado na legenda e agrupa o ícone, o texto e a identificação da rota. Os pontos aparecem no mapa e na mesma ação de destino.
- A Ficha tem dimensões estáveis entre membros. Ajustar o foco e o contorno das dicas e centralizar a ação de salvar o moveset.
- Conferir os textos dos talentos e as chaves de salvamento documentadas. Gravar no perfil o desbloqueio do Ninja Experiente na vitória, conforme a regra já registrada.

O combate, a História, as regras, os dados de talentos e o formato dos saves ficam fora desta revisão. A preparação da versão ocorre em PR separado depois da verificação da Campanha.
