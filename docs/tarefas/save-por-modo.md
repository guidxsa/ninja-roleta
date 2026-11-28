---
objetivo: A História e a Campanha passam a ter um save cada, e uma run salva de um modo não impede nem apaga a do outro.
escopo: ["src/state/jornadaSave.ts", "src/data/strings/jornada.ts", "prototype/jornada/index.ts", "prototype/registry.ts", "prototype/lab/fixtures/jornada.ts", "prototype/lab/scenarios/jornada.ts", "tests/jornada.test.ts", "tests/jornadaSave.test.ts", "tests/uilab.test.ts", "tests/canal.test.ts", "docs/jornada/run.md", "docs/base/plataforma.md", "docs/ui-lab/**", "changelog.d/save-por-modo.md", "docs/tarefas/save-por-modo.md"]
fora: ["src/core/**", "src/data/**/balance*", "src/sim/**", "scripts/**", "prototype/styles/**", "prototype/roleta/**", "AGENTS.md"]
pronto: ["npm run check verde", "teste: uma run da História e uma da Campanha salvas ao mesmo tempo, cada uma volta na própria tela", "teste: vencer ou perder apaga só o save do próprio modo", "as telas da História e da Campanha sem o aviso de que começar substitui a run do outro modo"]
agente: claude
aprovado: 2026-11-28
---

# Um save por modo

## Pedido
Primeiro PR do redesenho da dificuldade ([decisões](../decisoes.md), item 53). Na avaliação das telas, o usuário confirmou que o save único é um legado da antiga "Jornada": "Separar o save por modo, deve ser um problema legado por conta que anteriormente o modo campanha e história herdavam de um modo Jornada". Ele vem antes porque o infinito do Ninja Experiente pode durar semanas, e hoje começar a História apagaria essa run.

## Contexto
- `src/state/jornadaSave.ts` grava uma chave só, `jornada_run_v1`, com `run.mode` dizendo se é `canon` (História) ou `generic` (Campanha).
- A tela de cada modo (`prototype/jornada/index.ts`, `savedCard`) mostra Continuar e Recomeçar quando o save é dela. Quando o save é do outro modo, avisa que começar o substitui (`otherSaved`).
- O Registro (`prototype/registry.ts`) mostra o Continuar do modo aberto quando o save é dele.
- O staging grava com prefixo (`src/state/canal.ts`), então as chaves novas já ficam separadas da produção sem mudança ali.
- `docs/jornada/run.md#salvamento` e `docs/base/plataforma.md` descrevem o save.

## Plano
1. `jornadaSave.ts`: duas chaves, `jornada_story_v1` e `jornada_path_v1`. `loadJornada(storage, mode)`, `saveJornada` (grava na chave do `run.mode`) e `clearJornada(storage, mode)`. As migrações antigas continuam aplicadas na leitura.
2. Save antigo: `jornada_run_v1` deixa de ser lido. O usuário não tem base de jogadores e não quer migração.
3. `prototype/jornada/index.ts` e `prototype/registry.ts`: cada tela lê o save do próprio modo. Sai o aviso `otherSaved` e a confirmação de substituir a run do outro modo.
4. UI Lab: a fixture e os cenários da Jornada passam o modo, e o cenário "com a run do outro modo salva" passa a mostrar as duas runs.
5. Testes: as duas runs ao mesmo tempo, a vitória ou a derrota que apaga só o save do próprio modo, e os testes atuais ajustados à assinatura nova.
6. Docs (`run.md`, `plataforma.md`, inventário do UI Lab) e fragmento `changelog.d/save-por-modo.md`.

## Fora do escopo
- Os dois caminhos, o infinito, as liberações e qualquer número de balanceamento (PRs seguintes do item 53).
- A limpeza das chaves na v1.0.0 e a remoção das migrações antigas (vêm com a v1.0.0).
- Visual das telas de modo: a remoção do aviso só tira o elemento. O acabamento fica para o PR visual do Codex.
- O histórico de runs (`jornada_runs_v1`), que já separa os modos por registro.

## Decisões para o usuário
- **Save antigo**: sem migração. O usuário disse, em 28/11/2026: "nao precisa se preocupar com os saves antigos. Não tenho uma base de jogadores ainda".
- **Nomes das chaves**: `jornada_story_v1` e `jornada_path_v1`, usando os nomes internos dos dois modos.

## Achados
- `AGENTS.md` (Princípios) e `docs/jornada/proposta-arvore.md` ainda citam `jornada_run_v1`; `docs/visual.md` (Modo História) ainda descreve o aviso da run do outro modo; e o `.jother-saved` de `prototype/styles/shinobi/jornada-modos.css` ficou sem uso. Os quatro estão fora do escopo; issue #128.
