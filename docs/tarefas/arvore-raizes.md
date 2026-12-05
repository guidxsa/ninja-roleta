---
objetivo: A árvore de talentos do Comum, na Campanha, vira a árvore em raízes (seis raízes abertas, cada ramo até o avançado, encontros, confluências e centro), sem núcleo e sem rascunho.
escopo: ["src/data/jornada/talents.ts", "src/data/jornada/balance.ts", "src/data/strings/jornada.ts", "src/core/jornada/talents.ts", "src/core/jornada/draft.ts", "src/core/jornada/run.ts", "src/core/jornada/data.ts", "src/state/**", "src/sim/**", "scripts/sim-jornada.ts", "prototype/jornada/talentTree.ts", "prototype/jornada/index.ts", "prototype/lab/fixtures/jornada.ts", "prototype/lab/scenarios/jornadaRun.ts", "tests/**", "docs/jornada/**", "docs/visual/componentes/arvore-talentos.md", "docs/balanceamento/**", "docs/tarefas/arvore-raizes.md", "changelog.d/arvore-raizes.md"]
fora: ["src/data/balance.ts", "src/core/roleta/**", "src/data/roleta/**", "prototype/styles/**", "prototype/roleta/**"]
pronto: ["npm run check verde", "teste que reproduz a árvore em raízes do Comum (raízes abertas, encontro pede os dois avançados, confluência pede dois encontros, centro pede duas confluências)", "sim:jornada do Comum antes e depois no resumo, sem compensar número sozinho", "save antigo com rascunho carrega e segue na árvore nova"]
agente: claude
superficie: ["componentes/arvore-talentos"]
aprovado: 2026-12-05
---

# Árvore em raízes do Comum

## Pedido
Depois de quatro estudos (o último: [protótipo por classe](https://claude.ai/artifact/U87UAquHYTfHJ4NsnyJmq6)), o usuário aprovou a proposta A, a árvore invertida: "partia de inícios distintos e a progressão nos talentos ia chegando em lugares comuns". Não quer mais o núcleo e o sorteio ("mal executado e replicável"). Interseção é "um próprio talento a ser desbloqueado que precisa de 2 ou mais talentos avançados". Esta tarefa faz a regra, começando pelo Comum ("Sim, começa").

## Contexto
- Regras atuais: [docs/jornada/talentos.md](../jornada/talentos.md) (Rascunho e Comum) e [proposta-arvore.md](../jornada/proposta-arvore.md). Itens 41 e 45 de [decisoes.md](../decisoes.md): a árvore nova vem antes do rebalanceamento e deve absorver os ramos dominantes.
- Dados: `src/data/jornada/talents.ts` (Comum: núcleo, raiz, bifurcação, meio, um nó a mais, final; 6 combinações e 3 assinaturas). Rascunho em `src/core/jornada/draft.ts`, `talentDraft` em `src/data/jornada/balance.ts`, escolha do núcleo na run e na tela.
- A árvore em ordem (sem rascunho) já abre as raízes de todos os ramos: a mudança está no fim de cada ramo e no que vem depois dele.

## A regra nova (Comum)
| Anel | Talentos | Pede | Custo |
|---|---|---|---|
| Raiz | a raiz de hoje de cada ramo (Nível II, Kunai afiada, Treino básico, Bunshin aprimorado, Trabalho em equipe, Determinação) | nada: as seis abertas desde o começo | 1 |
| Bifurcação | os dois lados de hoje (escolher um fecha o outro) | a raiz | 2 (escolha do usuário, alavanca 1) |
| Meio | o meio de hoje (Nível III, Bolsa ninja, Ritmo de luta, Multiclones, Primeiros socorros, Trabalho duro) | um lado da bifurcação | 2 |
| Avançado | o talento final de hoje de cada ramo | o meio | 3 (escolha do usuário, alavanca 1) |
| Encontro | as 6 combinações de hoje (Selo elemental, Kunai e punho, Sombra da Folha, Cobertura, Laço de aço, Chama interior) | **os avançados** dos dois ramos vizinhos | 3 |
| Confluência | as 3 assinaturas de hoje (Explosão em cadeia, Mil golpes, Nunca sozinho) | os dois encontros vizinhos (3 ramos) | 4 |
| Centro | talento novo, **Caminho ninja**: +15% de dano e +10% de HP máximo dos suportes (só bônus que o jogo já tem) | 2 das 3 confluências | 5 |

- O quarto nó de cada ramo (Natureza dominada, Arsenal, Reflexos, Clone explosivo, Formação, Resiliência) **sai** da árvore do Comum, como no protótipo. Com os custos da alavanca 1, o ramo fica com 8 pontos: uma run (~18) fecha dois ramos, e o encontro (19 com os dois ramos) sai no fim ou no infinito, como a confluência e o centro.
- Níveis continuam como hoje (Nível II, Selo explosivo, Furacão da Folha).
- **Sem núcleo e sem rascunho**: os seis núcleos e o rascunho saem do código, dos dados, da tela e dos testes (era só do Comum). O prodígio, o Uchiha, o Hyuuga e o Naruto não mudam nesta tarefa.
- **Save antigo**: a run com rascunho perde o campo e segue na árvore nova; os talentos comprados continuam comprados (o núcleo some, os nós que ele deu ficam).
- **Árvore completa** continua valendo (cada ponto vira ryō).

## Plano
1. Linha de base: `npm test` e `npm run sim:jornada -- 300 2 --classe=commonNinja` (e `--ramos`), saída no scratchpad.
2. Dados: árvore do Comum no formato novo; `requiresAll` com contagem mínima para o centro (campo novo no `TalentNode`); custos; textos do centro e dos tipos (encontro, confluência, centro) em `strings/jornada.ts`; tirar `talentDraft` e os núcleos.
3. Core: tirar o rascunho de `run.ts` e `talents.ts`, apagar `draft.ts`; migração do save antigo; contagem mínima no `talentState`.
4. Testes: novo teste da árvore em raízes; `rascunho.test.ts` sai; ajustar os que esperavam núcleo ou rascunho (listados no resumo).
5. Simulação: o bot da Jornada planeja dois ramos e o encontro deles; tirar o `draftBot` e a opção `--sem-rascunho`. Comparar com a linha de base pela skill `auditar-balanceamento`.
6. Tela: a árvore de hoje (abas por ramo) segue funcionando sem a oferta e sem o núcleo, e mostra encontros, confluências e centro com o que pedem. **Só o mínimo**: o desenho em círculo do protótipo é a tarefa seguinte.
7. Docs: `talentos.md` (Comum, Rascunho vira histórico curto), `proposta-arvore.md`, contrato visual da árvore, `decisoes.md`, `registro.md`, fragmento `changelog.d/arvore-raizes.md`.

## Fora do escopo
- A tela nova em círculo (raízes na borda, mapa pequeno, zoom no talento, rotas sugeridas): tarefa seguinte, com o estudo como referência; o acabamento visual depois vai para o Codex.
- Uchiha, Hyuuga e prodígio na forma de raízes (com a raiz dupla do Hyuuga): uma tarefa depois desta, se o Comum agradar.
- As dicas de build (linha "Abre:" e rotas sugeridas) e o lembrete na run.
- Compensar o balanceamento: se a vitória do Comum sair da meta, a tabela vai para o usuário decidir.

## Decisões para o usuário
1. O quarto nó de cada ramo sai (para caber dois ramos e um encontro numa run). Alternativa: ele fica como nó lateral opcional do meio.
2. Custos: raiz 1, bifurcação 1, meio 2, avançado 2, encontro 3, confluência 4, centro 5 (hoje: raiz 1, bifurcação 2, meio 2, quarto nó 2, final 3, combinação 2, assinatura 3).
3. O centro do Comum é um talento novo (Caminho ninja, +15% de dano e +10% de HP dos suportes); o efeito é provisório.
4. O rascunho sai do código, não fica guardado (era só do Comum e foi a parte que o usuário recusou).

## Balanceamento (decisão do usuário)
Com os custos do contrato, o Comum foi a 89/72 (meta 75/50). O usuário escolheu a alavanca 1 (bifurcação 2, avançado 3: 75/61) e o corte de 1 ponto de talento do Comum no Ninja Experiente (`expertTalentCut` em `src/data/jornada/balance.ts`): **75/55**.

## Achados
- Textos do Mestre das armadilhas (+30%) e do Treino básico (+2) não batem com os dados (+40%, +1): #217.
- CSS do rascunho (.jt-draft, .jt-core) ficou sem uso em prototype/styles: #218.
