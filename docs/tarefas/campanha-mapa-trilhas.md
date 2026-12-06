---
objetivo: As trilhas do mapa da Campanha ficam limpas. Nenhuma trilha cruza outra e nenhuma volta para trás. Os nós da mesma linha ficam na mesma altura, e as trilhas têm quase o mesmo comprimento. O gerador passa a ligar cada nó só à coluna dele ou às vizinhas, sem cruzar, e a carta desenha os nós numa grade fixa, sem o desvio aleatório.
escopo: ["src/core/jornada/map.ts", "prototype/jornada/mapTable.ts", "prototype/styles/jornada-run.css", "prototype/lab/**", "tests/**", "docs/jornada/run.md", "docs/visual/run-campanha.md", "docs/balanceamento/**", "docs/registro.md", "docs/decisoes.md", "docs/tarefas/campanha-mapa-trilhas.md", "changelog.d/campanha-mapa-trilhas.md"]
fora: ["src/data/balance.ts", "src/data/jornada/**", "src/state/**", "prototype/roleta/**", "prototype/jornada/index.ts", "public/img/**"]
pronto: ["npm run check verde", "teste com 2000 seeds: nenhuma trilha cruza outra entre duas linhas; toda trilha sobe exatamente uma linha; fora do chefe, toda trilha vai para a mesma coluna ou para a vizinha; as regras de antes continuam (3 começos, 2 a 4 nós por linha do meio, 1 ou 2 saídas por nó, todo nó alcançável e com saída, chefe ligado a todos, tipos por linha)", "carta: nós da mesma linha na mesma altura (sem desvio), colunas em passo fixo, e, fora das ligações com o chefe, a trilha mais longa tem no máximo 1,6 vez a mais curta, medido no UI Lab a 390, 1280 e 1920 px", "trilhas sempre subindo, sem curva que desça", "o estilo atual fica: papel do jogo, selos, rota vermelha, escolhas douradas, cabeçalho em chumbo", "save antigo de Campanha (mapa gerado antes) continua abrindo e desenhando", "sim:jornada antes e depois na tabela do resumo; se a meta sair do alvo, parar e propor sem mexer em número", "docs/jornada/run.md#mapa-ramificado e a seção Carta do mapa de run-campanha.md atualizados", "fotos de jornada.map e jornada.map:mid a 360, 390, 1280 e 1920 px"]
agente: claude
superficie: ["run-campanha"]
aprovado: 2026-12-06
---

# Trilhas do mapa sem cruzar, sem voltar e com o mesmo comprimento

## Pedido
O usuário viu o estudo de traçados do Codex (06/12/2026) e fixou o que não quer:
- "linhas atravessando sobre as outras";
- "caminhos para trás";
- "nós de mesmo nível extremamente distantes no sentido vertical um do outro";
- "caminhos de tamanho muito diferentes entre si".

Ele aprovou a estilização e a composição de cores.

## Contexto
- **O cruzamento vem do gerador, não só do desenho** (`src/core/jornada/map.ts`). O `connect` liga cada nó à coluna mais próxima da linha de cima. Quando um nó de cima fica sem entrada, ele ganha uma aresta do nó mais próximo de baixo, que pode estar a 3 colunas de distância e atravessar as outras. Nenhum traçado resolve isso no grafo atual: o estudo do Codex manteve 1 cruzamento em todas as versões.
- **A altura diferente e os comprimentos desiguais vêm do desenho** (`mapCard` em `prototype/jornada/mapTable.ts`): o `nodeJitter` desloca cada nó até ±8% de uma linha na vertical e ±3,5% na horizontal. No PC, a carta é larga e as colunas ficam muito mais afastadas que as linhas. Por isso uma diagonal chega a 4 vezes o comprimento de uma vertical.

## Plano
1. **Gerador** (`map.ts`), sem mudar número nem dado:
   - a linha 0 continua com 3 começos;
   - em cada linha, da esquerda para a direita, cada nó escolhe 1 ou 2 destinos entre a sua coluna e as vizinhas (chance de 2 como hoje). Nenhum destino pode ficar à esquerda do maior destino do nó anterior; dois nós vizinhos podem dividir o mesmo destino;
   - assim nada cruza e toda trilha anda no máximo uma coluna;
   - se a linha de cima ficar com 1 nó só, um nó ganha a segunda saída, para manter de 2 a 4 nós;
   - a penúltima linha liga ao chefe, como hoje.
2. **Testes**: as quatro regras do pedido e as regras de antes, em 2000 seeds.
3. **Desenho** (`mapTable.ts`, com CSS mínimo se preciso):
   - sem o `nodeJitter`;
   - a linha define a altura e a coluna, o passo horizontal;
   - o passo horizontal fica perto do vertical (entre 0,9 e 1,3 vez), com a grade centrada na carta. No PC sobra margem dos lados, onde fica a legenda;
   - as trilhas são retas ou com curva suave, sempre subindo;
   - o chefe fica um pouco mais alto, para as ligações até ele não ficarem desiguais demais.
4. **Simulação**: `sim:jornada` antes e depois, e as seeds do UI Lab refeitas se os cenários mudarem.
5. **Docs**: as regras do mapa em `docs/jornada/run.md`, a seção "Carta do mapa", o registro e o fragmento.

## Fora do escopo
- A textura da legenda: o estudo recomenda chumbo com filete dourado, que é tarefa à parte do Codex (`campanha-legenda-chumbo`), em paralelo, só no CSS da legenda.
- O número de linhas, o de colunas e os pesos dos tipos.
- A Ficha e o baú.

## Decisões para o usuário
- **O mapa muda de forma**: com cada trilha andando no máximo uma coluna, os ramos ficam mais "em faixa", e uma rota não pula de um lado da carta para o outro numa parada só. É a regra do gênero de mapas em nós, e é o que tira os cruzamentos e os caminhos longos.
- **No PC, o mapa fica mais estreito que a carta**, para que a diagonal e a vertical tenham quase o mesmo tamanho. As margens ficam livres, e a legenda vai numa delas.

## Achados
