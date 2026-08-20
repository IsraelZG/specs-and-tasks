---
id: questoes-abertas
tipo: nota
status: ativo
data: 2026-08-03
nota: questões levantadas e ainda não decididas; não é contrato
---

# Questões abertas

## Q-01 — Avaliação de expressão em Marilda

**Status: RESOLVIDA em 2026-08-03 pelo ADR-014.** Nenhuma das três opções
abaixo foi escolhida — apareceu uma quarta ao reenquadrar o problema.

**Resolução:** Marilda não tem motor próprio e também não fica sem lógica. Ela
**invoca** o motor único de Avelino por uma porta de regra síncrona e
in-process, viável porque Marilda nunca existe sem um Avelino local. Computa
livremente na camada de vista, invoca a regra do módulo na camada de proposta, e
não tenta prever a camada de autoridade. O evaluator de 247 linhas vira uma
chamada de porta.

O namespace `$doc` **não** foi resolvido: a decisão 008-02 continua aberta.

O registro abaixo fica como histórico do que foi levantado.

### O conflito

O ADR-006 diz que Marilda não avalia regra alguma, nem de negócio nem de
apresentação, e que as condições chegam resolvidas pela porta de leitura.

O código contradiz. `superapp/packages/pages/src/evaluator.ts` tem 247 linhas
avaliando expressões no cliente, com três namespaces.

O ADR-006 também tem um furo. Condições sobre estado de vista — `$state.tab ==
'edit'` — dependem de estado que só existe em Marilda. Avelino não sabe qual aba
está aberta e nunca saberá. Para essa classe, resolver em Avelino é impossível,
não apenas indesejável.

### O que o evaluator é, de fato

Uma linguagem de **predicado booleano**, não de computação.

| Tem | Não tem |
| :--- | :--- |
| `==` `!=` `>` `>=` `<` `<=` | aritmética, nem `+` |
| `&&` `\|\|` `!` `( )` | chamada de função |
| literais string, número, bool | laço, map, filter, agregação |
| caminhos `$state.x`, `$doc.y` | I/O, rede, storage |

Ela não deriva nada. Só compara valores que já estão no contexto. Uso no schema:
`visible?: ZenExpression` num nó da árvore, e `props` aceitando `{$bind}` ou
`{$zen}`.

### O eixo real

O parser é inofensivo por construção. O risco está no que entra no contexto:

| Namespace | O que é | Quem já decidiu |
| :--- | :--- | :--- |
| `$state` | aba, seleção, filtro; declarado por página com tipo e default | só existe em Marilda |
| `sources` | resultado de query pela porta de leitura | Avelino já filtrou por capacidade |
| `$doc` | sessão Automerge lida direto | ninguém; é acesso lateral à persistência |

### Opções levantadas

**A.** Emendar o ADR-006. Contexto igual a `$state` mais resultados de
`sources`. Remover `$doc`. Fixar que a linguagem é não-computacional, sem
aritmética e sem função. A garantia vira estrutural e testável pela gramática.

**B.** Manter o ADR-006 literal. Remover as 247 linhas e trocar `visible` por
árvore declarativa de condições. Risco de reconstruir a mesma expressividade com
ergonomia pior.

**C.** Deixar como está. Aceita um segundo caminho de leitura ao lado da porta do
ADR-005, e fecha por omissão a decisão 008-02.

### Dependência — resolvida

A decisão **008-02** do backlog (*"terceiro namespace de fonte vs. modelar
sessão-doc como source ordinária"*) foi **resolvida em 2026-08-03 pelo
ADR-020**: `$doc` não é namespace de primeira classe. O documento colaborativo é
obtido pela porta de documento colaborativo e entra como fonte de contexto
ordinária.

---

## Q-06 — Piso não-customizável

**Status: RESOLVIDA em 2026-08-03 pelo ADR-017.** Piso universal em Contratos,
monotônico: módulo e produto acrescentam, nunca removem. Gerou um requisito
novo no schema de página — cada nó precisa carregar **papel**, não só `id`, para
que a validação saiba o que proteger.

O registro abaixo fica como histórico do que foi levantado.

Customização compartilhada é conteúdo não confiável que altera a interface de
quem a aplica. Ela não executa código nem lê dado alheio, mas pode enganar:
esconder aviso, apagar contraste de botão destrutivo, disfarçar confirmação de
ação durável.

Falta decidir quais afordâncias nenhuma camada de customização alcança, em
nenhum produto — e onde esse piso é declarado. Candidatos a intocável:
confirmação de comando `duravel`, indicação de autoria e assinatura, aviso de
permissão negada, identidade do ator corrente.

Opções não exploradas ainda: piso universal em Contratos; piso declarado por
módulo; sem piso, com a política do produto assumindo a responsabilidade.

## Q-07 — `ASSET` não está definido em `docs-v2`

**Status: RESOLVIDA em 2026-08-03 pelo ADR-023.** Quatro tipos-base normativos e
fechados, mais convenção de arestas e portão de minimalismo. Subtipos viram
registro extensível sob o portão. O ADR-021 gateia no tipo-base, que não muda.

Fica pendente o **trabalho**: escrever o documento de ontologia em `docs-v2` no
registro exigido. O ADR-023 decidiu o estatuto, não o conteúdo.

O registro abaixo fica como histórico.

O portão de verificação do ADR-021 key­a em `ASSET`. O corpus v2 **usa** o tipo
(`ASSET:INVITE` em topologia §4, `ASSET:PERMISSION_ID` em automerge-integration)
mas nunca o define. A definição dos quatro tipos de nó — `PROFILE`, `ASSET`,
`SPECIFICATION`, `CONTENT` — vive em `caderno-2-protocol/01-graph-ontology.md`,
do corpus antigo, que não viaja para o repositório novo.

Sem a ontologia de grafo no v2, a regra mais importante de segurança do produto
se apoia num tipo que o repositório não declara.

## Q-08 — Fadiga de confirmação

**Status: RESOLVIDA em 2026-08-03 pelo ADR-024.** Concessão inline e estreita
por padrão, com escopo e prazo obrigatórios, sustentada por cinco camadas —
reversibilidade (que é espectro, e não alcança divulgação), alcance progressivo,
detecção de anomalia na autoridade, ML que muda fricção mas não dá veredito, e
revisão periódica cujo agente só propõe revogação.

Seguem abertos dois pontos menores, listados no próprio ADR-024: o que dirige a
escala do alcance progressivo, e o caminho de contestação quando regra
determinística bloqueia operação legítima.

O registro abaixo fica como histórico.

Se toda operação de `ASSET` pedir confirmação, as pessoas clicam sem ler. É a
falha documentada de todo sistema de diálogo de permissão. A graduação por
capacidade permanente ajuda, mas falta desenhar: que operações viram capacidade
permanente, com que escopo, com que TTL, e como o usuário revê e revoga o que
concedeu.

## Q-02 — Nomes provisórios

**Substituída pela Q-09.**

## Q-03 — Política do catálogo Ilda

**Status: RESOLVIDA em 2026-08-03 pelo ADR-026.** O catálogo não é
infraestrutura: é um conjunto de módulos assinados pelos autores, distribuídos
por qualquer canal. Cada rede **admite** o que quiser, e admitir é conceder
capacidade — mesmo ato que admitir um membro, já gateado pelo ADR-021. Autor
retira versão mas não força remoção; autoridade revoga com efeito imediato na
rede dela.

## Q-04 — Gramática de perfil regulatório

**Status: RESOLVIDA em 2026-08-03 pelo ADR-025.** Quatro operadores derivados por
leitura da instância — `elevar`, `introduzir`, `travar`, `condicionar` — mais a
invariante de que perfil só endurece. Composição, versionamento e aplicação a
rede viva ficam declarados como não decididos, porque uma instância não os
exercita.

## Q-05 — Namespace de pacotes

**Status: RESOLVIDA em 2026-08-03 pelo ADR-027.** Um namespace por pilar, mais
`@ilda/*`. `@plataforma/*` não é adotado. A fronteira do ADR-002 passa a ser
verificável por leitura, não só por build.

## Q-09 — Nome da plataforma

**Status: RESOLVIDA em 2026-08-19.** **SuperApp** fica como nome de projeto, sem
prazo de validade. Nome comercial é decisão de marketing e vem depois; não
bloqueia arquitetura nem namespace — `@avelino/*`, `@marilda/*`, `@contratos/*` e
`@ilda/*` não dependem dele.

Registro do que era a questão: O terceiro pilar virou **Contratos** pelo
ADR-028 — substantivo comum deliberado, porque ele não tem agência. Segue aberto
apenas o nome da plataforma, provisoriamente **SuperApp**.

Registro do que era a questão original:

Avelino, Marilda e Ilda são nomes próprios, homenagem a três dos quatro avós. O
terceiro pilar segue com o substantivo comum **Contratos**, e a plataforma com o
provisório **SuperApp**. O esquema de nomes tem um slot vazio evidente.

O namespace do terceiro pilar já não depende disto: o ADR-028 o fixou em
`@contratos/*`.

## Q-10 — Conteúdo do registro de subtipos e arestas

**Status: RESOLVIDA em 2026-08-06 pelo ADR-029.** Os 18 subtipos herdados entram
por antiguidade, marcados `herdado: true`; `ASSET:INVITE` entra e
`ASSET:REPUTATION` sai; os cinco verbos-raiz seguem fechados para a forma
composta, e as 21 arestas simples formam registro. Toda aresta passa a declarar
domínio e alcance como dado.

A medição desfez a premissa inicial: a lista de verbos-raiz nunca tinha sido
violada — as 6 arestas compostas em uso conformam todas. O que não tinha regra
era a forma simples.

## Q-11 — Como expressar disjunção

**Status: RESOLVIDA em 2026-08-06 pelo ADR-030.** Disjunção é uma
`SPECIFICATION` declarativa, não aresta: é lei, não fato, e aresta negativa não
existe num grafo append-only de registros assinados. A gramática de perfil segue
com quatro operadores.

Fica em aberto — herdado do ADR-025 — o que acontece quando uma disjunção é
introduzida numa rede onde alguém já detém os dois papéis.

## Q-12 — Sistema de documentação do corpus

**Status: RESOLVIDA em 2026-08-06 pelo ADR-031.** Índice gerado e gitignored,
JSON, backlinks e um check de redefinição por heading; `[[slug]]` readotado no
v2. Sem RDF nem triple store — reavaliar acima de ~1000 conceitos.

## Ainda em aberto

- **Q-09** — nome da plataforma.
- O que dirige a escala progressiva de alcance (ADR-024).
- Caminho de recurso quando regra determinística barra operação legítima
  (ADR-024).
- Composição, versionamento e aplicação de perfil a rede viva (ADR-025, ADR-030).
- Formato da cena e identidade estável de instância (ADR-015, ADR-028).
- Camadas intermediárias de customização — organização, papel, dispositivo
  (ADR-016).
- O que acontece com os dados de um módulo cuja admissão foi revogada (ADR-026).
- **Inferência como projeção, nunca como registro** — analisado em 2026-08-06,
  ADR ainda não escrito.

## Q-13 — `CONTENT:INTENT`: admitido e aposentado ao mesmo tempo

**Status: RESOLVIDA em 2026-08-19 pelo ADR-033.** A premissa do ADR-008 era
falsa: proposta, registro e nó são três coisas, não três nomes. O tipo
`CONTENT:INTENT` permanece; o que fica aposentado é o uso da palavra para
designar fase do ciclo. O nó só existe para ator autorizado, e persiste com o
motivo quando a regra de domínio falha.

O registro abaixo fica como histórico.

O ADR-029 admitiu `CONTENT:INTENT` entre os 18 subtipos herdados. O ADR-008,
seção "Vocabulário aposentado", aposenta `CONTENT:INTENT` como conceito, em
favor de **proposta** (comando `duravel` emitido) e **registro** (proposta
confirmada), dizendo que não há terceiro nome para a mesma coisa.

Não é divergência cosmética. Na ontologia herdada, `CONTENT:INTENT` é o **hub**
das transações serializadas de `ASSET`: `SPENDS` ancora nele o débito e
`CREDITS` o crédito. Aposentar o nome sem substituir o papel deixa o modelo de
transação sem o nó em que as duas âncoras se encontram.

Três saídas possíveis, nenhuma escolhida:

1. o registro confirmado **é** o hub, e `CONTENT:INTENT` some de fato;
2. o hub é um subtipo com outro nome, e `SPENDS`/`CREDITS` apontam para ele;
3. o ADR-008 aposentou o vocabulário mas não a estrutura, e `CONTENT:INTENT`
   permanece como tipo sem ser usado como nome de conceito.

**Bloqueia a escrita da ontologia.** Ver `ADR-029`, `ADR-008`.

## Q-14 — Despacho de efeito externo não tem mecanismo

**Status: RESOLVIDA em 2026-08-19 pelo ADR-034.** Não há fila como store.
Trabalho pendente é derivado do grafo — nó sem a aresta de conclusão que seu tipo
de trabalho exige. Tentativa é gravada antes da chamada, com chave derivada do id
do nó de intenção; tentativa sem resultado significa desfecho desconhecido e
manda reconciliar, nunca repetir. Posse entre instâncias é determinística e fica
fora do caminho crítico, porque duplicata é desperdício e não corrupção.

O requisito órfão de `connectors.md` §2 ganhou dono: quem reentrega é o agente de
sistema que varre pendências.

O registro abaixo fica como histórico.

`sdk/connectors.md` §2 regra 2 exige que "uma reentrega com o mesmo
`external_ref` seja um no-op", e o teste §5.4 verifica isso. **Nada no corpus
reentrega.** A palavra "efeito" não aparece em nenhum documento fora dos ADRs.

A outbox especificada em `sdk/sqlite-schema.md` §6 é de **propostas do cliente
para a autoridade**, e seu estado termina em `confirmed`/`rejected`. Ela não
cobre o caminho inverso — registro confirmado que precisa produzir chamada a
provedor externo.

Sem esse mecanismo, a chamada acontece no caminho de confirmação, e duas falhas
ficam abertas: queda entre confirmar e chamar perde o efeito enquanto o grafo
afirma que ele ocorreu; repetição da confirmação duplica a chamada.

Não é hipotético: `connectors.md` §1 já lista **11 portas de conector** do perfil
de securitização, 7 delas obrigatórias, e as classes C e D escrevem de volta por
definição.

Fonte da análise: `C:\Dev2026\securitizadora\HANDOFF-ZEN-PGMQ.md` §8, que prova
o mecanismo com PGMQ em ambiente dev e recomenda que PGMQ seja **adaptador**, não
contrato. Consistente com o ADR-003.

Pendente de decisão: nome e forma da porta, e se ela entra agora ou depois dos
spikes de conector reais.

## Q-15 — O modelo de movimentação de valor não foi migrado para o v2

**Status: RESOLVIDA em 2026-08-19 pelo ADR-038.** Migra o hub, as âncoras
`SPENDS`/`CREDITS`, saldo como payload do head e partida dobrada nativa. NÃO
migram eleição de validador, quórum K-de-N, lease de líder nem merge aditivo — a
autoridade única ordena em vez de reconciliar. As âncoras sobrevivem por
auditoria verificável por terceiro, não por necessidade técnica.

O registro abaixo fica como histórico.

O corpus antigo especifica um modelo único e coerente:

- valor mora em **nó** (`ASSET:BALANCE_STATE`), nunca em aresta;
- uma transferência é um **hub** com âncoras assimétricas — `SPENDS` no **head**
  do ativo de origem (débito é não-comutativo, serializado por validador),
  `CREDITS` no **entity_id** do destino (crédito é comutativo, merge aditivo
  `base + Δ₁ + Δ₂`);
- **partida dobrada é nativa**: um `SPENDS`, N `CREDITS`. A contabilidade apenas
  *classifica* esses movimentos em contas, por regra Zen numa SPEC contábil
  parametrizável por jurisdição (`caderno-3-sdk/17` §1);
- saldo **não** é soma de peso de aresta. É o payload do head da linhagem; as
  arestas guardam causalidade e autoria, e os valores ficam cifrados em payloads
  individuais, sem vazamento na camada de banco plano (`caderno-3-sdk/01`);
- `asset_balances` é projeção reativa alimentada pelo head, não agregação.

**O v2 não carrega nada disso.** `SPENDS`, `CREDITS` e `BALANCE_STATE` têm zero
ocorrências fora dos ADRs; `ASSET` aparece 3 vezes, só como `INVITE` e
`PERMISSION_ID`. E `perfil-securitizacao/titularidade-e-movimentacao.md` define
`HolderAccount`, `Movement` e `MovementOrder` sem referenciar o modelo.

Pela leitura do corpus antigo, a reconciliação provável é direta: `HolderAccount`
é **projeção** (como `asset_balances`), e `Movement` é o par `SPENDS`/`CREDITS`
sobre um hub, com `MovementOrder` carregando a cadeia de aprovação que o modelo
antigo expressa por `APPROVED_BY`/`RESOLVES`. **Provável não é especificado** — é
o que falta escrever.

Depende da Q-13: se `CONTENT:INTENT` sai sem substituto estrutural, o hub das
duas âncoras fica sem nó.

Fontes a migrar: `caderno-2-protocol/01` §2.2, `caderno-2-protocol/04` §4.3,
`caderno-3-sdk/01`, `caderno-3-sdk/17` §1, `caderno-4-governance/03` §3.5.

## Q-16 — `SyncError` não é definido, e `PROPOSAL_REJECTED` colapsa dois casos

**Status: RESOLVIDA em 2026-08-19 pelo ADR-039.** Três classes fechadas no
protocolo — `unauthorized`, `domain_rule`, `malformed` — com o código específico
declarado na SPEC do domínio. A classe é a forma, não um campo, porque é ela que
decide se o nó de comando entra no grafo. Schema e vetores em `contratos/`.

O registro abaixo fica como histórico.

`protocolo/graph-sync-protocol.md` §2 declara
`ProposalResult = { status: 'rejected'; error: SyncError }` — e **`SyncError`
não é definido em lugar nenhum do corpus**. O README do v2 exige "tipos exatos"
e "nenhum documento deixa decisão de design para o implementador".

Além disso, a tabela §8 tem um único código `PROPOSAL_REJECTED` para
*"regra de domínio **ou** permissão falhou"*, com ação do cliente *"remover da
outbox e registrar o motivo"* — sem dizer onde o motivo é registrado. Hoje ele
evapora.

Os dois casos precisam ser separados porque têm consequências opostas na
persistência do nó de comando: falha de autorização não deve deixar rastro no
grafo (senão recusa vira primitiva de escrita para quem não tem permissão);
falha de regra de domínio sobre ator autorizado deve deixar, porque é fato de
negócio e alimenta a detecção de anomalia do ADR-024.

## Q-17 — Identidade legal não tem tipo de nó

**Status: RESOLVIDA em 2026-08-19 pelo ADR-040.** Identidade legal é `CONTENT`
governado por uma `SPECIFICATION` de identidade, apontado pelo `PROFILE` por
aresta. Quem age continua sendo `PROFILE`. Separados porque a obrigação de guarda
expira e a referência de autoria não.

O registro abaixo fica como histórico.

`legal_identity_id` é referenciado **8 vezes** no corpus — `KeyIdentityBinding`,
`titularidade-e-movimentacao`, `retencao-e-privacidade`, `perfil` — e **nunca é
definido como tipo de nó**. É um `Ulid` que aponta para algo sem nome.

O ator existe e está claro: `PROFILE:AUTHENTICATION` é a identidade-âncora, única
por rede; `PROFILE:PERSONA` são as máscaras, múltiplas; `PROFILE:ORGANIZATION`
representa PJ. Falta o registro de dados verificados — CPF/CNPJ, documentos, KYC
— que o perfil referencia.

Opções levantadas, **nenhuma escolhida**:

1. **`CONTENT` sob SPEC de identidade.** Registro passivo e versionado, apontado
   pelo perfil por aresta. Separa retenção de autoria: apagável enquanto a
   referência de autoria no ledger sobrevive. Passa no portão do ADR-023 por
   comportamento sistêmico distinto e arestas exclusivas.
2. **É o próprio `PROFILE:AUTHENTICATION`.** Um nó só. Simples, mas exclusão de
   dados pessoais e permanência do ledger colidem no mesmo nó.
3. **Novo subtipo de `PROFILE`.** Contraria a definição de `PROFILE` na ontologia
   — "entidades ativas que atuam como sujeitos de ações" —, e identidade legal
   não age.

A decisão depende da Q-18: sem saber por quanto tempo a retenção é obrigatória e
o que exatamente pode ser apagado, a fronteira entre os dois nós não fecha.

## Q-18 — LGPD e retenção obrigatória de instituição financeira

**Status: RESOLVIDA em 2026-08-19 pelo ADR-040**, com embasamento normativo
levantado e sujeito a validação jurídica. LGPD art. 16 I autoriza conservação por
obrigação legal, e art. 18 VI ata o direito de eliminação ao tratamento por
consentimento — que não é a base da maioria dos dados aqui. O prazo de 10 anos da
Circular BCB 3.978/2020 domina, então a colisão não morde nesta década.

Decisão: classificação por base legal e prazo entra **agora** (não tem backfill);
o expurgo é especificado e não construído.

O registro abaixo fica como histórico.

O direito ao esquecimento da LGPD e as normas de guarda do Banco Central
incidem sobre o mesmo dado com prazos e finalidades diferentes. A arquitetura
precisa saber, antes de definir a identidade legal (Q-17):

- que classes de dado a retenção obrigatória alcança, e por quanto tempo;
- que classes o titular pode exigir apagar, e a partir de quando;
- se a base legal de obrigação regulatória suspende o direito de exclusão
  durante o prazo, ou apenas o posterga;
- o que acontece com dado pessoal embutido em evidência de operação — anexo,
  documento assinado, payload de conector.

A resposta define o corte entre o que é apagável e o que é permanente, e portanto
a fronteira entre o registro de identidade e a referência de autoria.

Isto **não é questão de design**: é levantamento normativo, e a resposta deve ser
citada, não inferida. `perfil-securitizacao/retencao-e-privacidade.md` já traz a
matriz de classes documentais e é o ponto de partida.
