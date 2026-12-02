---
objetivo: Tirar o contorno retangular que aparece em volta da fatia da roleta quando a dica dela está aberta, deixando só o filete dourado no contorno da própria fatia, como na legenda.
escopo: ["prototype/styles/shinobi/arcade-piloto.css", "docs/tarefas/arcade-dica-fatia.md", "changelog.d/arcade-dica-fatia.md"]
fora: ["src/**", "prototype/**/*.ts", "public/**", "scripts/**", "tests/**"]
pronto: ["npm run check verde", "UI Lab: em roleta.event.training a 1440 px, com a dica da fatia aberta, a fatia não tem outline (só o filete no contorno dela)"]
agente: claude
superficie: ["componentes/roleta"]
aprovado: 2026-12-02
---

# Dica da fatia sem contorno retangular

## Pedido
"Uma pequena correção: nas dicas da roleta, está contornando como se fosse um retângulo erroneamente. Na legenda está correto."

## Contexto
O elemento com a dica aberta ganha `.tip-on`, e `components.css` desenha nele um `outline` (`.tip-on:not(button)`). Na fatia da roda, que é um `path` de SVG, o `outline` sai como o retângulo em volta do desenho. A regra que tirava esse contorno da fatia saiu na 4ª rodada (#163), junto com a dica da fatia, que voltou na 5ª (#164).

## Plano
1. Em `shinobi/arcade-piloto.css`: `.arcade-pilot .wheel .slice.tip-on` sem `outline` e com o filete dourado no contorno da fatia (o mesmo de quando ela acende com a legenda).
2. Fragmento do changelog.

## Fora do escopo
- O resto da roda e da dica.

## Achados
