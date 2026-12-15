---
objetivo: Encaixar na História as seis artes aprovadas que ainda não aparecem no jogo.
escopo: ["src/data/jornada/events.ts", "src/data/jornada/stages.ts", "src/data/strings/jornada.ts", "prototype/lab/scenarios/jornadaRun.ts", "public/img/cenas/historia/extra-itachi-sasuke.webp", "public/img/cenas/historia/extra-jiraiya-tsunade.webp", "public/img/cenas/historia/extra-kakashi-sasuke.webp", "public/img/cenas/historia/extra-sasuke-arvore.webp", "public/img/cenas/historia/extra-shikamaru-temari.webp", "public/img/cenas/historia/LEIAME.md", "public/img/jornada/hiruzen.webp", "public/img/retratos.json", "docs/jornada/historia.md", "docs/visual/run-historia.md", "tests/jornadaCenas.test.ts"]
fora: ["src/core/**", "src/state/**", "src/sim/**", "prototype/styles/**", "prototype/jornada/**"]
pronto: ["As seis artes aparecem na História com narração curta", "Os quadros extras abrem pela prancha depois da parada correspondente", "Os quadros de abertura precedem as mesmas escolhas", "npm run check verde e prévia local dos seis encaixes"]
agente: codex
aprovado: 2026-12-12
superficie: ["run-historia"]
---

# As seis artes restantes da História

## Quadros na sequência principal

| Arte | Encaixe | Narração proposta |
|---|---|---|
| Itachi e Sasuke | Abertura de “Itachi e Kisame” | Jiraiya saiu. No corredor da pousada, Sasuke dá de cara com o irmão. |
| Jiraiya e Tsunade | Abertura de “A Tsunade” | Em Tanzaku, você e Jiraiya encontram Tsunade à mesa de uma taverna. |
| Retrato de Hiruzen | Segundo quadro de “O funeral do Terceiro” | A chuva não para. À frente da fila, está o retrato do Terceiro. |

## Quadros extras da prancha

| Arte | Disponível depois de | Narração proposta |
|---|---|---|
| Naruto e Sasuke depois do treino | Subir na árvore | Na volta, Naruto e Sasuke se apoiam um no ombro do outro. |
| Kakashi e Sasuke | O mês de treino | Enquanto Naruto aprende a invocar sapos, Kakashi ensina o Chidori a Sasuke. |
| Shikamaru e Temari | Naruto × Neji | Temari abre o leque. Shikamaru observa por onde a sombra pode alcançá-la. |

## Limites e verificação

Usar os quadros de abertura e extras que a História já tem. As paradas, escolhas, recompensas e regras de combate continuam como estão. O retrato aprovado de Hiruzen usa a exportação quadrada do jogo, a partir do PNG de `final3/`. O UI Lab terá entradas para a revisão de todos os encaixes. A entrega fica local para revisão antes de qualquer envio.

O usuário aprovou os seis encaixes e autorizou o Codex a implementá-los nesta tarefa.
