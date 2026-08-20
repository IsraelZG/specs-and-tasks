---
id: adr-039-taxonomia-de-erro-de-proposta
tipo: adr
status: aceito
data: 2026-08-19
emenda:
  - docs-v2/pt-BR/protocolo/graph-sync-protocol.md
fontes:
  - sessão de grilling 2026-08-19
  - docs-v2/pt-BR/adr/ADR-033-no-de-comando.md
resolve:
  - questoes-abertas.md Q-16
---

# ADR-039 — `SyncError`: classes fechadas no protocolo, códigos abertos no domínio

## O defeito

`graph-sync-protocol.md` declara `ProposalResult = { status: 'rejected'; error:
SyncError }` e **nunca define `SyncError`**. O README do v2 exige tipos exatos e
nenhuma decisão deixada ao implementador.

Pior: a tabela de erros funde num único `PROPOSAL_REJECTED` os casos de *"regra
de domínio **ou** permissão"* — exatamente o corte de que o ADR-033 depende, já
que o nó de comando persiste **se e somente se** o ator estava autorizado.

## Decisão

O protocolo fixa **três classes fechadas**. O código específico da falha de
domínio vem da `SPECIFICATION` daquele domínio.

| Classe | Significado | Nó de comando persiste? |
| :--- | :--- | :--- |
| `unauthorized` | assinatura, UCAN ou capacidade insuficiente | **não** |
| `domain_rule` | ator autorizado, regra de negócio recusou | **sim, com o motivo** |
| `malformed` | formato, versão ou schema desconhecido | **não** |

A classe `domain_rule` carrega `code`, declarado na SPEC do domínio —
`LIEN_CONFLICT`, `INSUFFICIENT_POSITION`, `ACCOUNT_BLOCKED`, `ESTATE_MISMATCH` já
existem no perfil de securitização.

## Por que não um enum único e completo

Um enum com todos os códigos no protocolo obriga a mudar o **protocolo** a cada
erro de domínio novo. É o catálogo central que apodrece — e o próprio
`SPEC-ENVELOPE` do produto já recusou essa forma para permissões, pela mesma
razão: catálogo de verbos de negócio não pertence à camada de protocolo.

Com classes fechadas, o protocolo é estável e verificável, e o domínio estende
sem tocá-lo.

## Por que a classe importa mais que o código

A classe determina **efeito estrutural**, não só mensagem: ela decide se um nó
entra no grafo. Fazer isso depender de ler um campo discriminador dentro de um
código genérico é o tipo de regra que modelo pequeno erra. A classe é a forma.

## Consequências

- `PROPOSAL_REJECTED` é substituído. `PERMISSION_DENIED` colapsa em
  `unauthorized`; `QUARANTINE` em `malformed`.
- A ação do cliente deixa de ser *"remover da outbox e registrar o motivo"* sem
  dizer onde: em `domain_rule` o motivo está no grafo, no próprio nó de comando.
- O schema entra em `contratos/schema/` e ganha vetores de conformidade, como os
  tipos canônicos. Regra nova entra como código, não como parágrafo.
