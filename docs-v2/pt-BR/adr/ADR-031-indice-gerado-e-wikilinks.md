---
id: adr-031-indice-gerado-e-wikilinks
tipo: adr
status: aceito
data: 2026-08-06
fontes:
  - sessão de grilling 2026-08-06
  - docs/conceitos/ (174 verbetes, medidos)
  - superapp/packages/design-system/src/metadata/components.index.json (padrão reusado)
---

# ADR-031 — Índice gerado, backlinks e `[[slug]]` no corpus v2

## O diagnóstico, medido

O wiki v1 não falhou por estar vazio nem por falta de metadado:

| Medida | Valor |
| :--- | :--- |
| verbetes | 174 |
| escritos (não-placeholder) | 162 — 93% |
| com `aliases` no frontmatter | 169 |
| tamanho mediano de um verbete | 4 KB |
| `_inventario.md` | **34 KB / 338 linhas** |
| `_indice.md` do v2 | 1,4 KB / 14 conceitos |

Os dois sintomas relatados têm causas distintas.

**"Agentes não localizam o texto."** O `_inventario.md` é inventário — traz
fontes e ondas — não índice de consulta. Carregá-lo custa caro, então o agente
faz `grep`; o `grep` devolve mais tokens que o índice custaria **e** devolve o
trecho errado. O v2 acertou a forma sem perceber: ~100 bytes por conceito.
Extrapolado para 174, o índice inteiro cabe em ~17 KB — **mais barato que um
`grep`**.

**"Conceitos não atualizados depois."** Não há backlinks. Editar a definição não
revela o raio de impacto; editar um caderno não avisa o verbete.

A causa de fundo é conhecida: a regra *"uma definição por conceito, linke não
copie"* vive no `CLAUDE.md` **em prosa**, e o `/verificar` só roda quando alguém
lembra. É a Regra M6 outra vez — prosa não segura, guard executável segura.

## Decisão

Quatro peças, todas reuso de padrão já provado neste repositório.

**1. Índice gerado e gitignored**, como `tasks/INDEX.md`. Um script lê o
frontmatter (`name`, `title`, `aliases`, `status`) e emite o índice. Índice à mão
apodrece; índice gerado não pode.

**2. Formato JSON**, como `components.index.json` do design system — 46
componentes, descoberta barata por entrada, arquivo completo só quando é preciso
raciocinar. Mesmo problema, solução já validada no código de produção.

**3. Backlinks no mesmo script.** Varrer `[[slug]]` e inverter dá
`slug → arquivos que citam`. É o raio de impacto que o v1 nunca teve.

**4. Um check novo no `/verificar`:** *título de seção que casa com um conceito
conhecido, em arquivo que não é o dele*. Redefinição quase sempre se anuncia com
um heading — sinal alto, ruído quase nulo. Link quebrado e órfão o `/verificar`
já pega.

## `[[slug]]` volta no corpus v2

O `docs-v2` tem **zero wikilinks**: abandonou `[[slug]]` e usa caminhos
explícitos em `fontes:`. Foi troca de convenção sem decisão registrada, e é a
origem das 122 referências cruzadas em 68 dos 105 arquivos.

O v2 readota `[[slug]]` para citação de conceito. O motivo decide sozinho:
**wikilink sobrevive a mover arquivo**, e mover arquivo é exatamente o que a
migração para o repositório novo vai fazer com todos eles. `fontes:` continua
com caminho, porque aponta para proveniência, não para definição.

## Por que não RDF, triple store ou SPARQL

Para 174 conceitos, é maquinaria cara para um problema que um índice gerado
resolve. O ganho que se atribui ao grafo de conhecimento — descoberta sem varrer,
impacto de mudança, consistência — vem inteiro das quatro peças acima, por ~50
linhas de script.

Reavaliar se o corpus passar de ~1000 conceitos ou se surgir consulta relacional
real ("todo conceito que depende de X e é normativo em Y").

## Converge com a ontologia

Se tipos e arestas vivem em `contratos/schema/` como dado (ADR-028, ADR-029),
alimentam o **mesmo** índice. Um mecanismo, dois consumidores — e o lint "tipo
citado em prosa existe no registro" cai de graça, que é o check que teria pego o
drift de `ASSET:INVITE` e `ASSET:REPUTATION` meses atrás.

## Consequências

- Migrar as 122 referências para `[[slug]]` entra no plano de migração. É
  mecânico, e o backlink resultante é o que valida que a migração ficou íntegra.
- O índice e os backlinks são artefatos gerados: gitignored, nunca commitados,
  nunca fonte.
- O script precisa rodar em algum gatilho, não só sob demanda. Sob demanda é
  exatamente o regime do `/verificar` que falhou.
- Os 12 placeholders do v1 ficam visíveis no índice por `status`, em vez de
  serem descobertos ao abrir o arquivo e achar um ponteiro para outro lugar.
