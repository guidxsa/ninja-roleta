---
objetivo: Redesenhar os símbolos das origens (CLANS em prototype/art.ts) como uma família só, fiel aos brasões canônicos dos clãs e ao símbolo de Konoha para o Comum.
escopo: ["prototype/art.ts", "prototype/lineageEmblems.ts", "prototype/styles/**", "prototype/lab/**", "docs/visual.md", "changelog.d/simbolos-origens.md", "docs/tarefas/simbolos-origens.md"]
fora: ["src/**", "prototype/roleta/**", "prototype/jornada/**", "public/img/**", "tests/**"]
pronto: ["npm run check verde", "prancha com os 12 símbolos grande e pequeno (18 px), nos fundos claro e escuro", "fotos do UI Lab antes e depois de roleta.origin em 390 e 1280 px", "chaves do CLANS e do CLAN_COLORS, assinatura de clanSymbol e a classe ico clan sem mudança"]
agente: codex
---

# Símbolos das origens

## Pedido
O usuário achou os ícones das classes ruins (roda e legenda da Linhagem do Arcade) e pediu, em 28/11/2026, para usar como referência os símbolos canônicos dos clãs encontrados na internet: "No caso do comum pode ser o símbolo de Konoha mesmo, mas fiel." Isso substitui a decisão anterior do item 48 do `docs/decisoes.md`, que mantinha motivos (olho, chifres, borboleta, flor, besouro, folha) onde não havia referência confiável.

## Contexto
- `CLANS` em `prototype/art.ts`, desenhado por `clanSymbol(lineageId, cls)`, gera `<svg class="ico clan">` na grade 24×24, cada um com a cor própria. O comum usa o `VILLAGE_LEAF` da bandana.
- Os símbolos aparecem em:
  - na roda e na legenda da Linhagem do Arcade (`prototype/roleta/screens/origin.ts`, cenários `roleta.origin` e `roleta.origin:hardcore`);
  - no selo da Ficha e do HUD (`prototype/roleta/common.ts`);
  - no fim de run (`roleta/screens/end.ts`), nas recompensas (`rewards.ts`) e no lobby (`lobby.ts`);
  - no Registro (`registry.ts`, linhas do Histórico, `meta.registry.history:full`);
  - nos ícones de conquista (`achievementIcons.ts`);
  - na Jornada: Ficha (`jornada/sheet.ts`), golpes (`moveset.ts`) e árvore (`talentTree.ts`).
- A roda e a legenda da Linhagem não usam o `CLANS`: usam `crest(id)` e `clanPaint` em `prototype/lineageEmblems.ts`, uma segunda definição dos mesmos símbolos, de uma cor só (`currentColor`), mais `enhanceWheel` (posição na fatia). Encontrado pelo Codex na 1ª rodada (28/11/2026); o escopo passou a incluir o arquivo.
- Hoje cada símbolo tem um jeito: uns têm contorno, outros são manchas chapadas, os pesos variam, e na legenda pequena alguns só se distinguem pela cor.

## Briefing visual

### Referência (brasões canônicos, conferidos pelo Claude no Narutopedia em 28/11/2026)
O sandbox não tem rede: siga estas descrições. Todos são brasões de traço grosso e preto, em silhueta, e cabem num quadrado.

- **common (Konoha)**: a folha da bandana, idêntica ao `VILLAGE_LEAF`, só redesenhada no peso da família.
  - Uma espiral no centro, enrolando de dentro para fora.
  - O traço externo abraça a espiral e sobe até uma ponta aguda no canto de cima à direita.
  - No canto de baixo à esquerda sai uma ponta triangular, o talo, apontando para a esquerda.
  - A base é quase reta.
- **uchiha**: o uchiwa, um leque redondo com cabo.
  - Um disco no alto, com os dois terços de cima vermelhos.
  - Embaixo do disco, uma faixa branca em meia-lua, separada por uma curva côncava para cima.
  - Contorno preto em volta de tudo.
  - Embaixo, um cabo reto e vertical, branco com contorno.
- **hyuuga**: um leque triangular de ponta para baixo.
  - Dois lados retos se encontram embaixo, no centro.
  - O lado de cima é um arco convexo.
  - Os dois cantos de cima passam um pouco do arco, como pontas.
  - Por dentro, só o contorno.
  - Perto do alto, no centro, uma pequena chama com uma espiral na base: a Vontade do Fogo.
- **nara**: um anel grosso. Dentro, três faixas onduladas e paralelas, em forma de S deitado, que sobem da esquerda para a direita, de borda a borda do anel. A faixa de cima tem um pequeno degrau perto do topo.
- **akimichi**: um anel grosso. Dentro, uma grade vertical:
  - duas barras verticais junto às laterais e uma no centro;
  - entre elas, um X cujos braços vão do topo à base do anel.
  - É a versão em grade do 食 ("comida") que o clã usa nas roupas.
- **yamanaka**: um anel grosso. Dentro:
  - uma barra horizontal um pouco acima do centro, de borda a borda;
  - uma haste vertical que desce do meio da barra até a base do anel;
  - acima da barra, um arco concêntrico ao anel, ligado à barra por dois traços verticais curtos.
- **aburame**: um inseto visto de cima, entre parênteses.
  - No centro, um corpo redondo, com um segmento arredondado em cima e outro embaixo.
  - De cada lado, dois traços retos saem do corpo e tocam um grande arco que fecha a lateral, como ( ).
- **inuzuka**: as presas do clã.
  - Um pequeno triângulo de ponta para baixo, no alto e no centro.
  - Embaixo, duas presas grossas e espelhadas: cada uma tem a borda de cima reta e curva para baixo até uma ponta perto do centro.
  - Juntas formam um U aberto no meio.
- **uzumaki**: um anel grosso com o redemoinho dentro: a espiral sai do centro e se abre em voltas até encostar no anel. Disco vermelho, espiral e anel no traço.
- **senju**: um ornamento horizontal e espelhado.
  - Uma linha horizontal atravessa tudo.
  - No centro, um traço vertical curto a cruza.
  - Em cada ponta, um par de meias-luas abraça a linha, voltadas para fora.
  - O símbolo é baixo e largo: centralize na grade e dê espessura suficiente para ler a 18 px.
- **taijutsuProdigy** e **jinchuuriki**: não são clãs e não têm brasão canônico. Mantenha os motivos atuais (lótus verde e selo de oito trigramas) redesenhados na mesma família.

### Família
- Mesma grade 24×24, mesmo peso de traço e mesmo acabamento. O jeito de brasão (mon) é traço grosso e silhueta, sem gradiente, sombra nem detalhe fino que suma a 18 px.
- Cor: cada um continua com a cor própria do `CLAN_COLORS` (o uchiwa com o vermelho e o branco; o Uzumaki com o disco vermelho). Pode ajustar o tom de cada um no `CLAN_COLORS` se precisar de contraste, mas mantenha as chaves.
- Contraste nos dois temas (Sumi escuro e Pergaminho claro) e sobre as fatias coloridas da roda: se precisar, um contorno escuro fino em volta, igual em todos.
- Silhuetas distintas sem depender da cor, pensando em quem não distingue vermelho de laranja: Uchiha, Inuzuka, Uzumaki e Akimichi.

### Telas e cenários para conferir
- `roleta.origin` e `roleta.origin:hardcore`: a roda e a legenda, em 390 × 844 e 1280 × 800.
- `meta.registry.history:full`: as linhas do Histórico.
- `roleta.lobby:full`.
- Um cenário de fim de run do Arcade.
- `jornada.path.reveal:uchiha`.

### Uma fonte só
- Desenhe cada brasão uma vez (a forma em `currentColor`) e use a mesma forma nos dois lugares: o `CLANS` pinta com a cor do clã (e o branco do uchiwa, o disco do Uzumaki), e o `crest(id)` da roda usa a forma em `currentColor`, como hoje. Nada de dois desenhos diferentes para o mesmo clã.
- `crest`, `clanPaint` e `enhanceWheel` mantêm nome, assinatura e o HTML gerado (`svg.origin-seal[data-origin]`, `.origin-on-wheel`, `.pale`/`.ink`).

### Fotos
- O sandbox não consegue rodar o esbuild do UI Lab (lê fora do worktree). Não tente: o Claude tira as fotos e confere. Monte a prancha como um cenário do UI Lab (por exemplo `meta.portraits` tem o modelo de galeria) ou uma função que o Claude abre.

### Não mudam
- as chaves do `CLANS` e do `CLAN_COLORS`;
- a assinatura de `clanSymbol(lineageId, cls)` e a classe `ico clan`;
- o `VILLAGE_LEAF` da bandana e o `VILLAGES`, que são outros símbolos;
- nenhum emoji e nenhuma fonte nova.

## Plano
1. Fotografar os cenários acima (antes).
2. Montar a prancha com os 12 símbolos, grandes e a 18 px, sobre fundo claro e escuro (página ou cenário do UI Lab, em `prototype/lab/`). Conferir cada um contra a descrição acima.
3. Redesenhar o bloco `CLANS` (e o `spiral`, se precisar) em `prototype/art.ts`.
4. Fotografar de novo (depois) com a skill `revisar-visual`; ajustar contraste.
5. `docs/visual.md`: a regra da família de símbolos e de onde vem cada brasão. Fragmento `changelog.d/simbolos-origens.md`.

## Fora do escopo
- Os símbolos das vilas (`VILLAGES`) e os ícones do `ICONS`.
- Retratos e cenas.

## Decisões para o usuário
- Decidido por ele: brasões canônicos dos clãs, com a folha de Konoha no Comum. O Claude registra a troca do item 48 em `docs/decisoes.md` e `docs/registro.md`.

## Achados
- Nenhum até aqui.
