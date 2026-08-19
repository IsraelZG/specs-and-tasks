---
id: adr-030-disjuncao-como-specification
tipo: adr
status: aceito
data: 2026-08-06
fontes:
  - sessão de grilling 2026-08-06
  - docs-v2/pt-BR/adr/ADR-025-gramatica-de-perfil-regulatorio.md
  - docs-v2/pt-BR/adr/ADR-029-registro-de-subtipos-e-arestas.md
---

# ADR-030 — Disjunção é `SPECIFICATION`, não aresta

## O que faltava

A gramática de perfil do ADR-025 tem quatro operadores — `elevar`,
`introduzir`, `travar`, `condicionar` — e todos os quatro restringem **um**
controle. Nenhum expressa *"estes dois nunca coexistem no mesmo `PROFILE`"*.

Isso é segregação de deveres, e para o perfil de securitização não é
refinamento: quem origina não aprova, quem custodia não concilia. Uma busca no
corpus v2 por disjunção, exclusão mútua ou segregação retorna **zero
ocorrências** — os únicos vizinhos são gravames, que são outra coisa.

## Decisão

Disjunção é um nó **`SPECIFICATION`** de natureza declarativa, que enumera o
conjunto de papéis mutuamente exclusivos. Os papéis apontam para ela por
`GOVERNED_BY`.

Nenhum mecanismo novo: `SPECIFICATION` já é o tipo-base de contratos formais, já
tem natureza declarativa, e já é avaliada pelo motor de regra de Avelino.

## Por que não é aresta

**Aresta negativa é incoerente aqui.** O §1 da ontologia é explícito: nós são
substantivos, arestas são verbos. Uma aresta é fato autorado e assinado — "isto
aconteceu". Uma disjunção não é fato sobre o mundo; é **lei sobre o mundo**: nada
aconteceu, e é exatamente isso que ela garante. E há tipo de nó para lei.

Três razões estruturais, além da ontológica:

1. **Disjunção é simétrica; aresta é dirigida.** Uma aresta de A para B exigiria
   a recíproca, e nada garantiria que as duas existissem. É o mesmo defeito de
   codificar a restrição com dois `condicionar`.
2. **Disjunção é n-ária.** "Originador, aprovador e custodiante são mutuamente
   exclusivos" é fato sobre um conjunto. Aresta é binária: seriam três pares, e
   a intenção se perderia na decomposição.
3. **Aresta tem autor e momento.** Quem assinaria "estes papéis nunca
   coexistem"? Não é evento; é regra vigente — com evolução por `EXTENDS` e
   `SUPERSEDED_BY`, que `SPECIFICATION` já tem.

### O que parece aresta negativa e não é

A **lápide** (`weight = 0`) é retratação: fato positivo, autorado e assinado —
"eu retrato". `BLOCKS` é preferência de um peer, avaliada como filtro de leitura
na montagem do feed, e a ontologia já diz que não é garantia criptográfica.
Nenhuma das duas é restrição sobre estados possíveis.

## Onde é verificada

Em Avelino, ao validar a proposta que concederia o papel — mesmo portão do
ADR-021, que já incide sobre `ASSET` e do qual `ASSET:ROLE` é subtipo. A
concessão que violaria a disjunção é recusada como qualquer outra proposta
inválida.

## O perfil não ganha operador

A gramática do ADR-025 segue com quatro operadores. Um perfil regulatório que
exija segregação de deveres usa `introduzir` para exigir que a `SPECIFICATION`
de disjunção exista — não para expressar a disjunção.

A distinção importa: a disjunção é lei do grafo, válida para todo produto que a
declare. O perfil apenas a torna **obrigatória** no seu escopo.

## Torna concreto um ponto em aberto

O terceiro item não decidido do ADR-025 — aplicação de perfil a rede viva —
deixa de ser hipotético. Uma disjunção introduzida sobre uma rede onde alguém
**já detém os dois papéis** é o caso real do cliente que decide se regular depois
de já operar.

O ADR-025 previu o problema em abstrato; a disjunção fornece o primeiro caso
concreto, e ele não é raro. Continua em aberto — mas agora com instância.

## Consequências

- O registro do ADR-029 ganha uma `SPECIFICATION` cujo payload é um conjunto de
  referências a subtipos, não um schema de campos. O formato precisa admitir
  isso.
- Verificar disjunção exige consultar os papéis que o `PROFILE` já detém. É
  travessia, e o ADR-021 já a faz ao validar escopo — não é caminho novo.
- Disjunção entre `ASSET:PERMISSION` (e não só entre `ASSET:ROLE`) fica
  disponível pelo mesmo mecanismo, sem decisão adicional.
