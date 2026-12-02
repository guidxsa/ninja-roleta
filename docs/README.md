# Docs

O design do jogo. Os números de balanceamento vivem em `src/data/` (`balance` e afins); os docs devem bater com eles.

- **[base/](base/)**: regras comuns aos três modos (Arcade, História e Campanha); `roleta/` e `jornada/` descrevem só o que muda. Os nomes estão no [glossário](visual.md#glossário).
- **[roleta/](roleta/)**: o que é só do modo Arcade (combate enxuto desde a v0.45.0).
- **[reserva/](reserva/README.md)**: o combate clássico, guardado para a História e a Campanha.
- **[jornada/](jornada/README.md)**: a História e a Campanha (o sistema comum, chamado Jornada no código).

| Arquivo | Conteúdo |
|---|---|
| [decisoes.md](decisoes.md) | Decisões em aberto: o que espera o usuário |
| [visual.md](visual.md) | Direção visual: a Base (glossário, princípios, materiais, tipografia, movimento, arte e faixas de tela) e o índice dos contratos de superfície em [visual/](visual/) (Menus, runs de cada modo, Combate e componentes) |
| [registro.md](registro.md) | Histórico das decisões e simulações por versão (consulta) |
| [balanceamento/diagnostico.md](balanceamento/diagnostico.md) | Diagnóstico de balanceamento (Etapa 1, v0.77.0): problemas, evidências e recomendações por prioridade |
| [balanceamento/diagnostico-2.md](balanceamento/diagnostico-2.md) | Diagnóstico 2 (v0.87.0): o mesmo levantamento depois do balanceamento aprovado, com o que melhorou e o que continua |
| [balanceamento/benchmark.md](balanceamento/benchmark.md) | Cenários de referência, indicadores, comandos de auditoria e linha de base |
| [base/fundamentos.md](base/fundamentos.md) | Status, roleta, restauração, iniciativa, acerto, dano, elementos, chakra, Vontade do Fogo |
| [base/origens.md](base/origens.md) | Sorteio de origem, status iniciais, linhagens, habilidades, jinchuuriki |
| [base/tecnicas.md](base/tecnicas.md) | Ficha padrão, ações universais, catálogo de técnicas |
| [base/efeitos.md](base/efeitos.md) | Efeitos negativos e efeitos de genjutsu |
| [base/viloes.md](base/viloes.md) | Fichas, passivas e comportamentos dos vilões |
| [base/progressao.md](base/progressao.md) | XP, níveis, estágios de status, marcos |
| [base/perfil.md](base/perfil.md) | Perfil local: conquistas, Livro Bingo e estatísticas por origem |
| [base/plataforma.md](base/plataforma.md) | Offline e instalação (PWA), acessibilidade, o que acontece quando algo falha |
| [roleta/run.md](roleta/run.md) | Run do Arcade: ciclo por categoria, modo infinito, eventos, recompensa, itens e relíquias |
| [roleta/combate.md](roleta/combate.md) | Combate enxuto do Arcade: turno, esquiva, efeitos, técnicas e kits |
| [reserva/README.md](reserva/README.md) | O que ficou guardado do combate clássico e onde está escrito |
| [roleta/campanha.md](roleta/campanha.md) | Ciclo do Arcade: ordem, eventos, encontros, invocações, exame, caminhos, histórico |
| [roleta/itens.md](roleta/itens.md) | Itens, bolsa e roleta de recompensa |
| [jornada/README.md](jornada/README.md) | Visão geral, pilares, tipos de run, simulação, ordem de construção, pendências |
| [jornada/historia.md](jornada/historia.md) | História: estágios, paradas, quem luta, vitórias especiais, eventos |
| [jornada/run.md](jornada/run.md) | Tipos de run, paradas, eventos e minijogos, caminhos, salvamento, mapa ramificado |
| [jornada/combate.md](jornada/combate.md) | Combate de equipe, ordem, ações, efeitos, levantar, bolsa, moveset, interface |
| [jornada/personagens.md](jornada/personagens.md) | Fichas, técnicas e comportamento dos aliados |
| [jornada/inimigos.md](jornada/inimigos.md) | Fichas e técnicas dos inimigos |
| [jornada/talentos.md](jornada/talentos.md) | Árvores de talentos (Naruto, Comum, prodígio, Uchiha, Hyuuga) |
| [jornada/progressao.md](jornada/progressao.md) | XP, nível, recompensas, entre lutas |
| [jornada/reliquias.md](jornada/reliquias.md) | Relíquias: tiers, de onde vêm, catálogo |
| [jornada/caminho-ninja.md](jornada/caminho-ninja.md) | Campanha: estrutura, pools por estágio, chefes, eventos |
| [jornada/classes.md](jornada/classes.md) | Classes, sorteio do elemento, desbloqueios, ativas, suportes genéricos |
