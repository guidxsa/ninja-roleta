# Contrato visual: Livro Bingo

Herda a [Base](../../visual.md). Vale para a seção Livro Bingo do Registro ([Menus](../menus.md#registro)) e para a ficha de cartaz de cada inimigo.

> A ficha de cartaz é um dos objetos de papel da [Base](../../visual.md#materiais) e fica em papel. A moldura da seção segue a [janela dos Menus](../menus.md#janelas), em chumbo.

## Resumo

| | |
|---|---|
| **Finalidade** | Colecionar os inimigos enfrentados e ler a ficha de cada um |
| **Modo (Impeccable)** | *Operate* (lista) e *Experience* (a ficha de cartaz) |
| **Identidade** | Cartaz de procurado: papel, moldura que sobe de grau e o carimbo 手配 |
| **Herda da Base** | Materiais, tipografia, foco, alvos de toque, voltar e Esc |
| **Pode quebrar** | O fundo de cada arco no cartaz |
| **Código** | `prototype/bingoSheet.ts`, `prototype/registry.ts`; estilo `shinobi/bingo.css` |
| **Cenários** | `meta.registry.bingo` e as fichas `arcade-*`, `ondas-*`, `exame-boss`, `sannin-boss`, `resgate-boss`, `campanha-elite` |

**Peças que são contrato com o código**: `data-esc-close` no painel da ficha, as linhas-botão dos inimigos.

## Regras

- **Seções**: Arcade, História e Campanha, num seletor segmentado. Dentro, um grupo por categoria, arco ou estágio, com quantos já foram vistos.
- **Lista**: o inimigo visto é uma linha-botão que abre a ficha; o que nunca apareceu fica na sombra, com 謎.
- **Ficha de cartaz**: papel com o fundo do arco (`bingo-ondas`, `bingo-exame`, `bingo-sannin`, `bingo-resgate` e `bingo-arcade`; a Campanha usa o arco equivalente) e o miolo liso para a leitura. Enquanto a imagem não existe, uma vinheta da cor do arco.
- **Tinta da ficha**: o painel e a tela cheia usam tinta escura sobre o papel, inclusive nos rótulos, no botão de fechar e nos chips. A lista e a moldura do Registro seguem a paleta de chumbo da janela.
- **Moldura que sobe de grau**: comum com filete simples; elite com filete duplo dourado; chefe com borda vermelha grossa e o carimbo 手配 (procurado) sobre o canto do retrato.
- **Celular e tablet**: a ficha cobre a tela, como uma janela (voltar, Esc e o voltar do navegador fecham). **A partir de 1024px**: a ficha abre num painel ao lado da lista, dentro da janela do Registro. A lista e a ficha têm rolagem própria. O Esc fecha primeiro a ficha e depois o Registro.

## Em aberto

- As imagens de fundo dos arcos (`bingo-*`) ainda não existem; vale a vinheta.
