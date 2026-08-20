---
id: adr-034-trabalho-pendente-derivado-do-grafo
tipo: adr
status: aceito
data: 2026-08-19
fontes:
  - sessão de grilling 2026-08-19
  - docs-v2/pt-BR/adr/ADR-033-no-de-comando.md
  - docs/caderno-4-governance/03-specification-lifecycle-and-rfcs.md (§3.5, posse determinística)
  - C:\Dev2026\securitizadora\HANDOFF-ZEN-PGMQ.md (prova do mecanismo alternativo)
resolve:
  - questoes-abertas.md Q-14
---

# ADR-034 — Trabalho pendente é derivado do grafo; a fila não é um store

## Decisão

Não existe fila como armazenamento separado. **Trabalho pendente é uma consulta:**
nó que ainda não tem a aresta de conclusão que o seu tipo de trabalho exige.

Três planos, com naturezas distintas:

| Plano | Conteúdo | Persistência |
| :--- | :--- | :--- |
| grafo | intenção, tentativa, resultado, evidência | append-only, replicado |
| derivação | o conjunto pendente | projeção; reconstruível a qualquer momento |
| canal efêmero | quem está vivo, quem assumiu o quê | descartável, sem garantia de entrega |

O mesmo padrão serve a **efeito externo**, **passo de workflow** e **validação de
conteúdo**. Um post sem a aresta de visibilidade e um `CONTENT:INTENT` sem a
aresta de emissão são o mesmo tipo de pendência, com specs diferentes.

## Por que não um store de fila

Uma fila em store próprio — PGMQ, tabela de outbox, broker — pode **divergir** do
ledger, e evitar essa divergência exige disciplina permanente.

Pendência derivada não pode divergir: ela *é* uma leitura da verdade.
Reconstrução é gratuita, e substituir o mecanismo de despacho não move dado
nenhum. A propriedade que a forma outbox persegue por vigilância, esta obtém por
construção.

PGMQ segue sendo adaptador legítimo onde a autoridade roda sobre Postgres. Ele
não entra no modelo.

## A tentativa é gravada antes da chamada

**A ordem é obrigatória:**

```
CONTENT:LOG (tentativa, com chave de idempotência) → chamada externa → CONTENT (resultado)
```

Sem isso, uma queda entre a chamada e a gravação deixa o nó ainda pendente, e o
reprocessamento emite o efeito duas vezes.

Com isso, tentativa **sem** resultado tem significado próprio: *desfecho
desconhecido*. A recuperação **reconcilia com o provedor**; ela nunca repete
cegamente.

A chave de idempotência deriva do **id do nó de intenção**, que é estável. Toda
repetição produz a mesma chave, e o provedor deduplica.

A política de retry — quantas tentativas, com que intervalo, o que é falha
definitiva — é declarada na `SPECIFICATION` que governa aquele tipo de trabalho.

## Posse: determinística, e fora do caminho crítico

Quando houver mais de uma instância, a posse é **determinística**:
`hash(node_id)` seleciona o processador dentro do conjunto vivo. Não há
negociação de lease por nó. É a mesma regra que o corpus antigo já adotara para
posse de linhagem, e pela mesma razão: pega-quem-agarra-primeiro não é
reproduzível.

O canal efêmero carrega apenas **presença**. Ele não pode carregar trava, porque
`ephemeral-messages` não garante entrega e não é prova de operação.

**Isto não está no caminho crítico.** Como toda chamada externa é idempotente por
construção, duas instâncias assumindo o mesmo nó gastam trabalho — não corrompem
estado. Com uma instância, não é preciso coordenação alguma.

## A outbox do cliente permanece

Ela é o único mecanismo de fila que sobrevive como store, e por uma razão que não
se aplica aos demais: o cliente pode estar **offline** e ainda não ter alcançado
o grafo. Não se deriva pendência de um grafo em que o cliente não escreve.
Especificada em `sdk/sqlite-schema.md` §6, sem alteração.

## Consequências

- A `EffectDispatchPort` que vinha sendo proposta deixa de ser mecanismo próprio.
  O que resta de contrato é o **conector** — que já tem `ConnectorCallEvidence` e
  idempotência por `external_ref` — mais a spec de retry por tipo de trabalho.
- O requisito órfão de `sdk/connectors.md` §2 ganha dono: quem reentrega é o
  agente de sistema que varre pendências.
- `human_task` com `timeout_ms` do motor de workflow é predicado sobre o mesmo
  conjunto pendente: "pendente há mais de T". Nenhum mecanismo novo.
- Uma projeção indexando o conjunto pendente é permitida e recomendada por
  desempenho. Como toda projeção, é reconstruível e não é fonte.
- Falta declarar, por tipo de trabalho, **qual aresta conta como conclusão**.
  Sem isso a consulta de pendência não é definível. É conteúdo de SPEC, não
  decisão de arquitetura.
