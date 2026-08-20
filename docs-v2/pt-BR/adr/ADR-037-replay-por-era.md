---
id: adr-037-replay-por-era
tipo: adr
status: aceito
data: 2026-08-19
fontes:
  - sessão de grilling 2026-08-19
  - C:\Dev2026\securitizadora\SPEC-ENVELOPE.md (§5, escada de versões)
  - docs-v2/pt-BR/adr/ADR-036-tipos-canonicos.md
---

# ADR-037 — Replay valida por era, e o regime de bootstrap vira concessão

## Contexto

Um produto está gravando fatos hoje, num substrato interino, para serem
replicados no grafo canônico depois. Os fatos são definitivos; o substrato é
descartável.

O envelope de autorização desse produto já resolve a maior parte pelo lado dele:
uma escada de versões (`v: 1` agora, `v: 2` quando existirem nós `PROFILE` e
`ASSET:PERMISSION`, `v: 3` quando existirem vínculos chave↔identidade), com dois
princípios que este ADR adota — **a versão declara a era**, sem campo de motivo
por ausência, e **nenhuma versão faz backfill**.

O que faltava era a outra metade: Avelino nunca disse se aceita.

## Decisão 1 — Avelino aceita eventos de era anterior

Um evento cujo envelope declara era sem vínculo chave↔identidade **entra no grafo
canônico**. A validação de um ato histórico usa as regras vigentes na era do ato.

Isto não é concessão: é a regra que o próprio protocolo já tem. `KeyIdentityBinding`
determina que *"a validação de um ato usa o vínculo vigente no instante do ato"*.
Se no instante do ato não existia vínculo, não há vínculo a violar.

**Custo aceito:** o validador de Avelino carrega um ramo permanente, com
predicado na versão do envelope. É ramo fechado — a escada de versões é finita e
não faz backfill, então o conjunto de eras é conhecido.

### Por que não vínculo sintético

Fabricar um `KeyIdentityBinding` retroativo afirmaria que o ator estava vinculado
a uma identidade legal em data na qual isso não foi verificado. É afirmação por
evento sobre um fato que não ocorreu, e o ADR-032 recusa exatamente materializar
o que ninguém declarou.

## Decisão 2 — o regime de bootstrap vira uma concessão de era

Eventos autorizados pelo regime interino de administrador único apontam para
**um** nó `ASSET:PERMISSION` que descreve o regime, com janela de vigência.

A assimetria que justifica tratar este caso diferente do anterior:

| | Pode ser sintetizado com honestidade? |
| :--- | :--- |
| vínculo chave↔identidade | **não** — é afirmação por ator sobre verificação que não houve |
| concessão de era | **sim** — é afirmação única e verdadeira sobre o regime que de fato vigorou |

"A autorização entre a data X e a data Y era administrador único" é fato
verificável, e registrá-lo como nó torna o modelo de capacidade uniforme: todo
ato aponta para uma concessão, sem exceção permanente.

A concessão de era é assinada pela autoridade, com vigência fechada. Ela não
concede nada no presente.

## Decisão 3 — a nomenclatura do produto alinha ao superapp

Onde produto e plataforma divergirem em nome ou modelo, **o produto alinha**. A
divergência observada é deriva de especificação durante o desenvolvimento, não
decisão de domínio.

Isso vale nos dois sentidos já exercidos nesta sessão: o superapp adotou os tipos
numéricos do produto (ADR-036, D-20) porque o produto os especificou melhor; o
produto alinha nomenclatura de identidade e de valores porque a plataforma é a
referência de modelo.

## Consequências

- A forma canônica de valor é a do ADR-036 — `{value, unit, unit_system, scale}`.
  As demais formas em circulação são recusadas pelos vetores de conformidade,
  inclusive `{currency, scale, amount}` e `{value, type, decimals}`.
- `actor.kind: cadastro` fica adiado para a era em que existirem nós `PROFILE`.
  A informação necessária já é gravada hoje em `on_behalf_of`, então a decisão
  não bloqueia gravação.
- **A identidade legal continua sem tipo de nó definido.** Ver Q-17. É o
  pré-requisito do mapeamento de `cadastro`, e não foi decidida aqui.
- Retenção sob LGPD e retenção obrigatória de instituição financeira precisam ser
  reconciliadas antes de a identidade legal ser definida. Ver Q-18.
