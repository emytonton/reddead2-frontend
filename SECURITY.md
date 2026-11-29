# Política de segurança

## Reportando uma vulnerabilidade

Não abra uma issue pública. Use o **Private vulnerability reporting** do GitHub (aba _Security_ → _Report a vulnerability_) deste repositório.

Inclua os passos para reproduzir e o impacto esperado. A resposta inicial acontece em até 7 dias.

## Práticas adotadas

- Nenhum segredo no repositório nem no bundle (variáveis `VITE_*` são públicas); `gitleaks` no CI.
- Content Security Policy restritiva e headers de segurança em produção.
- Proibido renderizar HTML cru; respostas da IA passam por renderização de markdown sanitizada.
- Dependências fixadas em lockfile e auditadas (`npm audit`, Dependabot, CodeQL).
- Source maps desligados no build de produção.
