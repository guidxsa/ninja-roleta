---
objetivo: No celular e no tablet, o Portão ganha um carrossel de modos e o perfil numa aba. No PC, o Portão passa para a grade das telas de modo, sem Conquistas recentes e com a Ficha horizontal sobre o painel.
escopo: ["prototype/gate.ts", "prototype/gateCover.ts", "prototype/art.ts", "prototype/styles/**", "prototype/lab/scenarios/gate.ts", "src/data/strings/ptBR.ts", "public/img/cenas/modo-*", "public/img/LEIAME.md", "public/reserva/**", "docs/visual.md", "docs/ui-lab/SCREEN_INVENTORY.md", "tests/gate*.test.ts", "docs/tarefas/portao-carrossel.md", "changelog.d/portao-carrossel.md"]
fora: ["src/core/**", "src/state/**", "src/data/balance*", "prototype/jornada/**", "prototype/roleta/**", "prototype/registry.ts", "prototype/carousel.cjs", "scripts/**"]
pronto: ["npm run check verde", "fotos do UI Lab (gate.home, gate.home:full, gate.home:empty-story, gate.avatar) em 360, 390, 768, 1024, 1280 e 1440, grafite e menos movimento, sem rolagem horizontal e sem erro no console", "docs/visual.md (Portão, Ficha, Responsivo, vagas de ilustração) atualizado"]
agente: claude
aprovado: 2026-11-30
---

# Portão: carrossel de modos e perfil em aba

## Pedido
O usuário pediu que o Impeccable analisasse as telas Arcade, História e Campanha, com testes no UI Lab em várias resoluções. A Tarefa 1 tem duas partes.

**Celular.** Os 3 pergaminhos de modo dão lugar a um só, com carrossel. O modelo é o dos cards da História e da Campanha, e a imagem de cada slide é o painel da tela do modo. As artes atuais ficam guardadas. O perfil vira uma aba no canto superior direito, por cima da arte, com ícone e nome. O toque abre uma janela com os detalhes e a troca de foto e nome, que já existe.

**PC.** Os pergaminhos seguem o tamanho das outras telas e o card de Conquistas recentes sai. O painel fica como nas outras telas, esticado até o fim na lateral. A Ficha do ninja fica maior e mais horizontal, com o detalhamento que já existe.

O usuário respondeu às perguntas em 30/11/2026:
- **Agente:** o Claude implementa tudo aqui, porque o Codex não está disponível neste container na nuvem. É uma exceção desta tarefa à delegação do visual.
- **Ficha no PC:** sobre o painel, no canto superior direito.
- **Tablet:** de 768 a 1023 px, segue o celular, com carrossel e aba.
- **Artes atuais:** vão para uma pasta de reserva.

## Contexto
- **Fontes lidas:** `docs/visual.md` (Portão, Ficha, Responsivo, "Cada peça no seu espaço" e vagas de ilustração), `prototype/gate.ts` (`gateScreen`, `profileCard`, `recentCard`), `prototype/jornada/storyCover.ts` e `prototype/carousel.cjs` (o carrossel da História, PR #136) e `prototype/modeCard.ts`.
- **Painéis das telas de modo:** `arcade` (lobby do Arcade), `jornada` (História) e `caminho-ninja` (Campanha).
- **Grade das telas de modo no PC:** o painel vai da lateral até a borda direita, sem coluna à direita. Embaixo ficam os pergaminhos em paisagem, com a arte ocupando o cartão inteiro.
- **Análise do Impeccable (v4.12.0; a 4.9.0 fixada no `skills-lock.json` não tem tag no repositório):**
  - O Portão é a única tela fora dessa grade. Tem a coluna da Ficha e das Conquistas e pergaminhos em retrato que invadem o painel.
  - No celular, pede mais de 3 telas de rolagem.
  - O detector achou só avisos, de cor e tamanho em sombra e arte.

## Plano
1. **`prototype/gateCover.ts`:** um pergaminho com o `.game-carousel` e o `mountCarousel` da História, sem alterar o `carousel.cjs`.
   - São 3 slides, Arcade, História e Campanha, cada um com a arte do painel do modo, o nome e a descrição.
   - O toque leva ao modo pelo mesmo `navigateGate`.
   - Pontos, deslizar e teclado vêm do componente, sem autoplay.
   - No PC, os mesmos 3 cartões aparecem lado a lado, sem carrossel.
2. **Aba do perfil (até 1023 px):** fica no canto superior direito do `.gate-banner`, com avatar e nome.
   - O toque abre a janela (`openDialog`) com a Ficha: avatar e nome editáveis e o Registro do ninja.
   - Saem a Ficha compacta e as Conquistas recentes de baixo da cena.
3. **PC (a partir de 1024 px):** sai o `recentCard` do Início e o painel vai até a borda direita.
   - A Ficha fica horizontal e maior, com o avatar ao lado do nome e dos números, num papel sobre o painel, no canto superior direito. O "Registro do ninja" expande no lugar.
   - Os pergaminhos ficam em paisagem, na altura dos das telas de modo.
4. **Artes atuais:** `modo-roleta`, `modo-jornada` e `modo-caminho` (e os `.svg` provisórios) vão para `public/reserva/portao-pergaminhos/`, com um LEIAME.
   - Ficam fora de `public/img/`, de modo que o build não copia nem lista os arquivos. Assim não é preciso mexer em `scripts/`. As entradas saem do `SCENE_ART`.
5. **Fechamento:** cenários do UI Lab (o `gate.home` cobre a aba e o carrossel), fotos, `docs/visual.md`, `SCREEN_INVENTORY.md`, `public/img/LEIAME.md` e o fragmento do changelog.

## Fora do escopo
- As telas da História, da Campanha e do Arcade, que só servem de modelo.
- O Registro, as Conquistas e o Livro Bingo.
- Arte nova e o componente `carousel.cjs`.

## Decisões para o usuário
- **Pasta de reserva:** fica em `public/reserva/`, e não em `public/img/reserva/`. Isso deixa as artes fora do build sem mexer no script de build, que é processo.
- **Entrada antiga da Jornada:** ela só existe como cenário do UI Lab (`jornada.entry`) e usa `modo-caminho` no card do Caminho Ninja. Sem a arte, cai no retrato de reserva que o próprio card já prevê.

## Achados
- **Lab com a barra aberta:** nas fotos do `scripts/revisar-visual.ts`, a barra de ferramentas aparece aberta, porque o mouse do Playwright começa no topo e a alça abre por aproximação. Ela cobre o alto das telas, inclusive a aba do perfil. Para conferir a aba, as fotos desta tarefa tiraram o mouse da barra.
