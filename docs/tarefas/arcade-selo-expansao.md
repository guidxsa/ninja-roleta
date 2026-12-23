---
objetivo: No Arcade, o Selamento deixa de paralisar vilão com uma técnica só, e a Expansão mostra o único uso que ela tem.
escopo: ["src/core/roleta/battle.ts", "src/data/roleta/balance.ts", "src/data/strings/roleta.ts", "prototype/roleta/screens/battle.ts", "tests/balanceamento.test.ts", "docs/roleta/combate.md", "docs/tarefas/arcade-selo-expansao.md"]
fora: ["src/data/balance.ts", "src/data/jornada/**", "src/core/jornada/**", "scripts/**", "docs/processo/**"]
pronto: ["Selamento indisponível contra vilão com uma técnica só, com o motivo na dica", "Expansão com 1 uso também no nível 7", "antes e depois do Uzumaki e do Akimichi no registro", "npm run check e check:meta verdes"]
agente: claude
superficie: ["combate"]
aprovado: 2026-12-22
---

# Selamento e Expansão no Arcade

## Pedido
"sim", em resposta à proposta de corrigir os dois achados da revisão da v0.101.0 antes de fechar a versão.

## Contexto
Issues [#291](https://github.com/guidxsa/ninja-roleta/issues/291) e [#292](https://github.com/guidxsa/ninja-roleta/issues/292).

## Plano
1. `canUseActive`: o Selamento pede que o vilão tenha outra técnica, como no Selamento automático de antes. O botão fica desligado, e a dica diz por quê.
2. A Expansão dura a luta inteira: 1 uso em qualquer nível, em `roletaBalance.actives`.
3. Testes, doc e medição.

## Fora do escopo
Os números das outras ativas. A linha do CHANGELOG sai no PR da release (#290).

## Achados
Nenhum.
