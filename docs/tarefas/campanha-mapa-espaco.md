---
objetivo: As trilhas do mapa da Campanha ganham espaço e um desenho menos artificial, como na referência do usuário. O mapa passa de 4 para 7 colunas, para os ramos se espalharem pela largura da carta no PC. Os nós ficam mais afastados entre si, com um desvio pequeno e fixo, e a carta do PC rola por dentro e abre no herói. Continua valendo que nada cruza, nada volta, cada linha do meio tem de 2 a 4 nós e os nós da mesma linha ficam praticamente na mesma altura.
escopo: ["src/core/jornada/map.ts", "src/data/jornada/balance.ts", "prototype/jornada/mapTable.ts", "prototype/jornada/index.ts", "prototype/styles/jornada-run.css", "prototype/lab/**", "tests/**", "docs/jornada/run.md", "docs/visual/run-campanha.md", "docs/balanceamento/**", "docs/registro.md", "docs/decisoes.md", "docs/tarefas/campanha-mapa-espaco.md", "changelog.d/campanha-mapa-espaco.md"]
fora: ["src/data/balance.ts", "src/state/**", "prototype/roleta/**", "public/img/**"]
pronto: ["npm run check verde", "gerador com 7 colunas: em 2000 seeds nada cruza, toda trilha sobe uma linha e anda no máximo uma coluna, 3 começos, 2 a 4 nós por linha do meio, 1 ou 2 saídas por nó, tudo alcançável e o chefe ligado a todos (tests/mapaTrilhas.test.ts)", "teste novo: os ramos usam a largura (na maioria dos mapas, os nós ocupam pelo menos 5 das 7 colunas)", "passo entre linhas de pelo menos 64 px no PC e 60 px no celular; passo entre colunas perto do passo entre linhas", "o mapa centrado na carta pelas colunas que ele usa", "desvio fixo por nó de até 10% do passo entre colunas e 6% do passo entre linhas: a diferença de altura dentro de uma linha fica abaixo de 8 px", "fora o chefe, a trilha mais longa tem no máximo 2 vezes a mais curta", "no PC, a carta rola por dentro quando a mesa é baixa e abre com o herói no meio", "save antigo de Campanha (mapa de 4 colunas) continua abrindo e desenhando", "sim:jornada antes e depois na tabela do resumo e check:meta verde; se a meta sair do alvo, parar e propor sem mexer em número", "o estilo, as cores, a legenda e o resto da tela não mudam", "fotos de jornada.map e jornada.map:mid a 360, 390, 1280 e 1920 px"]
agente: claude
superficie: ["run-campanha"]
aprovado: 2026-12-06
---

# Espaço e desenho das trilhas do mapa

## Pedido
O usuário viu as trilhas da tarefa campanha-mapa-trilhas e mostrou de novo o mapa de referência (06/12/2026): "preste atenção somente na questão dos caminhos. Corrija apenas levando isso em conta. O resto me satisfez." O que ele apontou na referência:
- nenhuma trilha cruza outra;
- o espaçamento tem um certo padrão;
- "ainda assim não parecem todas coladas uma nas outras artificialmente".

Depois das primeiras fotos: "a versão de celular parece boa, a de pc deveria explorar mais o espaçamento". Entre três opções (linhas maiores, colunas mais largas e 7 colunas), escolheu a de 7 colunas: "Siga com a C".

## Contexto
- A grade da tarefa anterior deixou os nós rígidos e apertados: 39 a 41 px entre centros a 1280 px, linhas retas e um aspecto de diagrama.
- Com 4 colunas, o mapa ocupa uma faixa de uns 300 px numa carta de uns 1200 px. Alargar só o desenho estica as diagonais e deixa as trilhas desiguais, contra o pedido da tarefa anterior.
- Com 7 colunas, o mapa ocupa uns 600 px a 1920. As linhas do meio continuam com no máximo 4 nós: o gerador corta a segunda saída quando ela passaria disso.
- O mapa é salvo na run com o número de colunas dele, então um save antigo continua com 4.

## Plano
1. Gerador (`map.ts`) e dados (`cols: 7` em `src/data/jornada/balance.ts`): a segunda saída de um nó só abre se a linha de cima continuar com no máximo 4 nós.
2. Testes: as regras de antes com 7 colunas e um teste novo de que os ramos usam a largura.
3. Desenho (`mapTable.ts`):
   - passo entre colunas perto do passo entre linhas;
   - desvio fixo por nó (um hash do id), de até 10% do passo entre colunas e 6% do passo entre linhas;
   - o mapa centrado pelas colunas que ele usa.
4. CSS: passo mínimo de 64 px no PC e de 60 px no celular; no PC, a carta rola por dentro.
5. O herói fica no meio da carta ao abrir (`centerHero`, chamado no `mapScreen`).
6. Simulação e check:meta, docs, registro e fragmento.

## Simulação (sim:jornada, vitória do bot, antes → depois)
| Classe | Aventureiro, seed 2 (300) | Experiente, seed 2 (300) | Aventureiro, seed 3 (600) | Experiente, seed 3 (600) |
|---|---|---|---|---|
| Comum | 81 → 78% | 48 → 44% | 76 → 78% | 53 → 48% |
| Prodígio | 74 → 74% | 52 → 45% | 75 → 74% | 50 → 51% |
| Uchiha | 69 → 68% | 46 → 42% | 71 → 67% | 46 → 47% |
| Hyuuga | 80 → 82% | 48 → 51% | 81 → 83% | 51 → 48% |

check:meta com 7 colunas: Jornada 76% Aventureiro e 46% Experiente, ok.

## Fora do escopo
- O estilo, as cores, a legenda e o cabeçalho.
- O número de linhas e os pesos dos tipos de nó.

## Decisões para o usuário
- **O mapa passa de 4 para 7 colunas**, também no celular: lá os nós ficam mais perto (cerca de 43 px entre centros), e o mapa ganha mais ramos.
- O limite da trilha mais longa passa de 1,6 para 2 vezes a mais curta. É o preço do desvio e das colunas mais largas. A medida no UI Lab ficou entre 1,84 e 1,92.
- A carta do PC passa a rolar por dentro quando a mesa é baixa. A 1280 × 800 o mapa não cabe inteiro, e a carta abre centrada no herói.

## Achados
