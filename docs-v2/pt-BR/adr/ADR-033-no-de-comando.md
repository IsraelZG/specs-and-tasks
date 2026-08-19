---
id: adr-033-no-de-comando
tipo: adr
status: aceito
data: 2026-08-19
emenda:
  - docs-v2/pt-BR/adr/ADR-008-classes-de-comando-e-dicionario.md
fontes:
  - sessão de grilling 2026-08-19
  - docs-v2/pt-BR/adr/ADR-001-autoridade-logica.md
  - docs/caderno-2-protocol/04-automerge-integration-spec.md (§5, dois estados)
resolve:
  - questoes-abertas.md Q-13
---

# ADR-033 — O nó de comando: duas camadas, e persistência condicionada à autorização

## Duas camadas, não três

Existem **duas** camadas: o **grafo** e o **feed de documento efêmero**.

`Proposal` é envelope de transporte — `proposal_id` para idempotência, UCAN,
assinatura. `FeedRecord` é recibo de confirmação — cursor, hash, posição.
Nenhum dos dois é camada arquitetural, e tratá-los como tal foi erro de análise.

Os estados continuam sendo os dois que o corpus antigo já fixara: `pending`
(projeção local do proponente, não replicada) e `finalized` (durável, imutável).
É o que mantém o modelo livre de estado mutável em aresta.

Em Avelino: o cliente monta o nó, Avelino valida, Avelino escreve.

## O nó de comando

Um comando `duravel` cria um **nó no grafo** quando seu efeito é
não-comutativo, exige autorização de terceiro, ou dispara efeito externo.

- Arestas **saem** dele para os nós afetados quando a ordem se concretiza.
- Arestas **entram** nele para validá-lo — aprovação por outro mecanismo.
- Ele guarda quem ordenou, o que pediu e sob que autorização.

O tipo permanece `CONTENT:INTENT`.

## Persistência: autorização é o ingresso

**O nó só passa a existir para ator autorizado.** A verificação de capacidade
acontece antes da criação, não depois.

| Falha | Nó existe? |
| :--- | :--- |
| assinatura inválida, UCAN insuficiente, formato desconhecido | **não** |
| regra de domínio — saldo insuficiente, gravame, conta bloqueada | **sim, com o motivo** |

Quem não tem permissão não cria nó. Sem essa linha, recusa viraria primitiva de
escrita: bastaria enviar lixo para encher o grafo alheio.

Uma ordem legítima que falhou permanece, mostrando que foi tentada e por quê. É
fato de negócio — o que um auditor procura — e alimenta a detecção de anomalia
do ADR-024 em vez de sumir num log.

## Conteúdo não passa pelo nó de comando

Criar `CONTENT` não é operação não-comutativa, não consome nada e não exige
serialização. Não há hub.

Um rascunho é `CONTENT` **sem concessão de visibilidade**. Aprovar é uma aresta
`APPROVES`. Publicar é o sistema emitir a permissão de leitura para quem tem
direito. Visibilidade já vinha de `ASSET`; nenhum mecanismo novo é necessário.

## O agente não tem caminho próprio

O corpus antigo (`caderno-3-sdk/14`) diz que um agente atua no grafo
*"exclusivamente via `CONTENT:INTENT`"*. Isso está **superado** e não migra.

O ADR-007 verifica capacidade no comando, não no chamador, e o ADR-015 fixa que
o agente não tem privilégio: interface e agente são dois chamadores iguais do
mesmo catálogo. Um agente que cria um post usa o mesmo comando que um humano
usaria — e obtém rascunho pelo mesmo mecanismo de visibilidade.

## Emenda ao ADR-008

O ADR-008 aposentou `CONTENT:INTENT` afirmando que *"não há terceiro nome para a
mesma coisa em outro momento do ciclo"*. **A premissa era falsa**: proposta,
registro e nó não são a mesma coisa.

| Termo | O que é | Onde vive |
| :--- | :--- | :--- |
| proposta | envelope assinado do cliente | outbox local; fora do grafo oficial |
| registro | entrada de feed que confirma e ordena | change feed |
| `CONTENT:INTENT` | o nó que o registro confirma | grafo |

O que o ADR-008 corretamente aposenta continua aposentado: não se diz "intent"
para designar a fase do ciclo. O tipo de nó permanece.

## Consequências

- `SyncError` precisa ser definido e `PROPOSAL_REJECTED` precisa ser separado em
  falha de autorização e falha de regra de domínio. Sem isso o corte acima não é
  expressável. Ver Q-16.
- O modelo da securitizadora passa a se expressar em termos do superapp:
  `MovementOrder` é o nó de comando, `ApprovalStep` são arestas `APPROVES`
  entrando nele, `Movement` são as arestas de saída mais os nós de saldo, e
  `HolderAccount` é projeção sobre a linhagem de `ASSET:BALANCE_STATE`.
- `MovementOrder.state` (`pending`/`approved`/`rejected`/`executed`) é campo
  mutável e **some**: o estado é derivado das arestas — aprovado quando as
  `APPROVES` satisfazem a regra, executado quando existem as arestas de saída.
- Falta definir o corte entre comando durável trivial e não-trivial de forma
  operacional. O critério adotado aqui — não-comutativo, autorização de terceiro,
  ou efeito externo — precisa virar teste, não julgamento.
