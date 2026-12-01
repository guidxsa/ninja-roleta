# Contrato visual: Run do Arcade

O Arcade é o piloto da identidade em chumbo, dourado e vermelho. Origem, mapa do ciclo, evento pré-luta e avisos de progressão usam placas escuras. A tabela de materiais da [Base](../visual.md) será revista depois do piloto. A luta e a roda têm contratos próprios ([Combate](combate.md) e [Roleta](componentes/roleta.md)).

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

### Celular e tablet (abaixo de 1024 px)

- **Origem e evento.** A roda e o portal temático compartilham o centro. A origem usa o selo e o kanji 忍. No evento, a paisagem da categoria fica dentro do anel de seis estações. As estações deixam livres o topo do ponteiro e a base da arena. A legenda vem em fichas arredondadas, e **Girar** tem espaço próprio abaixo delas.
- **Mapa.** As seis estações seguem em sentido horário. Cada uma traz a categoria da luta. A vencida tem filete dourado, retrato e marca de conclusão. A atual usa laca vermelha. As seguintes mostram o ícone da categoria, com destaque de tamanho para o chefe. O vilão fica no centro do portal. Os atributos e as técnicas vêm abaixo, junto da categoria e da recompensa.
- **Resultados e avisos.** O resultado ocupa o lugar da roda e repete o ícone e a cor da fatia em um medalhão. Os avisos usam carimbos circulares. O selo 昇 marca nível e melhoria. O selo 道 marca o ciclo novo, com as estações reiniciadas em volta do aviso.

### Desktop (a partir de 1024 px)

- **Duelo.** O ninja ocupa o painel da esquerda, com filete dourado, retrato, vida, chakra, passiva e técnicas. O adversário ocupa o painel da direita, com filete vermelho, retrato, elemento, atributos e técnicas. Se o próximo vilão ainda não foi sorteado, a moldura conserva a categoria e uma silhueta. A faixa superior organiza as seis estações em linha, com a vencida em dourado, a atual em vermelho e o chefe maior.
- **Centro.** Na origem e no evento, a roda fica entre os dois painéis com a legenda abaixo. O mapa usa o centro para a categoria, a recompensa, **Seguir: evento pré-luta** ou **Lutar** e **Abandonar run**. Os pesos de treino também ficam nessa faixa quando disponíveis. Os avisos e resultados ocupam o centro. Um traço indica o lado afetado quando há mudança de estado.
- **Origem.** A silhueta à esquerda dá lugar ao retrato quando a linhagem sai. O painel à direita revela o símbolo e a passiva do clã. Ao fim dos giros, as fatias vencedoras aparecem juntas no centro. **Re-rolar** e **Começar** vêm abaixo.

### Trocas de estado

A roda, a legenda e o botão saem juntos. Antes de uma sub-roda, o centro mostra o ícone grande e o nome do que saiu. A sub-roda entra depois, no mesmo eixo. Escolhas do evento, resultado final e aviso ocupam esse espaço nos seus estados. O tempo e a versão com menos movimento seguem o [contrato da roleta](componentes/roleta.md).

### Detalhes em ramificação

Nas telas do piloto e na Ficha aberta por elas, os detalhes saem do item por um traço dourado até um cartão de chumbo. O cartão abre por mouse, toque ou foco visível. No mapa, as estações priorizam a lateral livre do anel. No celular, o cartão abre abaixo do item quando há espaço e pode usar a faixa acima se faltar altura. O conteúdo da dica cabe nas faixas livres da roda, do ponteiro e das ações. A legenda dá acesso à dica de cada fatia pelo teclado. Esc, toque fora ou um segundo toque no item fecham o detalhe. A descrição se liga ao item por `aria-describedby`.

## Demais paradas do Arcade

- **Relíquia.** A barraca de festival emoldura a paisagem da categoria. No desktop, a roda ocupa o palco à esquerda durante o sorteio. O resultado e as ações ocupam o centro quando o sorteio termina. A relíquia usa cartão de papel.
- **Baú do chefe.** Três cartões de papel ocupam o centro da vista do Vale do Fim, com **Pegar** embaixo. Cada cartão mostra ícone, nome, raridade e efeito da relíquia. No celular, os cartões empilham.
- **Fim da run.** A paisagem é da categoria em que a run parou. À esquerda, o relatório em papel reúne o símbolo do clã ou o vilão que venceu, o carimbo 勝, 敗 ou 報 e os números da run. A Ficha resumida vem abaixo. À direita, a trilha mostra o que cada etapa deu. No celular, a trilha entra entre o relatório e a Ficha. A decisão de seguir para o infinito aparece acima das ações quando disponível.

## Textos

- A descrição do evento conta a cena em uma frase, sem instrução ("gire a roleta", "toque para escolher"): o que fazer está no botão e o detalhe na dica.
- O resultado diz o que mudou, curto e sem exclamação. A exclamação fica para os picos: subir de nível, o Sharingan evoluir.
