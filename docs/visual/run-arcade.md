# Contrato visual: Run do Arcade

O Arcade é o piloto da identidade em chumbo, dourado e vermelho. Origem, mapa do ciclo, evento pré-luta e avisos de progressão usam placas escuras. A [Base](../visual.md#materiais) foi revista a partir dele (02/12/2026). O baú do chefe e o fim da run ainda usam papel e mudam na tarefa do resto do Arcade, neste lote. A luta e a roda têm contratos próprios ([Combate](combate.md) e [Roleta](componentes/roleta.md)).

## Resumo

| | |
|---|---|
| **Finalidade** | Uma sessão curta e ritmada: sortear, ver o próximo confronto, lutar, ganhar. Cada sorteio é um pequeno espetáculo |
| **Modo (Impeccable)** | *Experience* nas roletas; *Operate* no mapa do ciclo |
| **Identidade** | Uma arena circular em chumbo no celular e no tablet. No desktop, um duelo em três colunas. O dourado marca avanço e resultado |
| **Herda da Base** | Tipografia, tokens, foco, alvos de toque, menos movimento e faixas de tela |
| **Pode quebrar** | No piloto, a placa chancela também os resultados. A arte de cena aparece só no portal redondo |
| **Código** | `prototype/roleta/` (`session.ts`, `common.ts`, `screens/`), `prototype/wheel.ts`; estilos `shinobi/arcade-piloto.css` e `shinobi/arcade-run.css` |
| **Cenários** | `roleta.origin`, `roleta.map`, `roleta.event.*`, `roleta.chest`, `roleta.relic`, `roleta.levelup`, `roleta.upgrade`, `roleta.notice`, `roleta.end`, `meta.sheet.roleta` |

**Peças que são contrato com o código**: `.rwheel`, `.rmap`, `.rb-desk`, `data-choice` das ações, o botão Girar e as classes que o `wheel.ts` consulta.

## Barra da run

No celular e no tablet, a barra da run reúne o retrato redondo do ninja, os medidores de vida e chakra em anel e o acesso à **Ficha**. Os selos levam às passivas, relíquias e bolsa. A **Ficha** abre os detalhes em uma janela escura.

## Composição

### Regras das telas do piloto

- **Roleta sozinha.** Nas telas de roleta (origem, evento e sub-rodas), só a roda e a legenda ocupam o centro. O anel das seis lutas fica no mapa e no aviso de ciclo novo.
- **Nada avança sozinho.** Depois de cada giro, o que saiu fica no centro com **Continuar**. A próxima roda, escolha ou tela só entra com o toque. Só o modo Instantâneo pula.
- **Sem cartão fantasma.** Uma ficha só aparece quando tem conteúdo. Na origem, a do ninja entra quando o clã sai. Sem vilão sorteado, não há ficha à direita. Nos avisos e na relíquia, a ficha do vilão não entra.
- **Roda e legenda se apontam.** Mouse, toque ou foco numa fatia acende a linha da legenda, e o contrário. Não há linha entre as duas.
- **Barra de ferramentas.** A alça de Konoha aberta por toque ou clique vira uma folha sobre um fundo escurecido, com Fechar ([Menus](menus.md)).

### O anel do mapa

As seis lutas seguem em sentido horário, com a categoria de cada uma. A vencida tem filete dourado, retrato e marca de conclusão. A atual usa laca vermelha, e o chefe é maior. Entre as lutas, um ponto marca cada evento pré-luta: dourado quando aconteceu, vermelho quando é o próximo, apagado quando vem depois.

O círculo conta a etapa. Enquanto o próximo passo é o evento pré-luta, a arte do estágio o preenche por inteiro. Na hora do confronto, o símbolo de perigo da categoria o preenche (`public/img/perigo/`): um kunai (genin), dois kunai cruzados (chunin), shuriken com kunai (jounin) e shuriken rachado em chamas (chefe). As outras direções que o usuário viu ficam em `public/reserva/perigo-opcoes/`.

### Celular e tablet (abaixo de 1024 px)

- **Origem e evento.** A roda fica no centro, com a legenda em fichas arredondadas e **Girar** abaixo. A origem usa o selo e o kanji 忍. Quando o clã sai, ele vira o medalhão do resultado, acima das fatias vencedoras.
- **Mapa.** O anel com o círculo da etapa e o nome do vilão ou da categoria no pé do círculo. A ficha do vilão vem abaixo. O botão principal fica numa faixa fixa no pé da tela, e **Abandonar run** é discreto, separado dele.
- **Resultados e avisos.** O resultado repete o ícone e a cor da fatia num medalhão. O selo 昇 marca nível e melhoria. O selo 道 marca o ciclo novo, com o anel reiniciado em volta do aviso.

### Desktop (a partir de 1024 px)

- **Duelo.** O ninja ocupa o painel da esquerda com a ficha inteira: retrato, nome, nível e XP, vida e chakra, atributos, passivas com a descrição, técnicas com tipo, dano, acerto e custo, relíquias com o efeito e a bolsa, rolando por dentro se faltar altura. O adversário ocupa o painel da direita: retrato, elemento, vida e chakra, resistências, passiva e técnicas, mais a passiva escrita por inteiro e o que a vitória dá. Não há botões de abrir a Ficha ou a Bolsa no PC, nem faixa de etapas no alto.
- **Centro.** Na origem e no evento, a roda fica entre os dois painéis com a legenda abaixo. No mapa, o anel ocupa o centro, com a categoria, a recompensa, **Seguir: evento pré-luta** ou **Lutar** e **Abandonar run** embaixo.
- **Avisos e relíquia.** Só a ficha do ninja e o aviso, centrado na largura que sobra, com **Continuar** logo abaixo.

### Trocas de estado

A roda, a legenda e o botão saem juntos. Antes de uma sub-roda, o centro mostra o ícone grande e o nome do que saiu, com **Continuar**. O tempo e a versão com menos movimento seguem o [contrato da roleta](componentes/roleta.md).

### Detalhes

Os detalhes da barra de run e das estações do mapa abrem num cartão de chumbo ao lado do item, sem linha. Abrem por mouse, toque ou foco visível, e fecham com Esc, toque fora ou um segundo toque. A descrição se liga ao item por `aria-describedby`.

## Demais paradas do Arcade

- **Relíquia.** O sorteio (raridade e relíquia) acontece escondido, pela mesma regra. A relíquia sai de um baú laqueado com o selo 封 (`public/img/bau/`): fechado no centro, ele abre com um toque (fechado, abrindo, aberto), e a coluna de luz ganha a cor da raridade (ouro para comum, verde para incomum, vermelho para rara). A relíquia sobe de dentro do baú num medalhão de chumbo e ouro, com a raridade no aro, o nome e o efeito, e só então entra **Continuar**. Sem relíquia para sortear, o baú abre e mostra o XP. No modo Instantâneo, não há baú; com menos movimento, as etapas trocam num esmaecer curto. A outra direção de baú fica em `public/reserva/bau-opcoes/`. Não há roda nem fundo de cena.
- **Baú do chefe** (a converter). Três cartões de papel ocupam o centro da vista do Vale do Fim, com **Pegar** embaixo. Cada cartão mostra ícone, nome, raridade e efeito da relíquia. No celular, os cartões empilham.
- **Fim da run** (a converter). A paisagem é da categoria em que a run parou. À esquerda, o relatório em papel reúne o símbolo do clã ou o vilão que venceu, o carimbo 勝, 敗 ou 報 e os números da run. A Ficha resumida vem abaixo. À direita, a trilha mostra o que cada etapa deu. No celular, a trilha entra entre o relatório e a Ficha. A decisão de seguir para o infinito aparece acima das ações quando disponível.

## Textos

- A descrição do evento conta a cena em uma frase, sem instrução ("gire a roleta", "toque para escolher"): o que fazer está no botão e o detalhe na dica.
- O resultado diz o que mudou, curto e sem exclamação. A exclamação fica para os picos: subir de nível, o Sharingan evoluir.
