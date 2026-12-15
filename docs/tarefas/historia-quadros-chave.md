---
objetivo: Exibir quadros ilustrados nos momentos-chave da História, com um exemplo em batalha e outro em evento.
escopo: ["src/core/jornada/script.ts", "src/core/jornada/types.ts", "src/data/jornada/stages.ts", "src/data/jornada/events.ts", "src/data/strings/jornada.ts", "prototype/jornada/battle.ts", "prototype/styles/jornada-scene.css", "prototype/lab/scenarios/jornadaRun.ts", "tests/roteiro.test.ts", "tests/jornadaCenas.test.ts", "public/img/cenas/historia/iruka-shuriken.webp", "public/img/cenas/historia/ponte-vazia.webp", "public/img/cenas/historia/LEIAME.md", "docs/jornada/roteiro.md", "docs/jornada/historia.md", "docs/visual/combate.md", "docs/visual/run-historia.md"]
fora: ["src/sim/**", "src/state/**", "src/data/jornada/balance.ts", "prototype/roleta/**"]
pronto: ["Iruka aparece no gatilho existente e o jogador volta à mesma luta", "A ponte vazia aparece no quadro de abertura do Adeus ao Haku e ao Zabuza", "Falas comuns e eventos existentes preservam seu fluxo", "npm run check e comparação da simulação Jornada", "Prévia local no celular e no desktop"]
agente: codex
aprovado: 2026-12-11
superficie: ["combate", "run-historia"]
---

# Quadros em momentos-chave da História

## Pedido

Mostrar cenas ilustradas em pontos importantes da batalha ou dos eventos e preparar artes e texto para outros momentos.

## Batalha piloto

Aproveitar o corte de quadro da fala, com uma referência opcional à arte nos dados do roteiro. Durante a luta contra Mizuki, associar a arte de Iruka se jogando na frente da shuriken à fala de Iruka no gatilho existente, antes da resposta de Naruto. Manter uma fala no registro, um quadro para avançar e retomar a mesma batalha no ponto da sequência. Preservar toque, Enter, Espaço e avanço no modo Instantâneo. Na falta da imagem, exibir o corte de fala atual.

A fala de Iruka já existe e pode acompanhar a arte. Descrição da imagem para acessibilidade: “Iruka protege Naruto com o corpo e é atingido pela shuriken de Mizuki.”

## Evento piloto

Usar a arte da ponte vazia no quadro de abertura já existente de “Adeus ao Haku e ao Zabuza”. A cena principal continua com a imagem da ponte na neve e as escolhas já disponíveis. Rascunho para a abertura: “O vento passa pela ponte. Por um instante, ninguém fala.”

## Limites e verificação

O roteiro continua declarativo. A imagem acompanha um gatilho existente e não consome turno, altera dano, concede prêmio ou cria uma parada. Conferir a ordem da sequência da luta, o fallback de arte, os quadros com menos movimento e a abertura do evento. Comparar a simulação da Jornada antes e depois com a mesma semente.

As próximas artes ficam na galeria de referência com sugestões de contexto. A seleção de novos quadros e falas será feita após a revisão dos pilotos. O usuário autorizou o Codex a implementar estes pilotos nesta tarefa após a expiração da sessão do Claude Code.

Entrega local para revisão antes de qualquer envio.
