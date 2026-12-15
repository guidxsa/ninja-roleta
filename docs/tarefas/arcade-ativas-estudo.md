---
objetivo: Medir na simulação as variantes A, B e C das ativas do Arcade contra o jogo de hoje e entregar a tabela para o usuário escolher, sem mudar o jogo.
escopo: ["src/core/roleta/battle.ts", "src/data/roleta/kits.ts", "src/data/roleta/balance.ts", "src/data/strings/roleta.ts", "src/data/strings/ptBR.ts", "src/sim/roletaRunner.ts", "src/sim/ativasEstudo.ts", "scripts/sim-origens.ts", "tests/roletaAtivas.test.ts", "docs/base/proposta-habilidades.md", "docs/balanceamento/benchmark.md", "docs/tarefas/arcade-ativas-estudo.md"]
fora: ["prototype/**", "src/core/jornada/**", "src/data/jornada/**", "src/data/roleta/villains.ts", "src/data/roleta/techniques.ts", "src/data/balance.ts", "scripts/check-*.ts", "docs/processo/**", "docs/roleta/**"]
pronto: ["o jogo não muda: npm run sim:origens -- --runs 300 --seed 2 dá o mesmo resultado antes e depois", "npm run sim:origens -- --ativas --runs 300 --seed 2 mostra hoje, A, B e C por origem nos dois caminhos: vitória, rodadas por luta, ativas por luta e vantagem da ativa", "testes com seed das ativas novas e das três formas de limite", "tabela e recomendação na proposta e no PR, sem ajustar nenhum número do jogo", "npm run check verde", "PR para o staging"]
agente: claude
superficie: nenhuma
---

# Estudo das ativas do Arcade (variantes A, B e C)

## Pedido
Depois do desenho aprovado ([proposta](../base/proposta-habilidades.md), item 60 de [decisoes.md](../decisoes.md)): fazer o estudo com simulação das três variantes de ativa do Arcade, sem mexer nos dados do jogo, e trazer a tabela de antes e depois para o usuário escolher.

## Contexto
- O motor do Arcade ainda tem as ativas antigas, com testes (`useActive` em `src/core/roleta/battle.ts`: Esforço, Expansão, Pílulas, Fera, Portões com Forçar, Cópia, Selamento), e o bot sabe usá-las (`chooseActive` em `src/sim/roletaRunner.ts`). Desde a v0.92.0, as origens do sorteio têm `actives: []` e a passiva faz tudo sozinha (`auto`).
- O core recebe tudo por `RoletaData`, então dá para montar as variantes como **dados alternativos só na simulação**, a partir dos dados do jogo, sem alterar `kits.ts` nem os números em uso.

## Plano
1. **Core**: as ativas que ainda não existem, ligadas só por dado: **Rotação** como ativa (os próximos 2 golpes recebidos caem pela metade e devolvem a parte cortada), **Vontade do fundador** (cura e limpa os efeitos), **Esforço em roleta** (+3, +5 ou +7), **Selamento escolhendo a técnica**, **Forçar o portão** sobre os Portões que abrem pelo HP, e as três formas de limite: usos por luta (A e B) e **carga** (C: um medidor que enche ao dar e tomar dano). Com os kits do jogo (sem ativas), nada disso dispara.
2. **Dados**: só os tipos novos em `kits.ts` e um bloco novo em `roletaBalance` com os números de partida, marcado "proposta, sem uso no jogo". Os kits do jogo não mudam.
3. **Simulação**:
   - `src/sim/ativasEstudo.ts` monta as variantes a partir dos dados do jogo. Em cada variante, a parte da passiva que vira ativa sai do automático (Esforço, Expansão, Pílula do clã, Fera, Selamento, Rotação).
   - O bot ganha uma política: **usa bem** ou **nunca usa**.
   - `sim:origens -- --ativas` imprime a tabela.
4. **Testes** com seed: cada ativa nova, os usos por luta (1, e 2 no nível 7), a carga e o jogo de hoje sem ativas.
5. **Relatório**: a tabela e uma recomendação na proposta, o comando no benchmark, e o PR.

| Variante | Ativas | Limite |
|---|---|---|
| Hoje | Nenhuma (passiva automática, v0.100.0) | — |
| A | As do catálogo, sem roleta: Esforço +5 fixo, Pílula do meio fixa, Forçar e Cópia garantidos | 1 uso por luta, 2 no nível 7 |
| B | As do catálogo, em roleta de risco: Esforço +3/+5/+7, Pílulas em roleta, Forçar com chance e dano na falha, Cópia com chance | 1 uso por luta, 2 no nível 7 |
| C | As de A | Carga: pronta quando o medidor enche, sem limite de usos |

**Medidas**, com 300 runs e seed 2, nos dois caminhos, até o fim do 1º ciclo:
- vitória por origem;
- rodadas por luta (média e chefe);
- ativas usadas por luta;
- **vantagem da ativa** (bot que usa bem contra bot que nunca usa).

## Fora do escopo
- Interface: o botão da ativa e o aviso do golpe forte do vilão.
- As técnicas com papel e combinação: mexem em técnicas e dano, e ficam para uma tarefa própria.
- A Jornada.
- O Manto do Jinchuuriki: a simulação por origem não sorteia jinchuuriki, então ele fica para a implementação.
- Qualquer ajuste de número para trazer uma variante à meta: se uma variante sair da meta, o relatório lista as alavancas e o usuário decide.

## Decisões para o usuário
- **Números de partida das ativas novas**, escolhidos por mim e marcados como proposta no relatório: Rotação com 2 golpes, Vontade do fundador com cura de 20%, Forçar com 60% de chance e 10% do HP na falha, e o tamanho do medidor da carga.
- **A escolha da variante**, depois da tabela.

## Achados
- Os três desencontros de docs da conversa anterior seguem anotados em `docs/tarefas/habilidades-comuns.md` e no PR #281, ainda sem issue.
