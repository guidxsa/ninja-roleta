---
objetivo: Corrigir as issues de processo 111, 179 e 223 - commit que pula o hook com flags juntas, PRODUCT.md com os modos antigos e o delegar que aborta por quebra de linha.
escopo: [".claude/settings.json", "tests/claudeSettings.test.ts", "PRODUCT.md", "scripts/delegar.ts", "tests/delegar.test.ts", "docs/registro.md", "docs/tarefas/harness-issues-111-179-223.md"]
fora: ["src/**", "prototype/**", "public/**", "AGENTS.md", ".github/**"]
pronto: ["npm run check verde", "git commit -an, -nm e -anm negados no Bash e no PowerShell, e os commits comuns liberados", "PRODUCT.md descreve Arcade, História e Campanha", "o delegar não aborta quando o contrato só difere na quebra de linha"]
agente: claude
aprovado: 2026-12-10
---

# Issues de processo 111, 179 e 223

## Pedido
O usuário pediu para resolver o conjunto 111, 179 e 223 e aprovou o plano ("Pode fazer"): na 111, negar só as combinações reais de letras, sem o padrão largo que barraria commits comuns.

## Plano
1. Negações novas no `.claude/settings.json`, com os casos no teste.
2. `PRODUCT.md` alinhado à tabela de modos do `AGENTS.md` e à identidade sem pergaminho.
3. `delegar`: comparar o contrato sem o fim de linha e só commitar se sobrar mudança.

## Fora do escopo
- Combinações raras de flags: o pre-push e a CI continuam barrando.

## Achados
