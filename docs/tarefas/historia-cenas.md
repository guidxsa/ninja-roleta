---
objetivo: Dar à História a estrutura de mangá do estudo (capítulos com prancha, cena em quadros, passagens e quadros extras), com uma vaga de arte por cena que o usuário preenche pondo a imagem na pasta.
escopo: ["src/core/jornada/trail.ts", "src/core/jornada/run.ts", "src/core/jornada/events.ts", "src/core/jornada/types.ts", "src/data/jornada/stages.ts", "src/data/jornada/events.ts", "src/data/strings/**", "src/state/jornadaSave.ts", "prototype/jornada/index.ts", "prototype/jornada/scene.ts", "prototype/art.ts", "prototype/styles/jornada*.css", "prototype/styles/shinobi/jornada*.css", "prototype/lab/**", "public/img/cenas/historia/LEIAME.md", "tests/jornada*.test.ts", "tests/roteiro.test.ts", "docs/ui-lab/SCREEN_INVENTORY.md", "tests/docs.test.ts", "docs/jornada/historia.md", "docs/jornada/cronologia.md", "docs/visual/run-historia.md", "docs/visual.md", "docs/tarefas/historia-cenas.md"]
fora: ["src/data/jornada/balance.ts", "src/data/balance*", "src/core/jornada/battle*", "public/img/**/*.webp", "public/img/**/*.png", "public/img/**/*.jpg"]
pronto: ["npm run check verde", "sim:jornada da História sem mudar a taxa de vitória (as passagens e os extras não dão nada)", "UI Lab com a prancha, a cena em quadros, uma passagem e um extra, no celular e no desktop", "runs salvas antes da mudança retomam na parada certa"]
agente: claude
superficie: ["run-historia"]
aprovado: 2026-12-11
---

# Estrutura das cenas da História

## Pedido
Depois do estudo da História e das rodadas de arte, o usuário escolheu "Estrutura das cenas": montar na História a prancha por capítulo, os quadros extras e as passagens curtas, com uma vaga de arte por cena, para ele mesmo pôr ali a imagem que escolher.

Decisões dele no estudo: trilha como prancha de mangá por capítulo; passagens sem escolha e sem prêmio; quadros extras agora; escolhas que voltam só em fala; ordem do mangá corrigida com simulação; arco dos Sannin com uma luta só.

## Contexto
- Estudo: https://claude.ai/artifact/TCdLTPnEW1P7LZbqS2Ccyx (onze capítulos, cena em dois a quatro quadros, três passagens novas, entregas "Roteiro", "Capítulos e quadros", "Acabamento" e "Artes").
- `docs/jornada/historia.md`, `cronologia.md`, `roteiro.md`; `docs/visual/run-historia.md` (ainda em papel, conversão para chumbo pendente, item 56 de `docs/decisoes.md`).
- Hoje cada cena é um quadro só com a arte do arco (`arcMedia`) e um texto curto; a trilha é uma lista.

## Plano
1. **Vagas de arte** (`prototype/art.ts`): cada cena e cada quadro pode ter `art: '<vaga>'`. A imagem é `public/img/cenas/historia/<vaga>.webp`; sem o arquivo, vale a arte do arco, como hoje. Nenhuma imagem entra nesta tarefa: um `LEIAME.md` na pasta lista as vagas, o formato e o tamanho.
2. **Capítulos** (`stages.ts`): os quatro arcos em onze capítulos, com nome e as paradas de cada um. O capítulo é derivado da parada: o save não muda.
3. **Prancha** (trilha): os quadros do capítulo atual no lugar da lista. O atual maior, com o botão; os vividos com a arte da vaga; os próximos só com o tipo. CSS mínimo; o acabamento em chumbo é do Codex depois.
4. **Abertura do capítulo**: a abertura de estágio que a Campanha já tem, com o nome do capítulo e uma a três linhas de narração.
5. **Cena em quadros**: o evento ganha `panels` (dois a quatro quadros: vaga, quem está em cena e o texto). Um toque avança; a escolha vem no último. No Instantâneo e com menos movimento, todos aparecem juntos. Sem `panels`, a cena fica como hoje.
6. **Passagens**: parada `kind: 'passage'`, em quadros, sem escolha e sem efeito. Entram as três do estudo: o funeral do Terceiro, o Sasuke acordando no hospital e o Gaara salvando o Lee.
7. **Quadros extras**: em algumas paradas, um botão "Ver quadro extra" abre uma passagem opcional. Sem efeito e sem marca de progresso.
8. **Textos** em `strings/` (PT-BR): narração própria do jogo, curta, sem copiar falas da obra. Escrevo os quadros das cenas que têm vaga na galeria aprovada e os das passagens e dos extras; as outras cenas continuam num quadro só.
9. Testes (capítulos cobrem todas as paradas, passagem não dá nada, save antigo retoma), UI Lab, docs e changelog.

## Fora do escopo
- Imagens: nenhuma arte é gerada, baixada nem posta em `public/img`.
- Correções de ordem do roteiro que mudam recompensa (preliminares, pergaminho do céu, resgate): tarefa própria, com simulação.
- Escolhas que voltam em fala, o novo fim da História, o acabamento em chumbo (Codex) e a luta.

## Decisões para o usuário
- Os nomes dos onze capítulos são os do estudo; podem mudar na revisão narrativa (item 47).
- Os quadros extras ficam em três paradas no início (o Inari, Neji e Kidōmaru, Chōji e Jirobō); outros entram só com texto e vaga.

## Achados
