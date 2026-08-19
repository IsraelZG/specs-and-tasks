---
id: adr-032-inferencia-e-projecao
tipo: adr
status: aceito
data: 2026-08-06
fontes:
  - sessão de grilling 2026-08-06
  - docs-v2/pt-BR/adr/ADR-001-autoridade-logica.md
  - docs-v2/pt-BR/adr/ADR-029-registro-de-subtipos-e-arestas.md
---

# ADR-032 — Inferência é projeção, nunca registro

## O que provoca esta decisão

O ADR-029 declarou domínio e alcance de aresta como dado. É o mesmo material com
que RDFS e OWL fazem **inferência**: se `ensina` tem domínio `Professor` e o
grafo diz que Bob ensina, o reasoner conclui que Bob é `Professor` e materializa
o fato.

Ter o insumo torna a tentação real. Esta decisão traça a linha antes que alguém
a atravesse por engano.

## A linha não é "não derive"

A plataforma já deriva, e no caminho mais sensível que tem:
`ASSET:PERMISSION` é *definida por query de traversal*. Decidir se alguém pode
ler algo é percorrer o grafo e concluir. Proibir derivação proibiria o modelo de
permissões.

A linha correta é outra: **derivação pode informar uma decisão; nunca pode virar
nó ou aresta.**

## Decisão

| | Permitido | Proibido |
| :--- | :--- | :--- |
| Derivar para decidir | sim — é o que a validação de capacidade já faz | — |
| Derivar para exibir | sim — camada de vista e porta de leitura | — |
| Cachear a derivação | sim — projeção local, não replicada | — |
| **Materializar como nó ou aresta** | — | **sim, sempre** |

Um fato inferido não tem autor e não tem assinatura. O feed autoritativo é
composto de registros assinados; um nó sem assinatura não tem como entrar nele
sem que alguém minta sobre quem o produziu.

## A condição que faz derivação ser segura

Derivação usada em **decisão de autoridade** tem de ser reproduzível a partir do
feed autoritativo sozinho.

Disso decorre um requisito, não uma proibição: **as regras de derivação são nós
`SPECIFICATION`**. Elas replicam, versionam e são sucedidas como qualquer outro
contrato formal, e duas réplicas da autoridade não podem discordar por estarem
rodando versões diferentes de um motor.

Uma regra de derivação que viva fora do grafo — no código de uma réplica, num
arquivo de configuração local — reintroduz exatamente a divergência que o
ADR-001 eliminou ao trocar reconciliação P2P por autoridade lógica.

Isto não é mecanismo novo. É o Zen Engine avaliando `SPECIFICATION` de natureza
executável, que o ADR-014 já colocou na camada de autoridade.

## Consequências

- Nenhum reasoner externo entra na plataforma. Domínio e alcance do ADR-029
  servem para **recusar aresta malformada**, não para deduzir tipo de nó.
- Uma inferência que queira produzir efeito no grafo emite **proposta**, e a
  proposta passa pelo mesmo portão de qualquer outra: capacidade verificada
  (ADR-007) e, se envolver `ASSET`, verificação explícita (ADR-021). Um motor de
  regra não tem privilégio que um agente não teria.
- Projeção inferida pode ser cacheada à vontade: projeções já são locais e não
  replicadas, e nada que esteja nelas é contrato.
- O `docs-v2` ganha uma proibição verificável: nenhuma escrita no grafo pode ter
  origem que não seja um registro assinado. A suíte de conformidade de Avelino
  pode testá-la diretamente.

## Alternativas consideradas

- **Permitir materialização com o motor como autor.** Rejeitada. Faria a
  autoridade assinar conclusões, e a assinatura deixaria de significar "alguém
  declarou" para significar "alguma versão de algum motor concluiu". A cadeia de
  autoria perde o sentido que a torna útil.
- **Permitir inferência sem exigir que as regras sejam `SPECIFICATION`.**
  Rejeitada. É o caso de divergência entre réplicas, e a autoridade lógica do
  ADR-001 existe justamente para não ter esse caso.
