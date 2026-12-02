---
objetivo: Os textos que o jogador lê chamam os modos de Arcade, História e Campanha, sem "Caminho Ninja", "Roleta" ou "Jornada" como nome de modo.
escopo: ["src/data/strings/jornada.ts", "src/data/strings/ptBR.ts", "docs/base/perfil.md", "docs/ui-lab/SCREEN_INVENTORY.md", "docs/tarefas/textos-modos.md", "changelog.d/textos-modos.md"]
fora: ["src/core/**", "src/state/**", "src/data/balance*", "prototype/**", "scripts/**"]
pronto: ["npm run check verde", "nenhum texto visível com Caminho Ninja, Roleta ou Jornada como nome de modo (grep nos arquivos de strings)", "fotos do UI Lab do Registro (relíquias e conquistas) em 360 e 1440 px sem o seletor quebrar"]
agente: claude
aprovado: 2026-11-30
superficie: ["menus", "run-campanha", "combate"]
---

# Nomes dos modos nos textos do jogo

## Pedido
"Segue com os textos do jogo." O achado vem da tarefa [contratos-visuais](contratos-visuais.md): os textos misturam "Campanha" e "Caminho Ninja", e o Registro e os botões de perigo ainda dizem "Jornada" e "Roleta".

## Contexto
O glossário está em [docs/visual.md](../visual.md#glossário): os modos são Arcade, História e Campanha. "Roleta" continua valendo quando é o objeto (a roda): "Roleta de itens", "Roleta do encontro" e a dica das pílulas. "Jornada" continua valendo como palavra comum ("a jornada segue"). Os ids, as chaves e o save não mudam: só o texto.

## Plano: trocas

| Onde (chave) | Hoje | Fica |
|---|---|---|
| `jornada.start.completion.generic` | Caminho Ninja | Conclusão da Campanha |
| `jornada.start.infiniteNote` | O modo infinito do Caminho Ninja é só no Ninja Experiente. | O modo infinito da Campanha é só no Ninja Experiente. |
| `jornada.start.progressTitle` | Progresso da Jornada | Progresso |
| `jornada.start.continue` | Continuar a jornada | Continuar |
| título e início da Campanha (`generic.title`, `generic.start`) | Caminho Ninja · Começar o Caminho Ninja | Campanha · Começar a Campanha |
| classes travadas (`generic.locked`) | Vença o Caminho Ninja como Aventureiro… | Vença a Campanha como Aventureiro… |
| talento travado por conta (`states.accountLocked`) | Vença a Jornada para liberar | Libere com uma conquista |
| botão do mapa e da trilha (`abandon`, `abandonConfirm`) | Abandonar jornada · Abandonar a jornada? A run salva será apagada. | Abandonar run · Abandonar a run? A run salva será apagada. |
| linha do relatório (`runRows.progress`) | Jornada | Progresso |
| vitória da Campanha (`runWonGeneric`) | O Caminho Ninja terminou… | A Campanha terminou… |
| vitória e derrota da História (`runWon`, `runLost`) | A Jornada terminou no Vale do Fim… · A Jornada acabou em: | A História terminou no Vale do Fim… · A História acabou em: |
| botão de desistir na luta (`giveUp`, `giveUpDesc`) | Desistir da jornada · Abandona a jornada inteira… | Desistir da run · Abandona a run inteira… |
| categoria das conquistas (`achievements.category`) | Jornada | História e Campanha |
| conquistas da Campanha (`j_genericWin`, `j_unlockUchiha`, `j_unlockHyuuga`, `j_winUchiha`, `j_winHyuuga`, `j_cycle2/3/5`) | Vença o Caminho Ninja… · No modo infinito do Caminho Ninja… | Vença a Campanha… · No modo infinito da Campanha… |
| `ui.saveFailed` | Não deu para salvar a jornada neste aparelho… | Não deu para salvar a partida neste aparelho… |
| tela de erro (`ui.error.text`) | A jornada salva continua guardada; a run do Roleta… | A partida salva da História e da Campanha continua guardada; a run do Arcade… |
| Registro (`relicsIntro`, `relicModes`, `achModes`) | na Jornada e no Roleta · Todas, Jornada, Roleta · Todas, Arcade, Jornada | no Arcade, na História e na Campanha · Todas, Arcade, História e Campanha (nos dois seletores) |
| conquistas do infinito do Arcade (`r_cycle2/3/5`) | No modo infinito do Roleta… | No modo infinito do Arcade… |
| dica do avatar (`ui.desk.avatarTip`) | …e os personagens dos arcos da Jornada. | …e quem lutou com você ou contra você na História e na Campanha. |

Docs que citam esses textos: a tabela de conquistas em `docs/base/perfil.md` e a linha da revelação em `docs/ui-lab/SCREEN_INVENTORY.md`.

Quem joga nota: entra o fragmento `changelog.d/textos-modos.md`.

## Fora do escopo
- Ids, chaves, save, nomes de código e comentários.
- A tela antiga da Jornada (`jornada.entry`), que só existe no UI Lab.
- Os docs de regra em `docs/jornada/` e `docs/roleta/`.

## Decisões para o usuário
- **Rótulo dos seletores do Registro:** "História e Campanha". As conquistas e as relíquias dos dois modos são uma lista só nos dados, e separar em duas abas seria mudança de lógica. Confiro no UI Lab se o seletor cabe no celular.
- **Botões de perigo:** "Abandonar run" e "Desistir da run", como o Arcade já diz ("Abandonar run").

## Achados
- **Ordem dos filtros:** as relíquias mostram "Todas, História e Campanha, Arcade" e as conquistas "Todas, Arcade, História e Campanha". A ordem das relíquias está em `prototype/jornada/relics.ts` (fora do escopo).
- **Doc desatualizado:** `docs/jornada/README.md` ("Perfil e conquistas") ainda diz "categoria Jornada". Entra na tarefa dos nomes antigos em `docs/jornada/` e `docs/roleta/`.
- **Lab com nome antigo:** a tela antiga da Jornada no UI Lab (`jornada.entry`) mantém "Jornada" e "Caminho Ninja" (`start.title`, `start.tagline`), porque não está no jogo.
