# Briefing para reescrita técnica: securitizadora sem P2P puro

> Data-base: 1º de agosto de 2026.
> Este arquivo orienta uma reescrita técnica futura.
> Ele não substitui o parecer jurídico existente.

## 1. Objetivo

Reescreva a especificação técnica para atender dois objetivos.

1. Ative um perfil regulado para uma securitizadora brasileira.
2. Remova o modo P2P puro da arquitetura.

Mantenha o P2P oportunístico sob uma autoridade lógica estável.

Mantenha o núcleo genérico para outros produtos.

Não transforme controles regulatórios em regras universais do produto.

## 2. Instrução obrigatória para o agente reescritor

Reescreva somente a parte técnica da especificação.

Essa parte define contratos que os workers usarão na implementação.

Não reescreva o parecer jurídico, a visão de produto ou textos comerciais.

Não altere conclusões legais por interpretação própria.

Use este parecer como fonte jurídica:

- [Conformidade arquitetural para securitizadora](./caderno-1-vision/04-conformidade-securitizadora-debentures-privadas.md)

Leia toda esta skill antes da primeira edição:

- `C:\Dev2026\agentic-ide\tools\ste-writing-skill.md`

Use o modo `strict` para procedimentos, erros e regras de segurança.

Use o modo `STE-flavored` para descrições técnicas.

Use um nome único para cada conceito.

Use voz ativa e frases curtas.

Defina cada algoritmo com entradas, saídas, erros e estados.

Não use adjetivos promocionais.

Não use texto vago para esconder uma decisão aberta.

Valide cada arquivo alterado com este comando:

```powershell
rtk bun C:/Dev2026/agentic-ide/tools/ste-lint.ts <arquivo1> <arquivo2>
```

O script não falha por causa de violações.

Leia a saída e corrija cada violação relevante.

Zere frases longas, ponto e vírgula, linguagem promocional e parágrafos longos.

Revise manualmente falsos positivos causados pelo texto em português.

O lint valida a forma do texto.

Ele não valida a correção técnica ou jurídica.

## 3. Limites da reescrita

Não edite estes conteúdos durante esta etapa:

- o parecer jurídico de conformidade
- os fundamentos legais e suas conclusões
- textos de posicionamento comercial
- o histórico de ADRs já aceitos
- código da aplicação
- status de tasks do MGTIA

Crie um novo ADR para substituir decisões técnicas antigas.

Não altere ADRs históricos para simular que a decisão sempre existiu.

Atualize as tasks somente após concluir as fontes canônicas.

Marque as tasks afetadas para novo endurecimento.

## 4. Premissas jurídicas que a técnica deve respeitar

### 4.1 Enquadramento da emissão

Não use a expressão "abaixo do radar da CVM".

Use esta expressão controlada:

> colocação privada, fora do âmbito das ofertas públicas, conforme classificação jurídica documentada

Sem publicidade não prova, por si só, uma colocação privada.

O processo deve registrar destinatários, canais e materiais da colocação.

O responsável jurídico deve aprovar o enquadramento antes da emissão.

Uma mudança na distribuição deve permitir nova classificação.

### 4.2 Escrituração e registros nominativos

Uma debênture privada não exige sempre um escriturador autorizado pela CVM.

Essa conclusão exige as premissas do caso-base.

O título deve ser nominativo, privado e não escritural.

O título também deve ficar fora do depósito centralizado.

A companhia pode manter seus registros nominativos em plataforma própria.

A plataforma não deve se apresentar como serviço regulado de escrituração.

Uma forma escritural muda esse resultado.

Uma oferta pública ou um depósito centralizado também muda esse resultado.

Nesses casos, a plataforma deve integrar e reconciliar a infraestrutura autorizada.

### 4.3 Securitização e patrimônio separado

A Lei 6.404 rege a debênture societária.

A Lei 14.430 também pode alcançar uma debênture de securitização.

O perfil deve classificar essa condição de forma explícita.

Um regime fiduciário exige isolamento por patrimônio separado.

Cada patrimônio separado deve ter registros contábeis independentes.

O acesso e os relatórios também devem respeitar esse isolamento.

### 4.4 Identidade e assinatura

O perfil regulado deve vincular cada chave a uma identidade legal.

O vínculo deve registrar seu período de validade.

O vínculo também deve registrar poderes de representação.

Uma revogação de chave não pode apagar a autoria histórica.

e-CPF e e-CNPJ não são requisitos gerais para todo ato privado.

Uma assinatura fora da ICP-Brasil pode ser válida.

Defina níveis de assinatura por risco e por tipo de ato.

Use ICP-Brasil e carimbo ACT quando a política exigir prova reforçada.

### 4.5 KYC e PLD/FTP

KYC pode continuar opcional no núcleo genérico.

KYC não pode ser opcional no perfil de securitizadora.

O mesmo vale para KYB, beneficiário final e PLD/FTP.

O perfil deve incluir PEP, sanções e risco do cliente.

O perfil também deve registrar alertas, decisões e revisões periódicas.

### 4.6 Retenção, LGPD e obrigações fiscais

Poda deve ser uma política de réplica.

Poda não pode destruir a fonte autoritativa.

Defina retenção por classe documental e fundamento legal.

Defina também evento inicial, prazo, extensão e destino final.

Um legal hold deve bloquear descarte e anonimização incompatíveis.

A LGPD não exige apagar dados mantidos por obrigação legal.

Não configure e-Financeira pelo nome "securitizadora".

Ative e-Financeira somente após uma análise de enquadramento.

Não modele DIRF como obrigação futura.

Use eSocial e EFD-Reinf para fatos desde o ano-calendário de 2025.

### 4.7 Motivo da aderência parcial atual

Assinatura, hash e append-only já protegem a integridade técnica.

Esses mecanismos não provam sozinhos a identidade civil do titular.

Eles também não provam poderes, ordens válidas ou posição por data-base.

O mesmo limite alcança gravames, pagamentos e retenção legal.

A nova especificação deve modelar essas provas de forma explícita.

Somente então a trilha técnica poderá sustentar o registro nominativo formal.

## 5. Nova topologia obrigatória

Remova o modo P2P puro de todas as especificações técnicas ativas.

Toda rede deve ter uma autoridade lógica identificada.

A autoridade pode usar várias instâncias físicas.

Alta disponibilidade não cria várias autoridades concorrentes.

A autoridade não exige um provedor de nuvem.

Ela pode operar em infraestrutura local ou contratada.

Separe topologia de rede e perfil regulatório.

Mantenha redes corporativas e redes públicas operadas.

Ambas devem ter um responsável jurídico e técnico identificado.

A autoridade deve controlar estas funções:

- criação da rede
- admissão e remoção de membros
- emissão e revogação de capacidades
- diretório de peers e sinalização
- distribuição e rotação de chaves

- validação de operações de domínio
- ordem e completude do grafo oficial
- retenção integral e recuperação
- políticas regulatórias da rede

Remova estes mecanismos como fundamentos de correção:

- gênese autônoma pelo primeiro peer
- rede sem dono ou operador identificado
- consenso de emergência entre clientes
- eleição de validador entre peers comuns
- replication factor mantido só por gossip

- custódia oficial por consistent hashing entre clientes
- DHT público para descobrir o grafo privado
- RBSR como protocolo obrigatório do caminho normal
- peer do sistema como substituto eventual de uma autoridade ausente

Mantenha mecanismos de reputação somente para abuso e qualidade de serviço.

Eles não podem decidir a validade do ledger.

## 6. P2P oportunístico que deve permanecer

Clientes autorizados ainda podem formar conexões diretas.

A autoridade deve fornecer sinalização e autorização para essas conexões.

Use WebSocket ou relay quando o canal direto falhar.

Peers podem trocar estes dados:

- mudanças de documentos Automerge
- presença e mensagens efêmeras
- registros do grafo já confirmados pela autoridade
- lotes confirmados por manifesto da autoridade
- blobs cifrados e verificáveis por hash
- caches privados entre dispositivos do mesmo titular

Peers não podem executar estas ações:

- criar uma rede independente
- admitir membros sem a autoridade
- criar uma época de chaves oficial
- declarar a completude do grafo

- confirmar uma operação não comutativa
- alterar uma política regulatória
- substituir a cópia autoritativa

Uma conexão P2P melhora latência e custo.

Ela não altera o modelo de confiança.

## 7. Sincronização do grafo

Substitua o RBSR obrigatório por um change feed autoritativo.

A autoridade deve manter um cursor monotônico por partição autorizada.

Cada lote deve ter um manifesto assinado.

O manifesto deve incluir estes dados mínimos:

- identificador da rede
- identificador da partição
- cursor inicial
- cursor final
- hash do manifesto anterior
- IDs dos registros

- hashes dos registros
- época da autoridade
- instante de emissão
- chave da autoridade
- assinatura da autoridade

O agente reescritor deve definir tipos exatos para esses campos.

O agente também deve definir limites, codificação e versão do protocolo.

### 7.1 Fluxo de leitura

1. O cliente autentica a autoridade.
2. O cliente envia seu último cursor aplicado.
3. A autoridade envia o próximo manifesto autorizado.
4. O cliente escolhe uma fonte para cada registro.
5. A fonte pode ser a autoridade ou um peer autorizado.

6. O cliente valida o hash de cada registro.
7. O cliente valida cada assinatura e permissão.
8. O cliente grava todo o lote em uma transação.
9. O cliente avança o cursor depois do commit local.
10. O cliente pede lacunas à autoridade.

Um peer pode entregar bytes.

Somente o manifesto prova completude e posição no feed.

### 7.2 Fluxo de escrita

O cliente deve gravar propostas offline em uma outbox durável.

Uma proposta offline ainda não pertence ao grafo oficial.

O cliente envia a proposta quando recupera a conexão.

A autoridade valida identidade, poderes, permissão e regras de domínio.

A autoridade rejeita ou confirma a proposta.

A confirmação cria um registro oficial no change feed.

Correções devem criar eventos compensatórios.

Nenhuma correção pode alterar um registro confirmado.

### 7.3 Operação sem a autoridade

O cliente pode ler seu cache durante uma falha temporária.

O cliente pode editar documentos locais e criar propostas.

Peers podem trocar registros cobertos por manifestos já conhecidos.

Peers não podem avançar a finalidade oficial do grafo.

O cliente deve mostrar que os dados podem estar desatualizados.

## 8. Papel do Automerge Repo

Mantenha o Automerge Repo como um subsistema local-first.

Não use o Automerge Repo para replicar todo o SQLite.

Use o Automerge Repo nestes casos:

- documentos colaborativos
- planilhas e quadros colaborativos
- rascunhos entre dispositivos
- pequenos estados que precisam de merge CRDT

- presença associada a um documento
- mensagens efêmeras associadas a uma sessão
- documentos vazios usados como salas efêmeras

O protocolo do Automerge opera por documento.

Ele não fornece validação jurídica do grafo.

Ele também não fornece autorização por travessia de subgrafo.

### 8.1 Documentos Casca

Mantenha o conceito de Documento Casca.

Defina o Documento Casca como um `DocHandle` vazio ou mínimo.

Use esse handle para broadcast e presença da sessão.

Não diga que o Automerge Repo cria a conexão WebRTC.

O `NetworkAdapterPort` deve criar e manter a conexão.

O Automerge Repo deve consumir essa conexão por um adapter fino.

### 8.2 Mensagens efêmeras

Use `DocHandle.broadcast()` para mensagens descartáveis da sessão.

Exemplos incluem cursor, presença, digitação e progresso.

O broadcast não garante entrega.

Não o use como prova final de uma operação.

Use frames direcionados para RPC, ACK, chaves e controle crítico.

Use outbox ou grafo para dados que devem sobreviver à queda.

### 8.3 Persistência de Changes

Defina um único dono para a persistência dos Changes.

O StorageAdapter do Automerge já salva e compacta incrementais.

Não mantenha uma segunda cópia integral sem necessidade comprovada.

Use `pending_changes` somente para metadados do commit ou auditoria.

Uma alternativa é implementar o StorageAdapter sobre o storage local escolhido.

## 9. Transporte e multiplexação

Mantenha uma conexão física por peer quando isso for possível.

Multiplexe protocolos sobre o `NetworkAdapterPort`.

Defina canais lógicos para estas funções:

- sincronização do change feed
- controle e ACK
- Automerge Repo
- mensagens efêmeras direcionadas
- identidade e chaves
- telemetria permitida

Trate mensagens internas do Automerge como bytes opacos.

Não converta esses bytes para o schema de domínio.

Defina um tipo de frame próprio para o Automerge Repo.

Mantenha limite de tamanho antes do parse.

Mantenha versão, backpressure, timeout e cancelamento por canal.

## 10. Transporte de blobs

Mantenha blobs fora do change feed do grafo.

O grafo deve armazenar hash, tamanho, cifra e localizadores.

Use WebTorrent e outros adapters especializados para os bytes.

A autoridade deve publicar o manifesto do blob.

Peers podem servir chunks cifrados.

O receptor deve validar cada chunk antes do uso.

Não use DHT público para metadados de uma rede regulada.

Permita trackers privados, WebSeeds e peers autorizados.

## 11. Perfil técnico da securitizadora

Crie o perfil `corporate-regulated/securitization`.

Um administrador comum não pode desativar seus controles obrigatórios.

### 11.1 Ficha de enquadramento

Modele uma ficha versionada para cada emissão.

A ficha deve registrar estes pontos:

- colocação privada ou oferta pública
- forma nominativa não escritural ou escritural
- depósito centralizado
- operação de securitização
- emissão de Certificado de Recebíveis

- regime fiduciário
- patrimônio separado
- registros externos exigidos
- responsável jurídico
- evidências e data da aprovação

Bloqueie a emissão enquanto a ficha estiver incompleta.

### 11.2 Dossiê da emissão

Modele atos societários, escritura e aditamentos.

Modele também publicações, garantias e recibos da Junta Comercial.

Cada documento deve ter hash, versão, signatários e estado de retenção.

### 11.3 Titularidade e movimentação

Modele uma conta individual para cada titular.

Registre beneficiário final e vínculo com o KYC.

Modele subscrição, integralização, transferência, cancelamento e resgate.

Modele também conversão, amortização e estorno compensatório.

Cada movimento deve apontar para uma ordem válida.

Cada ordem deve provar identidade, poderes e aprovações.

### 11.4 Gravames, bloqueios e eventos

Modele tipo, beneficiário, prioridade e vigência de cada gravame.

Bloqueie movimentos incompatíveis com um gravame ativo.

Modele juros, prêmio, amortização e vencimento antecipado.

Modele pagamentos, retenções e conciliação bancária.

### 11.5 Fechamentos e livros

Gere posição por data-base.

Gere lista de titulares e extrato individual.

Assine e encadeie cada fechamento.

Gere os livros de Registro e Transferência de Debêntures Nominativas.

Inclua termos de abertura e encerramento.

Registre autenticação, recibo e versão fechada.

### 11.6 Patrimônio separado

Use um identificador obrigatório de patrimônio separado.

Use esse identificador em registros, contas, acessos e relatórios.

Impeça referências econômicas entre patrimônios incompatíveis.

Mantenha razão e demonstrações independentes.

### 11.7 Registro externo

Modele entidade, protocolo, recibo e estado do registro.

Modele divergência, retificação e reconciliação.

Torne o registro bloqueante quando o enquadramento exigir.

## 12. Retenção e privacidade

Separe quatro estados no schema.

1. Estado de sincronização da réplica.
2. Estado de retenção da fonte autoritativa.
3. Estado de privacidade e visibilidade.
4. Estado jurídico do título.

Não use um único campo para esses estados.

Crie uma política versionada por classe documental.

A política deve conter estes campos:

```text
document_class
legal_basis
start_event
retention_period
extension_rule
legal_hold
final_disposition
approver
policy_version
```

O cliente pode podar uma réplica quando a política permitir.

A autoridade deve manter a cópia integral exigida.

Teste reidratação, restauração e reconstrução por data-base.

## 13. Conectores obrigatórios e condicionais

Defina portas técnicas para estas integrações:

- Junta Comercial
- entidade de registro
- depositário central
- provedor de assinatura
- validador ICP-Brasil
- Autoridade de Carimbo do Tempo

- bancos e contas vinculadas
- conciliação bancária
- PEP, sanções e beneficiário final
- eSocial e EFD-Reinf
- e-Financeira quando aplicável

Cada chamada deve preservar solicitação e resposta.

Preserve também protocolo, recibo, versão do leiaute e identidade técnica.

Modele retificação como novo evento.

## 14. Arquivos técnicos prioritários

Reescreva estes arquivos primeiro:

1. `docs/caderno-5-transport/01-p2p-transport-and-reconciliation.md`
2. `docs/caderno-2-protocol/03-set-reconciliation-protocol.md`
3. `docs/caderno-2-protocol/04-automerge-integration-spec.md`
4. `docs/caderno-2-protocol/05-wire-protocol.md`
5. `docs/caderno-2-protocol/02-cryptographic-lineage-and-auth.md`

6. `docs/caderno-3-sdk/01-sqlite-and-projections-schema.md`
7. `docs/caderno-3-sdk/02-sync-worker-and-memory-lifecycle.md`
8. `docs/caderno-3-sdk/05-media-transport-plane.md`
9. `docs/caderno-3-sdk/06-connectors.md`
10. `docs/plano-de-implementacao.md`

Considere renomear o arquivo do RBSR para `03-authoritative-graph-sync-protocol.md`.

Faça a renomeação somente depois de atualizar todos os links.

Atualize estes conceitos técnicos depois dos cadernos:

- `automerge-repo`
- `documento-casca`
- `ephemeral-messages`
- `rbsr`
- `sync-worker`

- `modalidade-de-rede`
- `pragmatismo-topologico`
- `first-peer-protocol`
- `genesis-state`
- `replication-factor`

- `consistent-hashing`
- `poda-segura`
- `private-swarm`

Transforme conceitos removidos em páginas de substituição ou histórico.

Não deixe definições ativas que autorizem P2P puro.

## 15. Contratos que a reescrita deve tornar executáveis

Para cada protocolo, defina estes itens:

- tipos exatos
- campos obrigatórios
- estados e transições
- origem de cada assinatura
- algoritmo de validação
- persistência e transação

- idempotência
- limites de tamanho
- timeout e retry
- erros normativos
- regras de compatibilidade
- testes de conformidade

Não deixe decisões para o worker.

Não use exemplos como substitutos de contratos.

## 16. Critérios de aceite jurídico-técnicos

A reescrita deve provar estes pontos:

- cada emissão tem enquadramento aprovado e versionado
- a colocação registra destinatários e materiais
- a forma nominativa ou escritural está explícita
- KYC e PLD/FTP são obrigatórios no perfil
- cada assinatura relevante tem vínculo legal e temporal
- o ledger oficial é append-only e integral

- clientes não podem podar a fonte autoritativa
- toda correção usa evento compensatório
- cada movimento aponta para ordem e aprovação
- posições históricas são reproduzíveis
- gravames impedem movimentos incompatíveis
- registro externo bloqueia o fluxo quando exigido

- patrimônios separados ficam isolados
- retenção usa classe, fundamento e evento inicial
- legal hold impede descarte
- pedidos LGPD respeitam obrigações de guarda
- a plataforma exporta evidências independentes

## 17. Critérios de aceite da nova topologia

A reescrita deve provar estes pontos:

- nenhuma rede ativa funciona sem autoridade lógica
- nenhuma autoridade depende de uma única instância física
- clientes não elegem uma nova autoridade
- o change feed define ordem e completude
- manifestos permitem transferência por peers não confiáveis
- peers não confirmam operações de domínio

- a outbox preserva propostas offline
- Automerge não replica o grafo oficial
- Documentos Casca continuam disponíveis
- mensagens críticas usam ACK ou persistência
- blobs continuam fora do grafo
- P2P direto continua como otimização

- WebSocket ou relay fornece fallback

## 18. Validação final do agente reescritor

Execute estas etapas após cada unidade documental.

1. Rode o `ste-lint.ts` em todos os arquivos alterados.
2. Corrija as violações relevantes.
3. Procure referências ativas ao P2P puro.
4. Procure referências ativas ao RBSR obrigatório.

5. Verifique links quebrados e definições concorrentes.
6. Compare os requisitos técnicos com o parecer jurídico.
7. Registre decisões novas em um ADR.
8. Liste tasks que precisam de novo endurecimento.

Use estas buscas como sondas mínimas:

```powershell
rtk rg -n -i "P2P puro|P2P pura|sem autoridade central|GENESIS|RBSR" docs
rtk rg -n -i "escriturador|escritural|patrimônio separado|legal hold|KYC|PLD" docs
```

Referências históricas podem permanecer em ADRs e no parecer jurídico.

Documentos técnicos ativos não podem manter contratos contraditórios.

## 19. Fontes normativas e técnicas

Use as fontes oficiais listadas na seção 14 do parecer jurídico.

Revalide as fontes se a reescrita ocorrer após esta data-base.

As fontes principais são:

- [Lei 6.385/1976](https://www.planalto.gov.br/ccivil_03/leis/l6385compilada.htm)
- [Lei 6.404/1976](https://www.planalto.gov.br/ccivil_03/leis/l6404consol.htm)
- [Lei 14.430/2022](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14430.htm)
- [Lei 12.810/2013](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12810.htm)
- [Resolução CVM 31](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol031.html)

- [Resolução CVM 33](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol033.html)
- [Resolução CVM 50](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol050.html)
- [Resolução CVM 60](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol060.html)
- [Resolução CVM 160](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol160.html)

- [Resolução CVM 232](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol232.html)
- [Resolução CVM 245/2026](https://conteudo.cvm.gov.br/legislacao/resolucoes/anexos/200/resol245.htm)
- [IN DREI 82/2021](https://www.gov.br/empresas-e-negocios/pt-br/drei/legislacao/instrucoes-normativas/instrucoes-normativas)

- [Ofício Circular DREI 92/2026](https://www.gov.br/empresas-e-negocios/pt-br/drei/legislacao/oficios-circulares/arquivos/sei_57677695_oficio_circular_92.pdf/%40%40download/file)
- [Código de Processo Civil](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm)
- [ITI sobre carimbo do tempo](https://www.gov.br/iti/pt-br/acesso-a-informacao/perguntas-frequentes/carimbo-do-tempo)

- [Lei 9.613/1998](https://www.planalto.gov.br/ccivil_03/leis/l9613compilado.htm)
- [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm)
- [MP 2.200-2/2001](https://www.planalto.gov.br/ccivil_03/mpv/antigas_2001/2200-2.htm)
- [Lei 14.063/2020](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/lei/l14063.htm)
- [Receita Federal sobre a DIRF](https://www.gov.br/receitafederal/pt-br/canais_atendimento/fale-conosco/suporte-a-dirf/leiame)

- [IN RFB 1.571/2015](https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=65746&visao=anotado)
- [Receita Federal sobre a e-Financeira](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/apresentacoes/sped/e-financeira)

- [Automerge Repo: conceitos](https://automerge.org/docs/reference/concepts/)
- [Automerge Repo: mensagens efêmeras](https://automerge.org/docs/reference/repositories/ephemeral/)
- [Automerge Repo: rede](https://automerge.org/docs/reference/repositories/networking/)
- [Automerge Repo: storage](https://automerge.org/docs/reference/under-the-hood/storage/)

Não copie linguagem jurídica extensa para os cadernos técnicos.

Converta cada obrigação aplicável em contrato, estado, validação ou teste.
