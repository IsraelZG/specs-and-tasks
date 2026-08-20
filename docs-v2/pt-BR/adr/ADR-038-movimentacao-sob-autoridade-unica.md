---
id: adr-038-movimentacao-sob-autoridade-unica
tipo: adr
status: aceito
data: 2026-08-19
fontes:
  - sessão de grilling 2026-08-19
  - docs/caderno-2-protocol/01-graph-ontology.md (§2.2, hub e âncoras)
  - docs/caderno-2-protocol/04-automerge-integration-spec.md (§4.3, merge aditivo)
  - docs/caderno-3-sdk/01-sqlite-and-projections-schema.md (saldo é payload do head)
  - docs/caderno-3-sdk/17-contabil-fiscal-rh-reference-spec.md (§1, partida dobrada nativa)
  - docs/caderno-4-governance/03-specification-lifecycle-and-rfcs.md (§3.5, o que caduca)
resolve:
  - questoes-abertas.md Q-15
---

# ADR-038 — Movimentação de valor sob autoridade única

## O que migra

O modelo do corpus antigo entra no v2 **sem a maquinaria que existia por causa do
P2P**.

| Elemento | Migra | Por quê |
| :--- | :--- | :--- |
| hub de operação (`CONTENT:INTENT`) | **sim** | fato n-ário: um débito, N créditos |
| `SPENDS` no head consumido | **sim** | auditoria verificável por terceiro |
| `CREDITS` no `entity_id` do destino | **sim** | crédito é comutativo |
| saldo como payload do head | **sim** | e nunca `SUM(weight)` de arestas |
| partida dobrada nativa | **sim** | um `SPENDS`, N `CREDITS` |
| eleição de validador, quórum K-de-N | **não** | removido pelo ADR-001 |
| lease de líder, anel de custódia | **não** | idem |
| merge aditivo de créditos concorrentes | **não** | ver abaixo |

## Por que as âncoras sobrevivem

A linhagem já aponta o head consumido pelo parent do nó de saldo, e a autoridade
única já impediria gasto duplo verificando saldo. As âncoras parecem redundantes.

Elas não são, por uma razão que não é técnica e sim de confiança: com `SPENDS`
apontando o head exato, **um auditor que replique o feed verifica
estruturalmente** que nenhum head foi consumido duas vezes — sem precisar
confiar na autoridade. Sem a âncora, a ausência de gasto duplo passa a ser
afirmação da autoridade sobre si mesma.

Numa securitizadora, é a diferença entre um auditor conferir e um auditor
acreditar.

## Por que o merge aditivo sai

Créditos concorrentes bifurcando a linhagem do ativo de destino é um evento do
mundo sem serializador único. A autoridade **ordena**; ela não reconcilia.

Clientes offline continuam propondo concorrentemente — mas suas propostas chegam
à autoridade, que as sequencia. Não existe bifurcação a mesclar, e portanto não
existe regra de mesclagem a especificar.

Isto elimina uma classe inteira de spec e de teste.

## Saldo é payload, não soma

A plataforma **não** soma peso de aresta para calcular saldo. O saldo vigente é o
payload do head da linhagem de `ASSET:BALANCE_STATE`. As arestas registram
causalidade e autoria; os montantes ficam cifrados em payloads individuais.

É propriedade de privacidade deliberada: a camada de banco plano não enxerga
valor. Quem for escrever conciliação precisa saber disso antes da primeira query.

`asset_balances` é projeção reativa alimentada pelo head — não agregação.

## Contabilidade classifica; ela não define

Partida dobrada já é nativa na forma um `SPENDS` / N `CREDITS`. A contabilidade
**classifica** esses movimentos em contas, por regra Zen numa `SPECIFICATION`
contábil parametrizável por jurisdição. Ela não é um segundo modelo de
movimentação.

## Mapeamento do produto

| Securitizadora | Superapp |
| :--- | :--- |
| `MovementOrder` | o nó de comando (ADR-033) |
| `ApprovalStep` | arestas `APPROVES` entrando nele |
| `Movement` | as arestas de saída mais os nós de saldo resultantes |
| `HolderAccount` | projeção sobre a linhagem de `ASSET:BALANCE_STATE` |
| `MovementOrder.state` | **derivado** das arestas; o campo mutável some |

## Consequências

- O documento normativo precisa ser escrito em `docs-v2/pt-BR/protocolo/`. Este
  ADR fixa o recorte; o texto não existe.
- Quem migrar **não pode copiar `caderno-4/03` §3.5 ao pé da letra** — aquele
  texto descreve o aparato de validadores que caducou.
- A serialização por linhagem deixa de ser política declarável na SPEC do ativo.
  Com autoridade única, não há modo `leader` nem `quorum` a escolher.
