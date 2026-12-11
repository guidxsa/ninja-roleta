---
objetivo: Corrigir os seis achados da revisão de IA da v0.99.0 e a issue 243, todos de informação errada nas telas da Campanha e na Ficha da História.
escopo: ["prototype/jornada/index.ts", "prototype/jornada/teamSheet.ts", "prototype/lab/scenarios/jornadaRun.ts", "src/data/strings/jornada.ts", "tests/campanhaRecompensa.test.ts", "tests/campanhaPiloto.test.ts", "docs/visual/run-campanha.md", "docs/registro.md", "docs/tarefas/campanha-achados.md", "changelog.d/campanha-achados.md"]
fora: ["src/core/**", "src/state/**", "src/data/jornada/**"]
pronto: ["npm run check verde", "relatório: a rota inclui o nó da queda (em vermelho) e o chefe da vitória", "descanso e evento: com o corte de pontos do Ninja Experiente ativo, a tela diz o corte e não promete o ponto", "vitória: os pontos ganhos ao subir de nível aparecem", "nova tentativa: a equipe mostra o HP com que recomeça", "Ficha da História: o ramo só fica completo com o talento final", "cenários com medalhão escolhido prontos antes da foto"]
agente: claude
superficie: ["run-campanha"]
aprovado: 2026-12-10
---

# Achados da revisão da v0.99.0

## Pedido
"Faça um patch de análise de todas as issues. A ideia é de resolver todas possíveis" e "resolva os que podem ser resolvidos que você indicou". A revisão de IA do lote chegou depois do merge da v0.99.0.

## Fora do escopo
- A regra do corte de pontos (`src/core`): só a informação na tela muda.

## Achados
