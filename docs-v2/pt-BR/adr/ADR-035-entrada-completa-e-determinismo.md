---
id: adr-035-entrada-completa-e-determinismo
tipo: adr
status: aceito
data: 2026-08-19
fontes:
  - sessão de grilling 2026-08-19
  - docs-v2/pt-BR/adr/ADR-014-tres-camadas-de-regra.md
  - C:\Dev2026\securitizadora\HANDOFF-ZEN-PGMQ.md (§4.2 e §4.3)
---

# ADR-035 — Entrada completa: não-determinismo é parâmetro, não ambiente

## O problema que isto resolve

O ADR-014 manda a **mesma regra rodar duas vezes**: Marilda calcula para mostrar,
a autoridade recalcula para confirmar. Se a regra ler o relógio, os dois
resultados divergem — o usuário vê um valor e assina outro. Nenhuma assinatura
detecta isso, porque o código é legítimo e o autor é legítimo.

E o relógio **não pode ser eliminado**: contrato, parcela, taxa, juros e mora
dependem de data. Proibir seria proibir o domínio.

## Decisão

O motor de regra recebe uma **entrada completa**. Tudo que ele buscaria do
ambiente é parte da entrada.

1. A **primeira** avaliação captura os valores não-determinísticos — relógio,
   cotação externa, qualquer leitura de mundo.
2. Os valores capturados são gravados no nó ou aresta que aquele ato já produz
   de qualquer forma (o registro de assinatura, a ordem, a proposta).
3. A autoridade **valida a plausibilidade** de cada valor capturado contra faixa
   declarada na `SPECIFICATION` — tolerância de relógio, fonte e validade de
   cotação.
4. A **segunda** avaliação consome os valores gravados. Ela não lê o ambiente.

O motor permanece puro. O não-determinismo foi içado para fora dele.

## O runtime não expõe ambiente

Sem relógio, sem aleatoriedade, sem rede, sem filesystem, sem estado global —
e isso **não é trava de segurança**. É o que força o autor a declarar a
dependência como entrada, em vez de contrabandeá-la.

JavaScript nas specs permanece permitido. O autor assina, a rede admite o autor
(ADR-026), e o hash mais a assinatura resolvem a classe de autor malicioso.
Assinatura não resolve divergência entre execuções; entrada completa resolve.

**O teto de execução permanece**, por razão diferente das acima: um laço infinito
numa `SPECIFICATION` trava a autoridade, e a autoridade é única.

## A trilha de auditoria não substitui a faixa

O ledger é encadeado por hash, os vínculos têm vigência e os pacotes de evidência
são preservados. Isso prova **o que foi gravado** — não que o valor gravado fosse
verdadeiro no instante do ato.

A faixa de plausibilidade é o que converte "o cliente afirmou que eram 15h" em "a
autoridade concordou que era plausivelmente 15h". É uma checagem limitada, com o
parâmetro visível na spec e, portanto, auditável.

## Encaixe na evidência de avaliação

Os valores capturados são **parte da entrada**, então `input_hash` já os cobre.
Nenhuma estrutura nova: o requisito é que a entrada esteja **completa antes de
ser hasheada**.

A evidência de uma avaliação permanece a do contrato portátil: versão da
specification, `decision_hash`, família e versão do motor, `input_hash`,
`output_hash`, `trace_hash`.

## O dividendo: a terceira execução

Uma disputa ou auditoria anos depois reproduz o cálculo **exatamente** —
specification versionada, versão do motor e entradas gravadas. Sem entrada
completa, essa reprodução é impossível, porque o ambiente da época não existe
mais.

É o que torna verdadeiro o "recálculo retroativo correto por construção" que o
modelo contábil-fiscal já pressupõe.

## Em aberto

- Quais datas de negócio são **derivadas** da operação (competência, vencimento,
  data-base) e quais são **capturadas** do relógio. A maioria é derivada; a lista
  precisa ser explícita, porque capturar o que era derivável polui a evidência.
- Faixas iniciais de tolerância de relógio e de validade de cotação.
