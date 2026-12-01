---
objetivo: Telas do Arcade fora do combate com a arte da categoria ocupando a página inteira, uma roda de festival rica em detalhe e uma composição por tela sem buracos; e a arte genin sem o Monumento Hokage.
escopo: ["prototype/roleta/common.ts", "prototype/roleta/screens/*.ts", "prototype/wheel.ts", "prototype/wheelLabel.ts", "prototype/art.ts", "prototype/styles/**", "public/img/cenas/roleta*", "public/img/shinobi/**", "docs/visual/run-arcade.md", "docs/visual/componentes/roleta.md", "docs/visual.md", "docs/tarefas/arcade-palco.md", "changelog.d/arcade-palco.md"]
fora: ["src/**", "prototype/roleta/screens/battle.ts", "prototype/jornada/**", "prototype/lab/**", "scripts/**", "tests/**", "package.json", "package-lock.json"]
pronto: ["npm run check verde", "fotos do UI Lab (roleta.origin, roleta.map, roleta.map:boss, roleta.event.akatsuki, roleta.event.training, roleta.event.item, roleta.event.summon, roleta.event.jokenpo, roleta.levelup, roleta.upgrade, roleta.notice, roleta.relic, roleta.chest, roleta.end:victory, roleta.end:defeat) em 360, 390, 768, 1024, 1280 e 1440 px, com menos movimento, sem rolagem horizontal nem erro no console", "nenhuma tela do Arcade fora do combate com o fundo preto padrão atrás do conteúdo no desktop", "roleta-genin.webp sem o Monumento Hokage e sem rostos", "a mesma roda detalhada em todas as roletas do Arcade", "texto com contraste AA sobre a arte", "a luta do Arcade não muda"]
agente: codex
superficie: ["run-arcade", "componentes/roleta"]
aprovado: 2026-12-01
---

# Arcade: a arte como página, a roda de festival e a composição

## Pedido
Depois do #158, o usuário apontou: "o fundo por trás da roleta está errado. O monumento dos hokages em si está errado ali. + acho que esse fundo preto default não tá legal também. Essa roleta está com poucos detalhes e bem feia, muito simples. A composição em si das páginas não está boa. Utilize mais do background em si da página."

## Contexto (UI Lab depois do #158, 1440 px)
- A arte da categoria fica **dentro de uma caixa** (a barraca) que ocupa só uma parte da tela; o resto da página é o grafite padrão, vazio. No evento, a metade direita é preto com o cartão do resultado solto no meio; no baú, a barraca é um quadro pequeno ao lado dos cartões e sobra a metade de baixo.
- `public/img/cenas/roleta-genin.webp` traz o Monumento Hokage com rostos errados. O guia libera rosto nas ilustrações das vagas (`docs/visual.md`, Personagens), mas o monumento errado quebra o critério de abertura do guia ("quem conhece a obra sente que está no mundo shinobi"). O monumento certo já aparece na arte do Portão.
- A roda do evento e das outras roletas é um disco de fatias lisas com um aro fino: pouco detalhe para a peça central do modo (`docs/visual/componentes/roleta.md`: "Cada sorteio é um pequeno espetáculo"). A roda da relíquia (`img/shinobi/roda-reliquia.png`) e a barraca da origem já têm mais acabamento.

## Plano
1. **A arte é a página** (desktop e tablet; no celular, a arte fica atrás do alto da tela e escurece por igual para baixo, atrás do conteúdo):
   - a arte da categoria (`rstage`) ocupa a área inteira da tela do jogo, entre a barra lateral e o rodapé, de borda a borda, com uma vinheta leve só nas bordas e, se precisar, escurecida por igual, nunca com sombra no centro (`docs/visual.md`, Acabamento: arte limpa). Todo texto fica em papel ou laca, não direto na arte. Acaba o grafite padrão atrás do conteúdo nas telas do Arcade fora do combate;
   - a barraca deixa de ser uma caixa: as peças dela (cortina e lanternas no alto, pilares nas laterais, balcão embaixo) emolduram a página toda, como se a tela fosse a barraca aberta para a vista;
   - o conteúdo (roda, cartão do resultado, ficha, trilha, cartões do baú) fica sobre a arte, cada peça na sua célula da grade (`docs/visual.md`, "Cada peça no seu espaço"), sem espaço vazio de grafite.
2. **Composição por tela no desktop** (o mesmo princípio em todas):
   - **roletas** (origem, evento, relíquia, nível, aviso, melhoria): a roda grande e centrada na metade esquerda; à direita, o cartão do resultado e as ações, alinhados ao centro da roda; a ficha só onde o contrato já a pede (origem);
   - **mapa**: ficha à esquerda, trilha no meio e o vilão em destaque à direita, todos sobre a arte;
   - **baú do chefe**: os três cartões grandes e centrados sobre a arte, com o Pegar embaixo;
   - **fim da run**: o pergaminho e a ficha à esquerda, a trilha à direita, sobre a arte da categoria em que a run parou.
3. **A roda de festival** (`prototype/wheel.ts`, `wheel.css`, `shinobi/sorteios.css`), a mesma em todas as roletas do Arcade:
   - aro de madeira grosso com grão e pinos de metal (os pinos já existem para o tique), sombra dura embaixo;
   - fatias com textura de papel pintado (grão leve sobre a cor da fatia) e um filete escuro entre elas;
   - eixo central com ornamento (madeira e metal, ou o selo do modo) e o ponteiro como objeto (kunai ou plaquinha pendurada), como a roda da relíquia;
   - a legenda num papel do mesmo acabamento;
   - os rótulos seguem as regras atuais (12 px no mínimo, AA, o que não cabe vai para a legenda). A textura das fatias é leve e neutra, para o cálculo de tinta clara ou escura pela cor da fatia continuar valendo;
   - a roda continua parada no lugar entre roletas seguidas e no alto do palco (`componentes/roleta.md`); nada de brilho difuso, só sombra dura (`docs/visual.md`, Acabamento). Se fizer sentido, a roda da relíquia vira a referência de todas, em vez de duas rodas diferentes.
4. **Arte**: refaça `public/img/cenas/roleta-genin.webp` sem o Monumento Hokage (gerar os rostos certos é arriscado, e o Portão já o mostra) (Konoha à noite: campo de treino com os troncos, telhados, lanternas, a torre do Hokage ao longe), no mesmo estilo e proporção das outras três. Confira as outras três (`roleta-chunin`, `roleta-jounin`, `roleta-chefe`) com o mesmo critério e refaça a que tiver elemento errado da obra. Como a arte agora ocupa a página, as quatro precisam de cerca de 2x o tamanho exibido (`docs/visual.md`, Vagas de ilustração): refaça ou amplie para uns 2880 px de largura, em `.webp`, e confira o enquadramento e o foco no `SCENE_ART` de 360 px ao monitor grande.
5. **Docs**: `docs/visual/run-arcade.md` (a arte como página, a composição de cada tela), `docs/visual/componentes/roleta.md` (a roda), `docs/visual.md` se a Base mudar, e o fragmento `changelog.d/arcade-palco.md`.

## Briefing visual (só no contrato delegado ao Codex)
- **Siga**: `docs/visual.md` (Princípios, Materiais, Acabamento: arte limpa, "Cada peça no seu espaço", Vagas de ilustração) e os contratos `run-arcade` e `componentes/roleta`. Use o Impeccable e a skill `revisar-visual`.
- **Referência de acabamento de dentro do jogo**: a roda e a placa da relíquia (`roleta.relic`), a barraca da origem antes do #158 e as artes de painel do lobby (`roleta.lobby`), que ocupam o espaço inteiro.
- **Não mudam** (contrato com o código): `.rwheel`, `.rmap`, `.rb-desk`, `.rtrail`, `#slot`, `#detail`, `#hud`, `#cta`, `[data-detail]`, `.result-card`, `.sticky-cta`, as classes que `prototype/wheel.ts` e `wheelLabel.ts` consultam, o botão Girar e todos os `data-choice`, `data-sheet` e `data-opt`. Classe nova pode entrar.
- Não mexa na luta (`prototype/roleta/screens/battle.ts` e o CSS dela) nem nos textos (`src/data/strings/**`).
- Cor, fonte e duração só por token; cantos e chanfro em `::before`/`::after`; menos movimento: nada essencial depende de animação.

## Fora do escopo
- O combate do Arcade.
- O lobby do Arcade.
- Os textos.

## Decisões para o usuário
- **Agente:** o Codex faz também o TS das telas do Arcade, por pedido do usuário.

## Achados
