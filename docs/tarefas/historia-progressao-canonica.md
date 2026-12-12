---
objetivo: Condicionar a progressão da História aos marcos do roteiro e retirar a economia desse modo.
escopo: ["src/core/jornada/run.ts", "src/core/jornada/data.ts", "src/core/jornada/events.ts", "src/data/jornada/balance.ts", "src/data/jornada/campaigns.ts", "src/data/jornada/stages.ts", "src/data/jornada/events.ts", "src/data/jornada/relics.ts", "src/data/strings/jornada.ts", "src/state/jornadaSave.ts", "prototype/jornada/**", "prototype/lab/scenarios/jornadaRun.ts", "scripts/sim-jornada.ts", "tests/jornada*.test.ts", "tests/balanceamento.test.ts", "tests/roteiro.test.ts", "tests/uilab.test.ts", "prototype/lab/fixtures/jornada.ts", "docs/jornada/**", "docs/visual/run-historia.md"]
fora: ["src/core/roleta/**", "src/data/roleta/**", "public/img/**", "prototype/styles/**", "docs/processo/**"]
pronto: ["Os 11 capítulos têm marcos com ganhos únicos e técnicas essenciais garantidas", "A História funciona sem compras, ryō ou XP por luta", "A equipe restaura HP e chakra ao concluir um combate; as novas tentativas seguem a Vontade do Fogo", "Partidas existentes retomam a parada e conservam o progresso adquirido", "A simulação joga com as mesmas regras da interface e compara 300 runs com seed 2", "npm run check verde e prévia jogável local antes de qualquer push"]
agente: codex
superficie: ["run-historia"]
aprovado: 2026-12-12
---

# Progressão da História pelo roteiro

## Pedido

Levar a História para um fluxo narrativo em que a evolução vem dos momentos canônicos e a preparação usa o que a equipe encontra ou aprende na missão.

O usuário autorizou o Codex a implementar o piloto em 12/12/2026.

## Contexto

A cronologia, os roteiros de combate e os marcos de técnicas já estão disponíveis no modo Naruto. A loja, o XP e o ryō hoje são compartilhados com a Campanha. A trilha narrativa e a árvore em raízes já têm prévias locais próprias.

## Plano

1. Definir nos dados os marcos de progressão e os efeitos de eventos e tesouros com base no texto de regras que acompanha este contrato. Os valores de nível e pontos serão avaliados no piloto.
2. Aplicar progressão e cura ao avançar nas paradas da História. Ajustar as recompensas, a Bolsa e a interface de progresso da História ao modelo sem economia.
3. Testar a retomada de saves, a lição do sino, as tentativas da Vontade do Fogo, as etapas com minijogo e a liberação do Rasengan antes de Kabuto. Conferir que as regras da Campanha continuam operando pelos seus próprios dados.
4. Comparar a simulação com a linha de base, atualizar os docs e preparar a prévia local. A revisão antecede o staging.

## Limites do piloto

Os quatro arcos, as 50 paradas, a ordem da trama e as condições dos confrontos servem de base. O piloto usa a apresentação da prancha já revisada e a árvore aprovada na prévia. Composição e artes terão suas próprias entregas.

