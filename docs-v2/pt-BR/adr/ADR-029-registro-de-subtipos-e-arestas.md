---
id: adr-029-registro-de-subtipos-e-arestas
tipo: adr
status: aceito
data: 2026-08-06
emenda:
  - docs-v2/pt-BR/adr/ADR-021-portao-de-asset-em-avelino.md
fontes:
  - sessão de grilling 2026-08-06
  - docs-v2/pt-BR/adr/ADR-023-ontologia-de-grafo-no-v2.md
  - docs/caderno-2-protocol/01-graph-ontology.md (fonte de migração, medida)
---

# ADR-029 — O que entra no registro: subtipos herdados, dois casos de drift, duas formas de aresta

O ADR-023 fixou o estatuto — tipos-base fechados, subtipos em registro sob
portão — e deixou explícito que não decidia conteúdo. Este ADR decide o
conteúdo, em três frentes.

## 1. Subtipos herdados entram por antiguidade, com o débito registrado

Os **18 subtipos canônicos** do documento antigo entram no registro como estão,
sem passar pelo portão de minimalismo, marcados no registro com `herdado: true`.

| Tipo-base | Subtipos herdados |
| :--- | :--- |
| `PROFILE` | `AUTHENTICATION`, `PERSONA`, `ORGANIZATION`, `SYSTEM` |
| `CONTENT` | `DOCUMENT`, `MESSAGE`, `INTENT`, `THEME`, `TRANSLATION` |
| `ASSET` | `BALANCE_STATE`, `INVENTORY`, `PERMISSION`, `ROLE`, `CONSENT`, `LOCK` |
| `SPECIFICATION` | `SCHEMA`, `WORKFLOW`, `NETWORK_GOVERNANCE` |

O portão vale para todo subtipo novo, a partir daqui.

**Motivo.** Julgar 18 casos agora é trabalho sem consumidor: nenhum módulo está
sendo construído contra eles, e o julgamento seria feito sem a evidência de uso
que o próprio portão exige (critério 4, reusabilidade multidomínio). O campo
`herdado` torna o débito **visível e consultável** em vez de esquecido — quando
um subtipo herdado estorvar, ele será julgado com o caso concreto na mão.

Um portão com exceção declarada é honesto. Um portão com exceção tácita é o que
o repositório já teve.

## 2. `ASSET:INVITE` entra, `ASSET:REPUTATION` sai

Os dois casos de drift que o ADR-023 mandou ao portão, julgados.

**`ASSET:INVITE` entra.** Já é usado normativamente na topologia §4 do corpus v2
— removê-lo quebraria texto vigente. E passa no critério 3: admitir alguém sem
lhe conceder papel é relação que nenhum outro subtipo de `ASSET` expressa.

**`ASSET:REPUTATION` sai.** Falha no critério 1. Reputação acumulada tem regras
idênticas de validação, cifra e sincronização às de um `ASSET:BALANCE_STATE` —
que já existe e já é o que a ontologia usa para o *standing* de contribuição.
São o mesmo tipo com payload diferente. Existe como verbete no corpus antigo e
não tem uso normativo em lugar nenhum.

## 3. Aresta: duas formas, uma regulada e uma não

A medição sobre o documento antigo desmonta a suspeita de que a lista de verbos
canônicos tivesse sido violada.

| Forma | Em uso | Regra existente |
| :--- | :--- | :--- |
| composta `VERBO:DOMÍNIO:SPECIFIER` | 6 | os 5 verbos-raiz; **zero violações** |
| simples, token único | 21 | **nenhuma** |

O §2 do documento antigo escopa os cinco verbos-raiz (`RELATES`, `OWNS`,
`GOVERNS`, `INTERACTS`, `PARTICIPATES_IN`) à forma composta. As arestas simples
— `AUTHORED`, `MUTATES`, `GOVERNED_BY`, `SPENDS`, `CREDITS`, `AGGREGATES`,
`REQUIRES`, `BLOCKS` e outras 13 — sempre foram usadas e nunca foram
regulamentadas.

**Decisão:**

- Os **cinco verbos-raiz permanecem fechados**, para a forma composta. Verbo-raiz
  novo é mudança de protocolo.
- As **arestas simples formam registro**, como os subtipos. Crescem sob o mesmo
  portão de minimalismo.
- **Toda aresta, das duas formas, declara domínio e alcance como dado.**

## Domínio e alcance deixam de ser prosa

Hoje a ontologia diz em texto corrido quais tipos cada aresta liga —
*"`AGGREGATES` liga uma `ASSET:ROLE` a uma `ASSET:PERMISSION`"*. Prosa não
valida nada.

Pelo ADR-028, esquemas e listas de Contratos são **dado carregado em produção**.
O registro de arestas ganha domínio e alcance declarados, e Avelino recusa
aresta malformada mecanicamente.

Isto não introduz reasoner nem RDF. É uma tabela, lida por quem já valida.

## Alternativas consideradas

- **Passar os 18 herdados pelo portão agora.** Rejeitada: julgamento sem caso
  concreto viola o critério 4 do próprio portão.
- **Declarar as arestas simples fechadas.** Rejeitada: seriam 21 fechadas sem
  nenhum critério tendo sido aplicado a elas — o mesmo débito tácito, com
  aparência de rigor.
- **Adotar RDFS/OWL para domínio e alcance.** Rejeitada: a tabela entrega a
  validação; o reasoner traria inferência, que o ADR sobre projeção recusa
  separadamente.

## Consequências

- O ADR-021 cita `asset-reputation` ao justificar por que `ASSET` cobre o espaço
  de dano. A citação sai; o argumento não depende dela — os cinco subtipos
  restantes já cobrem escopo, admissão, bloqueio e consentimento.
- O registro vive em `contratos/schema/`, com `herdado` como campo de primeira
  classe.
- Com tipos e arestas como dado, o lint "tipo citado em prosa existe no
  registro" passa a ser possível. É o check que teria pego os dois casos de
  drift desta seção meses atrás.
- O documento de ontologia em `docs-v2` passa a ter duas partes: prosa
  normativa e registro. Não é mais migração de texto.
