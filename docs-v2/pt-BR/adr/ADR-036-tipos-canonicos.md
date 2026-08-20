---
id: adr-036-tipos-canonicos
tipo: adr
status: aceito
data: 2026-08-19
fontes:
  - sessão de grilling 2026-08-19
  - C:\Dev2026\securitizadora\ESTADO-E-DECISOES.md (D-20, adotada)
  - docs-v2/pt-BR/adr/ADR-035-entrada-completa-e-determinismo.md
---

# ADR-036 — Tipos canônicos: numérico e temporal

## Procedência

A parte numérica **adota a D-20** do projeto Securitizadora, que já a especificou
com mais rigor do que este corpus tinha. Não é decisão nova; é adoção, e a
direção importa: o superapp incorpora o que o produto provou, em vez de o
produto se dobrar a um corpus que estava calado.

A parte temporal é nova, e existe porque o corpus só tem um tipo onde precisa de
três.

## Numérico

Nenhum valor de domínio é ponto flutuante. Todo número carrega **valor inteiro,
unidade e escala**, e o inteiro é serializado como **texto** — JSON não tem
int64 e o limite seguro do JavaScript é 9.007.199.254.740.991.

```jsonc
// valor monetário — R$ 100,00
{ "value": "10000", "unit": "BRL", "unit_system": "iso4217", "scale": 2 }

// quantidade — 1,5 kg
{ "value": "1500", "unit": "KGM", "unit_system": "unece_rec20", "scale": 3 }

// taxa — 1,5% ao mês
{ "mantissa": "150", "scale": 4, "period": "P1M" }
```

Dinheiro e quantidade têm **a mesma forma**, diferindo apenas no registro da
unidade. É o que permite usar o tipo para peso, volume e contagem sem inventar
um segundo mecanismo.

### Registros de unidade

| `unit_system` | Registro | Uso |
| :--- | :--- | :--- |
| `iso4217` | ISO 4217 | moeda; o padrão também define o expoente de unidade menor |
| `unece_rec20` | UN/CEFACT Rec. 20 | comércio — **é o que a NFe usa** |

O código de unidade sozinho é ambíguo: `BRL` e `KGM` vêm de registros
diferentes. `unit_system` remove a ambiguidade por um campo.

### Escala

`scale` é **explícito e inteiro**, não string. É inteiro pequeno; representá-lo
como texto não ganha segurança e cria comparação `"2"` contra `2`.

Ele não é derivado da ISO 4217, ainda que para valor pagável coincida. Preço
unitário legitimamente excede a unidade menor da moeda — R$ 0,00035 existe. O
catálogo versionado de moedas declara as escalas **admitidas** por moeda.

### Taxa carrega período

Taxa sem período não é número; é ambiguidade. `period` usa duração ISO 8601
(`P1M`, `P1Y`, `P1D`).

### Arredondamento nunca é implícito

Toda divisão, conversão ou distribuição declara **modo, escala, passo e política
de resíduo** na specification efetiva. O avaliador usa decimal de precisão
arbitrária e devolve a representação canônica.

Isto é pré-requisito do ADR-035: sem política de arredondamento declarada, as
duas execuções da mesma regra divergem por motivo que nenhuma assinatura detecta.

## Temporal

O corpus usa `number` em milissegundos Unix para tudo — `created_at`,
`valid_from`, `effective_at`, `executed_at`, `signed_at`. Um tipo só, onde há
três coisas distintas.

**Instante e data civil não são o mesmo tipo.** "Vence dia 10" é data civil num
fuso, não um instante. Gravá-la como instante obriga a escolher fuso na escrita e
perde a intenção; depois, horário de verão desloca o vencimento. Para contrato,
parcela, competência e data-base, isso é defeito.

| Tipo | Forma | Para |
| :--- | :--- | :--- |
| `instant` | `number`, ms Unix | quando algo aconteceu — assinatura, confirmação, tentativa |
| `civil_date` | `{ "date": "YYYY-MM-DD", "tz": "America/Sao_Paulo" }` | quando algo vence ou produz efeito |
| `period` | `"YYYY-MM"` | apuração, competência, fechamento |

`instant` permanece ms Unix por compatibilidade com o corpus inteiro. Os outros
dois são novos.

O corpus já dava o sinal: `signed_at: number; // ms Unix, **com fuso
registrado**`. O fuso estava sendo guardado à parte porque o tipo não o carregava.

## Consequências

- Campos existentes que são vencimento, competência ou data-base migram de
  `number` para `civil_date` ou `period`. São poucos e estão nos arquivos do
  perfil de securitização.
- O catálogo de moedas e escalas admitidas é dado versionado em Contratos, não
  constante em código.
- `contratos/schema/tipos-canonicos.json` passa a existir como o schema desses
  tipos, e `contratos/conformidade/` como os vetores que o provam. É o primeiro
  artefato executável de Contratos.
- Falta declarar quais datas de negócio são derivadas da operação e quais são
  capturadas do relógio (ADR-035). A maioria é derivada.
