---
objetivo: Os docs de regra (docs/jornada, docs/roleta, docs/base e o índice docs/README.md) chamam os modos de Arcade, História e Campanha, como o jogo e o glossário.
escopo: ["docs/jornada/*.md", "docs/roleta/*.md", "docs/base/*.md", "docs/README.md", "docs/tarefas/docs-nomes.md", "src/data/strings/ptBR.ts", "changelog.d/docs-nomes.md", "docs/reserva/README.md"]
fora: ["src/core/**", "src/state/**", "src/data/balance*", "prototype/**", "scripts/**", "tests/**", "AGENTS.md", "docs/processo/**"]
pronto: ["npm run check verde (links e âncoras dos docs incluídos)", "nos arquivos do escopo, Roleta e Caminho Ninja não aparecem como nome de modo, e Jornada só como o sistema comum da História e da Campanha ou nome de código", "nenhuma regra ou número muda: só os nomes"]
agente: claude
aprovado: 2026-11-30
superficie: ["menus", "run-arcade"]
---

# Nomes dos modos nos docs de regra

## Pedido
"Segue com os docs de jornada e roleta." Esta tarefa segue as anteriores: o glossário em [docs/visual.md](../visual.md#glossário), os textos do jogo ([textos-modos](textos-modos.md)) e o `AGENTS.md` (tarefa `harness-superficies`).

## Contexto
- **Ocorrências nos arquivos do escopo:** cerca de 270 (114 "Roleta", 82 "Jornada", 72 "Caminho Ninja").
- **Fora do escopo:** `registro.md`, `decisoes.md`, `balanceamento/` e `ui-lab/` registram decisões e medições de cada versão e ficam com os nomes da época.

## Plano
1. **"Roleta" como modo vira "Arcade".** "Roleta" fica quando é a roda (a roleta de itens, a roleta pré-vilão). O artigo indica o caso: "o Roleta" é o modo, "a roleta" é a roda.
2. **"Caminho Ninja" vira "Campanha"**, com o artigo no feminino ("a Campanha", "da Campanha", "na Campanha").
3. **"Jornada", caso a caso:**
   - quando é um modo, vira o modo certo (História, Campanha, ou "a História e a Campanha");
   - quando é o sistema comum, fica, com um link para o glossário nos índices (`docs/README.md` e `docs/jornada/README.md`);
   - nomes de código (`jornada/`, `jornada_story_v1`) ficam como estão.
4. **"Campanha" no sentido antigo do Arcade** (o ciclo de seis lutas, a "campanha clássica" em `docs/roleta/campanha.md`): vira "run" ou "ciclo", conforme o caso, para não confundir com o modo Campanha. Os nomes de arquivo (`docs/roleta/campanha.md`, `docs/jornada/caminho-ninja.md`) ficam, para não quebrar links, e os títulos mudam.
5. **Textos do Arcade com "campanha"** (aprovado pelo usuário nesta tarefa): "Começar campanha" vira "Começar a run"; as conquistas "Vença a campanha como…" viram "Vença uma run como…"; "A campanha segue" vira "A run segue"; o título da vitória do Arcade, "Campanha concluída!", vira "Run concluída!". Quem joga nota: entra o fragmento `changelog.d/docs-nomes.md`.
6. **Revisão:** cada linha trocada é conferida no diff (concordância e sentido), e o `tests/docs-links.test.ts` confere os links.

## Fora do escopo
- Regras, números, tabelas de balanceamento e o histórico de versões dentro desses docs (as notas "v0.xx" ficam).
- `registro.md`, `decisoes.md`, `balanceamento/`, `ui-lab/` e `reserva/`. Exceção aprovada pelo usuário: em `docs/reserva/README.md` muda só a âncora do link para "Barreiras no Arcade e na Jornada" (`docs/base/fundamentos.md`), que mudou de título. O `docs/registro.md` sempre pode mudar e teve só âncoras de link trocadas.
- Os outros textos do jogo.

## Decisões para o usuário
- **Arquivos fora:** `docs/base/` e o `docs/README.md` entram junto, por serem docs de regra comuns e o índice.

## Achados
- **"Campanha" no Arcade:** o próprio Arcade chama a sua run de "campanha" nos textos do jogo: "Começar campanha", "Vença a campanha como Nara" e outras conquistas por origem, e "A campanha segue" no exame (`src/data/strings/ptBR.ts`). Isso confunde com o modo Campanha. O usuário pediu que a troca entre nesta tarefa (item 5 do plano).
