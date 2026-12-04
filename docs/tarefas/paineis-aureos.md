---
objetivo: No PC, o painel e os cards dos quatro menus (Início, Arcade, História e Campanha) seguem a proporção áurea (1,618 : 1), e as quatro artes de painel são refeitas fiéis às atuais, no formato largo do painel novo, com os rostos inteiros.
escopo: ["prototype/styles/**", "prototype/art.ts", "public/img/cenas/**", "docs/visual/menus.md", "docs/visual.md", "docs/tarefas/paineis-aureos.md", "changelog.d/paineis-aureos.md"]
fora: ["prototype/roleta/**", "prototype/jornada/**", "prototype/gate.ts", "prototype/lab/**", "src/**", "tests/**", "scripts/**", "public/img/ninja/**", "public/img/viloes/**", "public/img/jornada/**", "public/img/shinobi/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "a partir de 1024 px, painel e fileira de cards na proporção 1,618 : 1 nas quatro telas, com as mesmas medidas entre elas (fotos de 1280 × 800, 1440 × 900 e 1920 × 1080)", "rosto do Naruto inteiro no painel da História em 1024, 1280, 1440 e 1920 px (testa, olhos, boca e queixo), e os personagens das outras artes sem corte no rosto", "no celular (360, 390 e 768 px), os painéis com o assunto principal visível", "as capas do Portão e as outras telas que usam as artes antigas sem mudança", "cada imagem nova em WebP, até 400 KB", "fotos do UI Lab (scripts/revisar-visual.ts) de gate.home, roleta.lobby:full, jornada.story.pick e jornada.path.setup em 360, 390, 768, 1024, 1280, 1440 e 1920 px, com e sem movimento, sem rolagem horizontal nem erro no console", "ids, data-* e classes do TS sem mudança"]
agente: codex
superficie: ["menus"]
aprovado: 2026-12-04
---

# Painéis na proporção áurea

## Pedido
Depois dos testes de altura (painel 1,15 : 1 hoje; 1,35, 1,6 e 1,9 testados): "eu falei a altura dos cards menor, o painel seria um pouco maior"; "Eu quero o rosto do naruto aparecendo sem cortar no painel do modo história". Sobre a proporção ideal: "minha sugestão é seguir essa proporção dita como a ideal. Use o codex para redesenhar as artes de forma fiel porém encaixando na proporção ideal".

## Contexto
- A grade do PC está em `prototype/styles/shinobi/jornada-modos.css` (`@media (min-width: 1024px)`, `.gate.jhub .gate-main { grid-template-rows: minmax(0, 1.15fr) minmax(0, 1fr) }`), comum aos quatro menus desde a tarefa card-bloqueado-arte.
- Com 1,618 : 1, o painel fica com ~435 / 495 / 608 px de altura e os cards com ~269 / 306 / 376 px em 1280 × 800, 1440 × 900 e 1920 × 1080. O painel fica com proporção de ~2,6 : 1 a ~2,9 : 1.
- As artes de hoje (`public/img/cenas/`) têm ~2 : 1 (a da História tem 2360 × 1196). Para preencher o painel largo, elas são ampliadas e perdem o alto e o pé, e o rosto do Naruto é cortado. Mudar só o foco não resolve.
- Cada painel pede a arte por uma chave de `SCENE_ART` em `prototype/art.ts`: `portao` (Início), `arcade` (Arcade), `jornada` (História) e `caminho-ninja` (Campanha). As mesmas imagens servem a outras telas (capas do Portão por `capa-historia` e `capa-campanha`, e o que mais usar `arcade` e `jornada`), que não mudam.

## Briefing visual
1. **Proporção**: trocar a divisão da grade do PC para 1,618 : 1 (de preferência por uma variável comum) e registrar a regra em `docs/visual/menus.md`, no lugar da proporção 1,15 : 1.
2. **Quatro artes de painel novas**, uma por chave (`portao`, `arcade`, `jornada`, `caminho-ninja`), em formato largo (~3 : 1, por exemplo 2880 × 960), **fiéis às atuais**: a mesma cena, os mesmos personagens nas mesmas poses, o mesmo estilo, a mesma luz e as mesmas cores. Estender a arte atual para os lados e redistribuir o espaço (outpainting), sem inventar personagem nem trocar o desenho. Reservar à esquerda a área do letreiro e do subtítulo, sem rosto nem detalhe importante embaixo dele.
3. **Rostos inteiros**: na História, o Naruto (e o Sasuke, a Sakura e o Kakashi) inteiros na altura do painel; nas outras, os personagens sem corte no rosto. Ajustar o foco de cada chave em `SCENE_ART` para o celular, onde o painel é mais estreito.
4. **Sem mexer no resto**: as imagens novas entram com nome novo (por exemplo `jornada-painel.webp`), e só as quatro chaves dos painéis passam a apontar para elas. As capas do Portão e as outras telas continuam com as imagens de hoje: se uma delas usa a mesma chave de um painel, ela ganha uma entrada própria em `SCENE_ART` com o arquivo antigo.
5. Atualizar a tabela de vagas de ilustração em `docs/visual.md` (arquivos e focos novos).

Não mudam: `data-choice`, `data-cover`, `data-history`, `aria-disabled`, `.gate-banner`, `.gate-hero`, `.mode-card--locked`, `.mode-cover-hit`, `.mode-cover-history`, `.mode-card--split`, `.sticky-cta`, `.primary`.

## Fora do escopo
- Os cards e a composição deles (tarefa card-bloqueado-arte), os textos e as outras telas.
- Os retratos dos personagens.

## Decisões para o usuário
- No celular, a proporção não se aplica: o painel e os cards ficam em pilha, com as alturas fluidas de hoje.

## Achados
