---
objetivo: Revisar as cenas e os combates da História do Naruto com as mudanças aprovadas na análise e validar o percurso inteiro na ordem em que se joga.
escopo: ["src/data/jornada/stages.ts", "src/data/jornada/events.ts", "src/data/jornada/campaigns.ts", "src/data/strings/jornada.ts", "src/core/jornada/script.ts", "src/core/jornada/run.ts", "src/core/jornada/data.ts", "src/core/jornada/trail.ts", "src/state/jornadaSave.ts", "prototype/jornada/*.ts", "prototype/lab/scenarios/jornadaRun.ts", "prototype/lab/fixtures/jornada.ts", "tests/jornada*.test.ts", "tests/roteiro.test.ts", "tests/uilab.test.ts", "docs/jornada/cronologia.md", "docs/jornada/historia.md", "docs/jornada/roteiro.md", "docs/jornada/progressao.md", "docs/visual/run-historia.md", "docs/tarefas/historia-revisao-narrativa.md", "changelog.d/historia-revisao-narrativa.md"]
fora: ["public/img/**", "prototype/styles/**", "src/core/roleta/**", "src/data/roleta/**", "src/data/balance.ts", "src/data/jornada/balance.ts", "package.json", "package-lock.json", "CHANGELOG.md", "docs/processo/**", ".github/**"]
pronto: ["Mudanças narrativas e cortes abaixo presentes na versão jogável", "Retomada dos saves mantém a parada equivalente, o progresso e os ganhos", "Validação por parada em sequência, começando por Mizuki e Kakashi, com passagem completa até a volta a Konoha", "npm run check verde e simulação da História antes e depois com 300 partidas e seed 2", "PR para o staging"]
agente: codex
aprovado: 2026-12-13
superficie: ["run-historia", "combate"]
---

# Revisão narrativa da História

## Pedido

Aplicar as mudanças aceitas na análise e, depois, validar cada parte minuciosamente, começando por Mizuki e Kakashi e seguindo até a volta a Konoha.

## Mudanças

1. **Ondas.** Encerrar a luta da ponte com o sacrifício de Haku. Resolver a ameaça dos mercenários na despedida, com Inari, os moradores e os clones. Incorporar a provisão do Esconderijo do Gatō a uma parada próxima.
2. **Exame e invasão.** Incorporar o disfarce dos Ninjas da Grama à abertura de Orochimaru. Ordenar Naruto × Kiba, Hinata × Neji e Lee × Gaara antes do mês de treino, com as escolhas e os efeitos existentes. Retirar a parada de descanso do hospital que interrompe a perseguição na invasão e entregar a provisão em outra parada desse trecho.
3. **Sannin.** Dar contexto a Dan, Nawaki, ao colar e à proposta de Orochimaru nas cenas existentes. Usar o balão comum no terceiro treino. Completar o Rasengan com um clone durante o confronto com Kabuto, mantendo a técnica disponível para concluir a luta mesmo fora do moveset. Mostrar Tsunade protegendo e salvando Naruto e tomando sua decisão. Manter os marcos de nível e talento do treino.
4. **Resgate e Vale.** Mostrar Kakashi interrompendo o duelo no telhado e a reação de Sasuke ao dano no tanque. Retirar o jokenpô do pedido de Sakura. Preservar as despedidas do resgate e converter em passagens as escolhas cujo único efeito era dar um kit, colocando as provisões em contextos equivalentes. No Vale, mostrar Naruto caindo e Sasuke escolhendo poupá-lo. Concluir a partida preservando o fracasso narrativo da missão e a volta a Konoha.

As mudanças usam dados, textos e os componentes de cena existentes. Conferir os saves nas paradas movidas ou removidas, inclusive saves no meio de eventos de várias etapas. Preservar as técnicas, os talentos, os itens já adquiridos e as lutas concluídas. Os números dos inimigos e a meta permanecem os mesmos. Comparar a taxa de conclusão e os pontos de queda antes e depois e apresentar qualquer proposta de balanceamento à parte.

## Validação depois da implementação

Registrar cada parada na ordem jogável com o esperado, o observado, a evidência e o resultado. Em combates, conferir entrada, participantes, gatilhos e limites, condições de encerramento, desfecho e recompensas. Em cenas e treinos, conferir as alternativas, os efeitos, as marcas que reaparecem depois, as provisões e a retomada do save. Conferir a coerência com o mangá e indicar as adaptações intencionais.

1. **Mizuki.** Duas opções do pergaminho, entrada e queda de Iruka, gatilho dos Mil Clones, técnica permanente, formatura e Bandana.
2. **Kakashi.** Time 7, limiares e encerramento da luta pelo tempo, lição e almoço, cura, Laços e Vontade do Fogo.
3. **País das Ondas.** Irmãos Demônio, Tazuna, Zabuza, treino da árvore, Haku na floresta, casa de Tazuna e ponte. Confirmar que o sacrifício encerra a luta e a despedida resolve a ameaça restante.
4. **Exame chunin.** Prova escrita, Orochimaru e a marca, Trio do Som e Trio da Chuva, ordem dos duelos, promessas, leitura da areia, mês de treino e liberações.
5. **Invasão.** Neji, perseguição, transições de Gaara e funeral. Confirmar que a perseguição avança direto e que a provisão continua acessível.
6. **Sannin.** Itachi e Kisame, três treinos, aposta, Kabuto, decisão de Tsunade, Colar e Sasuke no hospital. Confirmar o primeiro Rasengan e o finalizador com e sem o golpe previamente equipado em save antigo.
7. **Resgate e Vale.** Telhado, pedido de Sakura, emboscada, domo, despedidas, Kimimaro, chegada de Gaara, as duas escolhas antes do duelo final e a volta a Konoha. Conferir o resultado da partida e o desfecho da missão.

Primeiro registrar a linha de base. Depois da implementação, testar os casos de fronteira e rodar a validação acima numa partida nova. Usar cenários controlados para cobrir os ramos alternativos e as retomadas que uma partida só não alcança. Entregar a verificação na mesma ordem, com Mizuki e Kakashi na abertura do relatório.

## Entrega

Atualizar a cronologia, as regras afetadas e o fragmento de changelog. Rodar a simulação antes e depois e a verificação completa do repositório. Abrir o PR da branch feature/historia-revisao-narrativa para staging.

## Achados

O Domo do Jirobo durou de 31 a 61 rodadas nos 25 combates do bot que chegaram a ele na amostra de 30 partidas. A revisão de duração ficou na [issue #275](https://github.com/guidxsa/ninja-roleta/issues/275).

## Fora do escopo

Arte nova, trabalho de layout, reformulação geral do combate, personagens ou arcos novos, mudanças em outros modos, rebalanceamento compensatório e publicação em produção.
