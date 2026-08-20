---
id: adr-040-identidade-legal-e-retencao
tipo: adr
status: aceito
data: 2026-08-19
fontes:
  - sessão de grilling 2026-08-19
  - Lei 13.709/2018 (LGPD), arts. 12, 16 e 18
  - Lei 9.613/1998, art. 10 §2
  - Circular BCB 3.978/2020
  - docs-v2/pt-BR/perfil-securitizacao/retencao-e-privacidade.md
resolve:
  - questoes-abertas.md Q-17
  - questoes-abertas.md Q-18
---

# ADR-040 — Identidade legal é `CONTENT`; retenção é classificação, não expurgo

> **Não é parecer jurídico.** O embasamento normativo abaixo é insumo para
> validação com o jurídico. A decisão de arquitetura não depende dos prazos
> exatos, e é por isso que pode ser tomada agora.

## Embasamento

O conflito entre direito de eliminação e guarda obrigatória é **resolvido pela
própria LGPD**:

- **Art. 16, I** autoriza a conservação para *"cumprimento de obrigação legal ou
  regulatória pelo controlador"*.
- **Art. 18, VI** define o direito de eliminação como o dos dados tratados **com
  consentimento**, ressalvadas as hipóteses do art. 16.

Numa securitizadora, quase todo dado de identidade é tratado sob obrigação legal
(KYC/PLD) ou execução de contrato — **não sob consentimento**.

| Norma | Prazo | Sobre |
| :--- | :--- | :--- |
| Lei 9.613/98, art. 10 §2 | 5 anos do encerramento da conta ou conclusão da operação, prorrogável | cadastros e registros de operações |
| Circular BCB 3.978/2020 | **10 anos** | registros de PLD/FT: KYC, KYE, KYP, KYS, registros operacionais, dossiês e comunicações ao COAF |
| Resolução CVM 33 | 5 anos | documentos do escriturador |
| Código Civil | 5 a 20 anos | escrituração contábil |

O prazo de 10 anos domina. **A colisão não morde nesta década** — o que libera a
decisão para ser tomada por mérito arquitetural, sem pressão.

**Art. 12** põe dado anonimizado fora do escopo da lei, mas exige anonimização
**irreversível**. Pseudonimização não conta. Anonimizar identidade referenciada
por CPF em documento assinado é, na prática, inviável — não é rota de fuga geral.

## Decisão 1 — identidade legal é `CONTENT`

`legal_identity_id` — hoje referenciado 8 vezes no corpus e nunca definido —
aponta para um nó **`CONTENT` governado por uma `SPECIFICATION` de identidade**:
dados verificados, documentos, evidência de KYC. O `PROFILE` aponta para ele por
aresta.

Quem age continua sendo `PROFILE`: `PROFILE:AUTHENTICATION` é a identidade-âncora,
única por rede; `PROFILE:PERSONA` são as máscaras, múltiplas; PJ é
`PROFILE:ORGANIZATION`.

**Por que separado, mesmo com a folga de 10 anos:** a obrigação de guarda expira e
a referência de autoria não. "O ator X praticou o ato Y" é integridade de ledger
com base legal própria e permanência indefinida; "o CPF de X é 123" tem prazo.
Um nó só obrigaria os dois a envelhecer juntos.

A separação passa no portão do ADR-023: comportamento sistêmico distinto
(retenção) e arestas exclusivas (vínculo de chave e KYC apontam para a
identidade; `AUTHORED` aponta para o perfil).

## Decisão 2 — retenção se especifica agora, se constrói depois

**O que entra agora, porque não tem backfill:** todo dado pessoal é gravado com
sua **classificação** — base legal do tratamento e prazo de guarda aplicável.

**O que fica especificado e não construído:** o expurgo. Ele só roda daqui a
anos, e a norma pode mudar no intervalo.

Três consequências de desenho, todas derivadas do embasamento:

1. **Eliminação é agendamento, não exclusão.** Pedido do titular vira "apagar
   quando a obrigação expirar". O campo `scheduled_erasure_at` já existe em
   `retencao-e-privacidade.md`.
2. **O sistema precisa responder por dado.** A ANPD dá 15 dias para responder ao
   titular, e o controlador tem de explicar **quais dados mantém por obrigação e
   por qual prazo**, distinguindo-os dos que mantém por interesse próprio. Isso é
   requisito de sistema, não de política — e só é respondível se a classificação
   estiver no dado.
3. **A referência de autoria não entra no escopo de eliminação.**

## Consequências

- O mapeamento de `actor.kind: cadastro` deixa de estar bloqueado: `cadastro` é o
  `CONTENT` de identidade legal, não um `PROFILE`.
- A `SPECIFICATION` de identidade precisa ser escrita, com o schema dos dados
  verificados e a matriz de classes documentais — que
  `retencao-e-privacidade.md` já começa.
- Se o jurídico divergir dos prazos, muda o **valor** da classificação, não a
  estrutura. É por isso que a decisão não espera o parecer.
