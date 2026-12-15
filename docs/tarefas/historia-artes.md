---
objetivo: Exibir nas cenas da História as ilustrações aprovadas das rodadas baseadas no mangá.
escopo: ["public/img/cenas/historia/*.webp", "docs/tarefas/historia-artes.md", "changelog.d/historia-artes.md"]
fora: ["src/**", "prototype/**"]
pronto: ["Cada arte aprovada com vaga existente aparece no arquivo WebP correspondente", "Build e npm run check verdes", "Cenas conferidas no UI Lab em celular e desktop"]
agente: codex
superficie: ["run-historia"]
---

# Artes aprovadas da História

## Pedido

Colocar as imagens aprovadas das rodadas baseadas no mangá nas vagas correspondentes da História.

## Contexto

O [LEIAME das vagas](../../public/img/cenas/historia/LEIAME.md) lista os nomes dos arquivos. A [regra de arte da História](../jornada/historia.md#vagas-de-arte) aplica a imagem pelo nome da vaga e usa a arte do arco se faltar o arquivo. A apresentação segue o [contrato visual da História](../visual/run-historia.md).

## Plano

1. Cruzar os arquivos das rodadas aprovadas com as vagas e usar as revisões mais recentes do conjunto aprovado.
2. Converter as artes para WebP de 1602 × 1068, mantendo o enquadramento original de 3:2.
3. Conferir os arquivos no build e as telas no UI Lab. Registrar a mudança no changelog.

## Fora do escopo

Alterações nas cenas, nos textos, nas regras e no layout. Novas ilustrações e vagas.

## Decisões para o usuário

As vagas `arvore`, `choji`, `neji` e `tazuna` usam a arte do arco até receberem ilustrações aprovadas. Entre as duas versões do quadro extra de Neji e Kidōmaru, entrou a revisão mais recente, `final2/extra-neji-kidomaru-2.png`.
