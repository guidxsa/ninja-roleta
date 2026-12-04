---
objetivo: Aliviar a primeira carga do jogo (HTML e imagens) sem diferença visível, mantendo o jogo offline.
escopo: [".github/workflows/pages.yml", "scripts/build-prototype.ts", "scripts/build-lab.ts", "scripts/otimizar-imagens.ts", "prototype/audio.ts", "prototype/sw.ts", "prototype/battleArt.ts", "prototype/jornada/branchScenery.ts", "prototype/wheel.ts", "prototype/styles/**", "public/img/shinobi/**", "public/img/LEIAME.md", "tests/**", "docs/base/plataforma.md", "docs/registro.md", "changelog.d/harness-peso-carga.md", "docs/tarefas/harness-peso-carga.md"]
fora: ["src/**", "public/img/ninja/**", "public/img/viloes/**", "public/img/jornada/**", "public/img/cenas/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "tabela de antes e depois (bytes da primeira visita e de cada imagem) no PR", "fotos do UI Lab sem diferença visível", "música e imagens funcionando offline depois da primeira vez"]
agente: claude
superficie: nenhuma
aprovado: 2026-12-03
---

# Peso de carga: HTML e imagens

## Pedido
"Pela alta qualidade das imagens do site ele parece ser mais pesado para carregar, sente que isso está sendo impactante?" Depois da medição: "Faça esta tarefa aqui".

## Contexto (medido no staging, 03/12/2026)
A primeira visita na Início baixa **~2,2 MB**:
- **`prototipo.html`: 1,0 MB comprimido (2,2 MB aberto).** Lá dentro:
  - **a música (`public/audio/naruto_theme.mp3`, 455 KB) embutida em base64: 606 KB**, que não se comprimem e vêm até para quem nunca liga a música (ela começa desligada);
  - as fontes, 268 KB em base64;
  - o JS, cerca de 0,9 MB minificado.
- **Cenas da Início: ~1,1 MB** (`jornada`, `caminho-ninja`, `portao`, `arcade`, em WebP).
- Fora da Início, 28 PNGs em `public/img/shinobi/` somam 15 MB. Os maiores:
  - `telhado` (2,6 MB), `mapa-paisagem` (2,5 MB), `ponte-limpa` (1,7 MB, no combate), `aro` (1,5 MB, em muitas telas) e `papel-rasgado` (1 MB);
  - `roda-reliquia` (0,8 MB) não tem referência no código.

Da segunda visita em diante, tudo vem do service worker. O peso pesa na primeira visita, sobretudo no 4G.

## Plano
1. **Música fora do HTML**: o build copia o mp3 para `dist/audio/`, e o `audio.ts` busca o arquivo só quando a música for ligada. O service worker guarda a faixa na primeira vez, e ela segue offline. Ganho esperado: ~600 KB a menos na primeira carga.
2. **PNG para WebP** em `public/img/shinobi/`: script `scripts/otimizar-imagens.ts`, que usa o Chromium do Playwright, já instalado, sem dependência nova. Ele converte cada PNG com transparência preservada e qualidade alta, e só troca o arquivo quando a diferença na foto do UI Lab não aparece. As referências em CSS e TS mudam junto. O PNG original sai do repositório; o git guarda o histórico.
3. **Imagem sem uso**: apagar `roda-reliquia.png` e qualquer outra sem referência, listando antes para o usuário confirmar.
4. **Fontes**: ficam embutidas nesta tarefa (268 KB, necessárias para a primeira tela não piscar). Separar as fontes fica como melhoria futura, em issue.
5. **Medir de novo** no build local e montar a tabela de antes e depois. `docs/base/plataforma.md` (música sob demanda e WebP) e `docs/registro.md`.

## Ajuste no escopo
O `pages.yml` entrou depois da aprovação: ele copia arquivo por arquivo do `dist/` para o site, e sem a linha nova o `dist/audio/` não seria publicado (só a cópia da pasta, nada mais muda no workflow).

## Por que é tarefa de processo
O `scripts/build-prototype.ts` roda no `npm run proto` e no `pages.yml`: só muda numa branch `feature/harness-*` pedida pelo usuário (AGENTS.md, "Dois agentes"). O PR de processo não entra sozinho no staging: o merge é seu.

## Fora do escopo
- As cenas em `public/img/cenas/` e os retratos já são WebP. Mexer na qualidade deles é arte, do Codex.
- Separar as fontes e dividir o JS por modo.

## Decisões para o usuário
- A música passa a carregar na primeira vez que for ligada: com rede lenta, ela pode começar um ou dois segundos depois do toque.
- A conversão para WebP é com perda, mas em qualidade alta. Em dúvida numa imagem, o PNG fica.

## Achados
