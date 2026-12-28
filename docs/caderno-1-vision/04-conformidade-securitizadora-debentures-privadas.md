# Conformidade arquitetural para securitizadora — debêntures de colocação privada

> **Data-base normativa:** 1º de agosto de 2026  
> **Escopo:** validação da especificação e da arquitetura documental, não da implementação em andamento.  
> **Objeto:** uso do superapp por uma securitizadora brasileira que emita debêntures por colocação privada, sem oferta pública, com análise das variações em que o título represente uma operação de securitização ou esteja sujeito a patrimônio separado.  
> **Natureza:** parecer técnico-arquitetural baseado em fontes oficiais. A classificação de cada emissão e os atos societários devem ser confirmados pela assessoria jurídica da emissora.

## 1. Conclusão executiva

A arquitetura existente é **aproveitável e não precisa ser substituída**, mas o banco append-only, isoladamente, ainda não é um ledger jurídico-operacional suficiente para uma securitizadora. Ele passa a ser suficiente no plano arquitetural quando for cercado por um **perfil de conformidade de securitização** que torne obrigatórios, para essa modalidade de rede:

1. a classificação jurídica documentada de cada emissão;
2. a vinculação inequívoca entre identidade criptográfica e identidade civil/empresarial;
3. cadastro, representação, beneficiário final e controles de PLD/FTP;
4. contas individualizadas de titulares, posições, transferências, gravames, eventos e pagamentos;
5. preservação integral da cópia autoritativa, com retenção por classe documental e bloqueio de descarte;
6. prova da ordem, dos poderes e dos documentos que autorizaram cada lançamento;
7. emissão de extratos, listas de titulares e reconstrução de posição em qualquer data;
8. integração com Junta Comercial e com entidades de registro ou depósito quando a lei ou a estrutura da emissão exigir;
9. segregação contábil e operacional por patrimônio separado, quando houver;
10. controles de continuidade, acesso, revisão e exportação auditável.

Portanto, o veredito correto para **“Integridade e trilha de auditoria” é “parcialmente aderente”**. A arquitetura já possui bons mecanismos técnicos — registros assinados, encadeamento por hash, append-only, proveniência e retenção integral no super peer corporativo —, mas ainda não especifica toda a **semântica jurídica e operacional** que transforma uma trilha técnica em registro nominativo formal apto a provar titularidade, poderes, gravames, posições, eventos financeiros e cumprimento de retenção.

Também ficam firmadas três conclusões jurídicas:

- Uma **debênture nominativa, genuinamente privada, não estruturada como valor escritural e não submetida a depósito centralizado não exige automaticamente a contratação de escriturador autorizado pela CVM**. A plataforma própria pode ser o substrato técnico dos registros nominativos mantidos pela companhia; ela não deve ser apresentada como prestadora de “serviço de escrituração” regulado. Se a forma escolhida for escritural, se houver oferta pública ou se a emissão entrar em infraestrutura de depósito centralizado, a análise muda e pode exigir instituição autorizada.
- “Sem publicidade” não basta como qualificação jurídica. A especificação deve usar **“colocação privada, fora do âmbito da regulamentação de ofertas públicas, conforme classificação jurídica documentada”**. A caracterização depende da forma de procura, comunicação e distribuição, não do nome dado pela emissora.
- **e-CPF/e-CNPJ e carimbo do tempo ICP-Brasil não são requisitos gerais para cada assinatura ou transferência privada.** Assinatura eletrônica não ICP pode ser válida. Para atos críticos, porém, assinatura qualificada e carimbo do tempo de uma ACT elevam a força probatória e reduzem o risco de contestação.

## 2. Premissas e limites da análise

Este documento parte das seguintes premissas:

- a emissora é sociedade por ações, salvo menção expressa em contrário;
- a emissão é destinada a investidor ou grupo determinado, sem comunicação apta a alcançar público indeterminado;
- não há negociação em mercado organizado;
- a debênture não está submetida a depósito centralizado, salvo quando indicado;
- no caso-base, a debênture é nominativa e não foi configurada na escritura como valor escritural mantido em contas por instituição designada;
- a plataforma pertence à securitizadora ou é operada por prestador contratado sob governança dela;
- o super peer/sistema autoritativo mantém o conjunto integral de registros, enquanto a poda é uma opção de réplica do cliente;
- a arquitetura deve continuar genérica para outros produtos, mas admitir perfis regulatórios que endureçam suas opções.

A expressão informal **“abaixo do radar da CVM” não deve constar da documentação**. Ela sugere intenção de evitar supervisão e não define hipótese legal. A fronteira relevante é entre colocação privada e oferta pública, conforme a Lei 6.385/1976 e a Resolução CVM 160.

## 3. Árvore de enquadramento da emissão

Antes de criar qualquer ativo, a plataforma deve exigir uma ficha de enquadramento aprovada por responsável jurídico/compliance. A árvore mínima é:

```text
A comunicação alcança destinatários indeterminados ou busca despertar interesse do público?
├─ Sim → potencial oferta pública: Lei 6.385 + Resolução CVM 160
│         └─ companhia de menor porte elegível: avaliar também o regime FÁCIL da Resolução CVM 232
└─ Não → potencial colocação privada; registrar fatos, destinatários e controles de comunicação
          │
          ├─ haverá depósito centralizado?
          │   └─ Sim → Resoluções CVM 31 e 33; infraestrutura autorizada
          │
          ├─ o instrumento é Certificado de Recebíveis (CR)?
          │   └─ Sim → Lei 14.430, inclusive registro ou depósito do art. 23
          │
          ├─ a debênture representa operação de securitização ou usa regime fiduciário?
          │   └─ Sim → Lei 14.430, termo de securitização, registro e patrimônio separado conforme o caso
          │
          └─ é debênture societária privada simples?
              ├─ nominativa, não escritural → registros/livros mantidos pela companhia
              └─ escritural/contas em instituição → avaliar Lei 6.404, art. 34, § 2º, e Res. CVM 33
```

Essa classificação deve ser um estado versionado, com autor, parecer, data, evidências e possibilidade de reclassificação. Mudança na estratégia de comunicação, número de destinatários, circulação ou depósito pode alterar o regime antes ou depois da emissão.

## 4. Escrituração própria e autorização da CVM

### 4.1 O que a Resolução CVM 33 efetivamente exige

O art. 1º da [Resolução CVM 33](https://conteudo.cvm.gov.br/export/sites/cvm/legislacao/resolucoes/anexos/001/resol033.pdf) delimita seu alcance aos valores mobiliários:

- ofertados publicamente sob competência da CVM; ou
- admitidos a depósito centralizado, bem como aos emitidos exclusivamente sob forma escritural por sistema autorizado de depositário central.

Dentro desse perímetro, o art. 2º exige que a escrituração seja prestada por pessoa jurídica autorizada pela CVM. A conclusão inversa deve ser formulada com cuidado: a resolução **não impõe essa autorização, só por existir uma debênture, a uma emissão privada fora do depósito centralizado**. Isso não elimina outras formalidades societárias, cadastrais, fiscais, de registro ou de prevenção à lavagem de dinheiro, nem autoriza a emissora ou o operador do superapp a prestar a terceiros um serviço regulado de escrituração.

Além disso, o art. 34, § 2º, da Lei das S.A. reserva às instituições financeiras autorizadas pela CVM os serviços de escrituração de ações e outros valores mobiliários. A conciliação correta entre os textos é distinguir o **registro nominativo não escritural mantido pela própria companhia** do **serviço de escrituração de um valor mobiliário escritural**. A escritura da emissão deve declarar qual forma foi adotada; a documentação e a interface não devem usar os dois conceitos como sinônimos.

Se a operação migrar para oferta pública ou depósito centralizado, o ledger interno deixa de bastar como infraestrutura oficial. Ele poderá continuar como subsistema e trilha auxiliar, mas a posição oficial precisará ser reconciliada com o escriturador/depositário autorizado.

### 4.2 O que a Lei das S.A. exige

A [Lei 6.404/1976](https://www.planalto.gov.br/ccivil_03/leis/l6404consol.htm) estabelece, entre outros pontos:

- a debênture confere ao titular direito de crédito contra a companhia, nas condições da escritura e, se houver, do certificado (art. 52);
- a escritura deve definir direitos, garantias e demais condições (art. 61);
- os atos societários de emissão devem ser arquivados e publicados conforme o art. 62, com constituição das garantias aplicáveis;
- as debêntures são nominativas e recebem, no que couber, as regras sobre propriedade e circulação de títulos nominativos; a escritura também pode prever sua manutenção em contas de custódia na instituição designada (art. 63);
- a companhia deve anotar a extinção das debêntures nos livros próprios e conservar, pelo prazo legal mínimo, os certificados cancelados ou recibos dos titulares (art. 74);
- a emissora deve verificar a regularidade das transferências, constituições de direitos e averbações (art. 103, aplicado aos registros nominativos).

A lei não prescreve “blockchain”, grafo ou banco relacional como tecnologia necessária. Ela tampouco transforma automaticamente uma plataforma própria em escriturador regulado pela CVM. O requisito arquitetural é produzir e preservar registros formalmente confiáveis, coerentes com a escritura, os atos societários e as regras de circulação do título. Para o caso-base, o ledger deve materializar, e não substituir informalmente, o Livro de Registro e o Livro de Transferência de Debêntures Nominativas, com os documentos e termos de transferência pertinentes.

| Forma operacional | Papel admissível da plataforma própria | Infraestrutura externa |
|---|---|---|
| Nominativa, privada e não escritural | Substrato técnico dos livros/registros mantidos sob responsabilidade da companhia | Junta Comercial e registros de garantias; entidade registradora apenas se outra regra exigir |
| Escritural ou mantida em contas por instituição designada | Ledger auxiliar, integração e reconciliação | Confirmar instituição autorizada conforme Lei 6.404, art. 34, § 2º, art. 63, § 2º, e Res. CVM 33 |
| Oferta pública ou depósito centralizado | Subsistema auxiliar; não é a posição oficial isoladamente | Escriturador/depositário/registrador autorizado conforme o enquadramento |
| CR privado | Ledger auxiliar/autoritativo interno, sem substituir o registro legal | Registro ou depósito obrigatório nos termos da Lei 14.430, art. 23 |
| Título de securitização com regime fiduciário | Ledger segregado do patrimônio separado, sem substituir o registro legal | Registro do instrumento do regime fiduciário, nos termos da Lei 14.430, art. 26, § 1º |

### 4.3 Livros digitais e Junta Comercial

A [Instrução Normativa DREI 82/2021, consolidada](https://www.gov.br/empresas-e-negocios/pt-br/drei/legislacao/arquivos/legislacoes-federais/indrei822023_compilada.pdf), admite livros exclusivamente digitais e seu lançamento em plataformas eletrônicas, desde que haja segurança, confiabilidade e inviolabilidade. Ela também admite, nos termos de abertura e encerramento, assinatura ICP-Brasil ou outro meio de comprovação de autoria e integridade admitido pela MP 2.200-2 e pela Lei 14.063.

Há uma particularidade de técnica legislativa: a redação atual do art. 100 da Lei das S.A. não enumera expressamente os livros de debêntures, mas o art. 63 manda aplicar, no que couber, as regras dos títulos nominativos; o art. 103 menciona lançamentos e transferências de debêntures em livros de registro ou transferência. Em 2026, o DREI orientou, no contexto de debêntures emitidas por sociedades limitadas regidas supletivamente pela Lei das S.A., a adoção de “Livro de Registro de Debêntures Nominativas” e “Livro de Transferência de Debêntures Nominativas” ([Ofício Circular DREI 92/2026](https://www.gov.br/empresas-e-negocios/pt-br/drei/legislacao/oficios-circulares/arquivos/sei_57677695_oficio_circular_92.pdf/%40%40download/file)). Essa orientação não é uma regra autônoma para a sociedade anônima deste parecer, mas reforça a leitura sistemática.

Por prudência e para que a arquitetura seja suficiente, a especificação deve tratar os dois livros e os respectivos termos como saídas formais obrigatórias do perfil, com termos de abertura e encerramento, versões, hash, assinaturas, custódia e autenticação perante a Junta competente. Uma dispensa concreta deve ser decisão jurídica documentada da emissão, e não comportamento padrão do software.

## 5. Quando a Lei 14.430 alcança uma debênture

A afirmação “a Lei 14.430 trata de securitização e CR, enquanto debêntures seguem a Lei das S.A.” é apenas parcialmente completa.

A [Lei 14.430/2022](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14430.htm):

- define securitização como aquisição de direitos creditórios para lastrear a emissão de CR ou de outros títulos e valores mobiliários cujo pagamento seja primordialmente condicionado ao recebimento desses direitos e garantias (art. 18);
- submete à CVM as ofertas públicas de CR e de outros valores mobiliários representativos de operações de securitização, bem como seus emissores públicos (art. 19);
- determina que o CR é nominativo e escritural (art. 20);
- estende regras do termo de securitização a outros instrumentos de dívida representativos de operações de securitização (art. 22, § 7º);
- exige registro ou depósito de todo CR em entidade autorizada pelo Banco Central ou pela CVM, sendo o depósito obrigatório quando houver oferta pública ou negociação em mercado organizado (art. 23);
- permite regime fiduciário também sobre outros títulos e valores mobiliários representativos de securitização e exige o registro do instrumento que o institui (arts. 25 e 26);
- exige registros contábeis independentes por patrimônio separado e demonstrações financeiras próprias (art. 28).

Logo:

- uma debênture privada societária simples continua tendo a Lei das S.A. como eixo principal;
- uma debênture cujo pagamento represente uma operação de securitização pode atrair disposições da Lei 14.430;
- o registro externo exigido por essa lei **não é sinônimo** de contratação de escriturador autorizado pela CVM;
- se houver patrimônio separado, um ledger global sem segregação lógica e contábil por patrimônio é insuficiente.

A [Resolução CVM 60](https://conteudo.cvm.gov.br/export/sites/cvm/legislacao/resolucoes/anexos/001/resol060consolid.pdf) regula companhias securitizadoras registradas e emissões públicas de securitização. Ela não deve ser aplicada automaticamente à securitizadora privada fora desse perímetro, mas seus requisitos de controles internos, segurança, continuidade, disponibilidade documental e integridade do patrimônio separado constituem referência arquitetural útil.

## 6. Por que integridade e trilha de auditoria são apenas parcialmente aderentes

### 6.1 O que já está bem atendido

A documentação existente oferece uma base técnica forte:

- registros e snapshots assinados;
- encadeamento por hash e relação `previous_hash`;
- histórico append-only e mutações representadas por novos eventos;
- proveniência de conectores e personas de sistema assinantes;
- autorização baseada em papéis e capacidades;
- super peer corporativo com retenção integral do grafo;
- poda local configurável para réplicas leves;
- tombstones e registro auditável de operações de privacidade;
- reconstrução de linhagem e reconciliação entre pares.

Esses elementos estão descritos, em especial, em [[linhagem-de-versoes]], [[modalidade-de-rede]], [[poda-segura]], [Cryptographic Lineage & Auth](../caderno-2-protocol/02-cryptographic-lineage-and-auth.md), [Set Reconciliation Protocol](../caderno-2-protocol/03-set-reconciliation-protocol.md), [Automerge Integration](../caderno-2-protocol/04-automerge-integration-spec.md) e [SQLite & Projections Schema](../caderno-3-sdk/01-sqlite-and-projections-schema.md).

### 6.2 O que impede o veredito de aderência integral

Integridade criptográfica prova que determinado conteúdo não foi alterado silenciosamente. Ela não prova, sozinha:

- quem é civilmente a pessoa por trás da chave;
- se o signatário tinha poderes de representação naquele instante;
- se a ordem de transferência era válida e estava acompanhada dos documentos exigidos;
- se o lançamento está de acordo com a escritura de emissão;
- qual era a posição de cada titular numa data de corte;
- se havia gravame, bloqueio, usufruto, cessão fiduciária ou restrição à circulação;
- se juros, amortização, resgate e demais eventos foram calculados e pagos corretamente;
- se o registro autoritativo foi preservado pelo prazo jurídico correto;
- se a operação deveria ter sido registrada ou depositada externamente;
- se a comunicação da colocação permaneceu privada;
- se um auditor ou autoridade conseguirá obter extratos, listas e documentos em formato inteligível.

A Resolução CVM 33, embora não obrigatória na hipótese privada-base, fornece um benchmark particularmente útil. Seus arts. 13 a 16 exigem contas individualizadas e registro de título, quantidade, movimentações, eventos, pagamentos e gravames, com lançamentos baseados em ordens e documentos válidos. Os arts. 25 e 26 exigem capacidade de gerar relações de investidores, posições e extratos. A especificação atual cobre a integridade genérica, mas não formaliza esse modelo de domínio.

## 7. KYC, PLD/FTP e identidade

O KYC pode continuar sendo opcional no **núcleo genérico** do superapp. Ele não pode continuar opcional no **perfil operacional de securitizadora**.

O art. 9º, III, da [Lei 9.613/1998](https://www.planalto.gov.br/ccivil_03/leis/l9613compilado.htm) alcança pessoas que, mesmo eventualmente, exerçam custódia, emissão, distribuição, liquidação, negociação, intermediação ou administração de títulos ou valores mobiliários. O art. 10 exige identificação e cadastro atualizado de clientes, registro de transações e controles internos, com conservação dos cadastros e registros por pelo menos cinco anos, sujeito a extensão pela autoridade competente.

A [Resolução CVM 50](https://conteudo.cvm.gov.br/cvm_institucional/export/sites/cvm/legislacao/resolucoes/anexos/001/resol050consolid.pdf), em seu perímetro, inclui expressamente companhias securitizadoras e exige política de PLD/FTP, abordagem baseada em risco, identificação de beneficiário final, monitoramento e comunicação. Sua redação consolidada inclui as alterações da Resolução CVM 245/2026, vigentes desde 15 de julho de 2026.

O perfil de securitizadora deve, portanto, tornar obrigatórios:

- KYC/KYB e verificação de identidade;
- validação dos poderes de administradores, procuradores e representantes;
- identificação e atualização de beneficiário final;
- avaliação de risco, PEP, sanções e jurisdições de risco;
- registro da origem da evidência e da decisão de onboarding;
- monitoramento transacional e tratamento de alertas;
- bloqueios, revisão periódica e trilha das decisões de compliance.

Isso é compatível com [[modalidade-de-rede]]: “opcional” significa uma capacidade que o produto genérico pode não ativar; não significa que o administrador de uma rede regulada possa desativá-la contra uma obrigação legal.

## 8. Poda, retenção, privacidade e cópia autoritativa

A intenção arquitetural está correta: poda é ferramenta variável por modalidade e deve afetar apenas a réplica local ou cliente. A documentação já indica que o super peer corporativo conserva 100% do grafo, mas precisa transformar essa ideia em invariantes normativas.

### 8.1 Invariantes exigidas para o perfil de securitizadora

1. O ledger autoritativo e suas réplicas de recuperação não podem aplicar poda destrutiva a registros financeiros sob retenção.
2. O cliente pode podar payloads locais conforme política, desde que o servidor preserve o registro integral e consiga provar a continuidade do histórico.
3. O descarte deve ser governado por classe documental, evento inicial do prazo, fundamento, jurisdição, legal hold e aprovação.
4. “Financeiro: 5 anos” não deve aparecer como regra universal. Cinco anos é piso para certos registros de PLD/FTP e para documentos de participantes sujeitos à Resolução CVM 60; outros documentos permanecem até prescrição ou decadência, nos termos do art. 1.194 do [Código Civil](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm), ou por prazo maior previsto em norma específica.
5. Nenhum processo de anonimização ou expurgo pode destruir assinatura, documento de suporte ou vínculo de titularidade ainda necessário para obrigação legal, exercício de direitos ou defesa em processo.
6. Toda política de retenção precisa ser versionada e reproduzir o resultado que vigorava na data da decisão.

### 8.2 LGPD sem consentimento universal

A [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm) não torna consentimento a base universal de tratamento. Para o perfil financeiro, a especificação deve modelar por finalidade bases como obrigação legal/regulatória, execução de contrato, exercício regular de direitos e proteção do crédito, além de consentimento quando ele for realmente adequado (art. 7º).

O art. 16 permite conservação após o término do tratamento, inclusive para cumprimento de obrigação legal ou regulatória. Portanto, um pedido de exclusão não deve apagar registros cuja guarda continue necessária. A resposta correta é restringir uso e acesso, registrar a base de retenção e excluir ou anonimizar quando cessarem todas as bases aplicáveis.

## 9. Assinatura eletrônica, e-CPF/e-CNPJ e carimbo do tempo

### 9.1 Regra jurídica geral

O art. 10, § 1º, da [MP 2.200-2/2001](https://www.planalto.gov.br/ccivil_03/mpv/antigas_2001/2200-2.htm) atribui presunção de veracidade às declarações constantes de documentos eletrônicos assinados com certificação ICP-Brasil. O § 2º preserva a validade de outros meios de comprovação de autoria e integridade, desde que admitidos pelas partes ou aceitos por quem sofrerá a oposição do documento.

O art. 784, § 4º, do [Código de Processo Civil](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm) admite qualquer modalidade de assinatura eletrônica prevista em lei para títulos executivos constituídos ou atestados eletronicamente e dispensa testemunhas quando a integridade for conferida por provedor. A debênture é título executivo extrajudicial pelo art. 784, I.

Em 2024, o STJ decidiu que a falta de credenciamento do provedor na ICP-Brasil, por si só, não invalida a assinatura eletrônica, considerando a aceitação das partes e os elementos de verificação do caso, que envolvia a Clicksign ([REsp 2.159.442/PR](https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2024/03122024-Falta-de-credenciamento-da-entidade-certificadora-na-ICP-Brasil--por-si-so--nao-invalida-assinatura-eletronica-.aspx)). É precedente probatório, não autorização para ignorar formalidades específicas do ato.

Conclusão: **não há obrigação geral de usar e-CPF ou e-CNPJ em cada contrato ou transferência privada**. Um fluxo Clicksign ou equivalente pode ser juridicamente válido. e-CNPJ pode continuar necessário, de modo separado, para autenticação em sistemas governamentais ou integrações que o exijam.

### 9.2 Política arquitetural recomendada

A arquitetura deve definir níveis de garantia, em vez de impor ICP-Brasil indiscriminadamente:

| Nível | Uso típico | Evidência mínima |
|---|---|---|
| Básico | atos internos de baixo risco | sessão autenticada, registro assinado e contexto |
| Avançado | contratos e ordens privadas usuais | provedor de assinatura, MFA, identificação, IP/dispositivo, documento integral, hash, evidência de aceite e relatório do provedor |
| Qualificado | escritura, atos de alto valor, poderes sensíveis ou política jurídica | certificado ICP-Brasil e validação da cadeia/revogação |
| Qualificado + tempo | instrumentos críticos e ancoragens periódicas | assinatura qualificada e carimbo do tempo de ACT credenciada |

A nomenclatura simples/avançada/qualificada é a da [Lei 14.063/2020](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/lei/l14063.htm). O capítulo da lei sobre interações com entes públicos não rege, por si só, contratos exclusivamente entre particulares; nesse ambiente, a validade decorre principalmente da MP 2.200-2, da legislação específica do ato e da aceitação/evidência das partes. A taxonomia é usada aqui como política de garantia, não para ampliar o âmbito legal da Lei 14.063.

O [ITI](https://www.gov.br/iti/pt-br/acesso-a-informacao/perguntas-frequentes/carimbo-do-tempo) esclarece que o carimbo do tempo comprova que a informação ou seu resumo existia quando foi recebido pelo prestador; ele não prova a data original de criação. Assim, deve ser usado como reforço probatório, não descrito como requisito legal universal nem como prova absoluta de criação.

Para toda assinatura relevante, o ledger deve preservar um pacote de evidência: documento exato, hash, signatário, identidade verificada, poderes, método, provedor, autenticações, data/hora, fuso, política aceita, certificado e validação quando aplicáveis, relatório de assinatura e eventual carimbo do tempo.

## 10. Obrigações fiscais e informacionais

### 10.1 e-Financeira

Não é correto declarar que toda securitizadora entrega e-Financeira apenas por ostentar essa denominação. O enquadramento depende das atividades efetivamente exercidas e das categorias previstas na [IN RFB 1.571/2015](https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=65746&visao=anotado), com suas alterações.

A IN RFB 2.278/2025 estendeu obrigações a instituições de pagamento e participantes de arranjos de pagamento. A própria [orientação oficial da Receita Federal](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2025/setembro/receita-orienta-entidades-e-instituicoes-sobre-a-e-financeira-instituicoes-tem-ate-o-final-de-outubro-para-prestar-informacoes-do-primeiro-semestre/) trata dessa ampliação; ela não converte automaticamente toda securitizadora em declarante.

A [Solução de Consulta Cosit 3/2018](https://normas.receita.fazenda.gov.br/sijut2consulta/anexoOutros.action?idArquivoBinario=47453) concluiu, no caso então analisado, que uma companhia securitizadora de créditos imobiliários não era responsável pela e-Financeira apenas nessa condição. A solução é evidência interpretativa histórica e específica; não substitui a análise das atividades atuais nem das alterações posteriores.

A documentação deve criar uma matriz de habilitação fiscal: tipo de entidade, atividades, produtos, contas ou informações mantidas, órgão supervisor, responsabilidade de reporte, leiaute e vigência. O conector de e-Financeira deve ser condicional, jamais ativado ou dispensado apenas pelo rótulo “securitizadora”.

### 10.2 DIRF, eSocial e EFD-Reinf

A [Receita Federal](https://www.gov.br/receitafederal/pt-br/canais_atendimento/fale-conosco/suporte-a-dirf/leiame) informa que, para fatos ocorridos a partir do ano-calendário de 2025, a DIRF foi integralmente substituída pelas informações prestadas no eSocial e na EFD-Reinf. A documentação não deve planejar uma integração DIRF para esses fatos.

O perfil deve mapear os eventos aplicáveis, incluindo pagamentos no eSocial e os eventos de retenções da série R-4000 da EFD-Reinf, sem pressupor que todos incidem em toda emissão. A arquitetura de conectores já acomoda integrações externas e proveniência; falta documentar a matriz de obrigação, competência, retificação, recibos e conciliação.

## 11. Matriz de aderência arquitetural

| Requisito | Fonte principal | Situação da arquitetura | Veredito | Alteração documental necessária |
|---|---|---|---|---|
| Classificar colocação privada versus oferta pública | Lei 6.385, art. 19; Res. CVM 160, arts. 3º e 4º | Não há ficha de enquadramento por emissão | Não especificado | Criar workflow e evidência de destinatários, canais, materiais, aprovação e reclassificação |
| Escritura, ato societário, arquivamento, publicação e garantias | Lei 6.404, arts. 52, 61 e 62 | Grafo suporta documentos e assinaturas, mas o pacote societário não está modelado | Parcial | Definir dossiê obrigatório e gates anteriores à emissão |
| Debêntures nominativas, livros e regularidade de transferências | Lei 6.404, arts. 31, 34, 63 e 103; IN DREI 82 | Identidades e eventos existem genericamente, mas os livros formais não estão definidos | Parcial | Modelar titular, posição, termos, ordem, poderes, documentos, restrições, abertura/encerramento e autenticação |
| Escrituração por autorizado CVM | Lei 6.404, art. 34, § 2º; Res. CVM 33, arts. 1º e 2º | Integrações são possíveis | Condicional | Distinguir registro nominativo próprio de serviço escritural; exigir externo na forma escritural, oferta pública, depósito centralizado ou outra hipótese expressa |
| Contas, posições, eventos, pagamentos e gravames | Res. CVM 33, arts. 13 a 16, como benchmark | Append-only e arestas suportam o modelo, mas a semântica não existe | Parcial | Criar esquema de domínio e invariantes contábeis/de titularidade |
| Listas e extratos por data-base | Res. CVM 33, arts. 25 e 26, como benchmark | Linhagem permite reconstrução, sem relatório formal definido | Parcial | Definir projeções, fechamento, assinatura e exportação reproduzível |
| Registro/deposito externo do CR | Lei 14.430, art. 23 | Conectores genéricos existem | Condicional | Adaptador, recibo, reconciliação e bloqueio de emissão sem confirmação |
| Debênture representativa de securitização e regime fiduciário | Lei 14.430, arts. 18, 22, 25 e 26 | Conceito específico ausente | Não especificado | Modelar termo, lastro, afetação, agente, registro e eventos do patrimônio separado |
| Contabilidade independente por patrimônio separado | Lei 14.430, art. 28 | Workspaces/escopos podem segregar, mas sem invariante jurídico-contábil | Parcial | Um domínio, chaves, permissões, razão e demonstrações por patrimônio |
| KYC/KYB, beneficiário final e PLD/FTP | Lei 9.613, arts. 9º e 10; Res. CVM 50 | KYC configurável e identidade genérica | Parcial | Perfil regulado torna controles obrigatórios e não contornáveis |
| Assinatura eletrônica válida | MP 2.200-2, art. 10; CPC, art. 784, § 4º | Ed25519 e provedores podem preservar autoria/integridade | Parcial | Vincular chave à identidade/poderes e preservar pacote de evidência |
| ICP-Brasil em todos os atos | MP 2.200-2, art. 10, §§ 1º e 2º | Não imposta | Aderente | Manter política graduada; não criar obrigação geral inexistente |
| Retenção legal e legal hold | Lei 9.613, art. 10; Código Civil, art. 1.194; Res. CVM 60, art. 57, se aplicável | Super peer integral, mas prazo financeiro genérico e expurgo amplo | Parcial | Matriz por classe/fundamento, maior prazo aplicável e bloqueio de descarte |
| Poda apenas em réplica cliente | Política arquitetural; deveres de guarda e integridade | Intenção presente em [[poda-segura]] e [[modalidade-de-rede]] | Parcial | Declarar invariante para cópia autoritativa e réplicas de recuperação |
| Bases legais LGPD e atendimento de direitos | LGPD, arts. 6º, 7º, 16 e 18 | Consentimento e exclusão estão documentados, mas com destaque excessivo | Parcial | Ledger de bases/finalidades e exceções de retenção; consentimento não universal |
| Segurança, continuidade e controles internos | Res. CVM 60, arts. 17, 19 e 20, quando aplicável | Criptografia e autorização fortes; governança operacional incompleta | Parcial | RTO/RPO, backups, restauração testada, revisão de acesso, incidentes e auditoria |
| Livros digitais e prova de integridade | IN DREI 82 | Hash, assinatura e append-only atendem a base técnica | Parcial | Gerar termos, exportação estável, autenticação e custódia formal |
| e-Financeira | IN RFB 1.571 e alterações | Conector pode ser criado; enquadramento não modelado | Condicional | Matriz fiscal por atividade; não vincular automaticamente ao tipo societário |
| DIRF após ano-calendário 2024 | IN RFB 2.043 e orientação da RFB | eSocial já aparece entre conectores | Necessita correção documental | Remover DIRF futura; especificar eSocial/EFD-Reinf e recibos |

## 12. Alterações documentais propostas

### 12.1 `docs/conceitos/modalidade-de-rede.md`

Adicionar a distinção entre:

- **capacidade opcional do produto genérico**; e
- **controle obrigatório de um perfil regulatório**.

Criar o perfil `corporate-regulated/securitization`, no qual KYC/KYB, beneficiário final, PLD/FTP, retenção autoritativa, segregação de funções, dupla aprovação para eventos sensíveis e trilha exportável não possam ser desativados pelo administrador comum.

### 12.2 `docs/conceitos/poda-segura.md` e protocolo de sincronização

Declarar normativamente:

- poda é política de réplica e não de destruição da fonte autoritativa;
- super peers autoritativos e réplicas de recuperação preservam registros integrais sujeitos a retenção;
- o cliente mantém hash, identificador, estado de retenção e prova de continuidade quando o payload local for podado;
- reidratação, restauração e reconstrução por data-base devem ser testáveis;
- anonimização e expurgo obedecem legal hold e matriz de bases jurídicas.

### 12.3 `docs/caderno-2-protocol/02-cryptographic-lineage-and-auth.md`

Acrescentar:

- níveis de garantia de identidade;
- vínculo temporal entre chave, identidade civil/empresarial e poderes de representação;
- revogação e substituição de chaves sem apagar a autoria histórica;
- pacote de evidência de assinatura;
- política graduada de assinatura básica, avançada e qualificada;
- carimbo do tempo ACT para instrumentos/ancoragens definidos por risco;
- distinção entre assinatura criptográfica de evento e assinatura jurídica do documento subjacente.

### 12.4 `docs/caderno-3-sdk/01-sqlite-and-projections-schema.md`

Substituir a política plana “financeiro: 5 anos” por uma tabela configurável:

```text
classe_documental
fundamento_legal
evento_inicial
prazo
regra_de_prorrogação
legal_hold
destinação_final
aprovador
versão_da_política
```

Separar claramente:

- estado de sincronização da réplica;
- estado de retenção da fonte autoritativa;
- estado de privacidade/visibilidade;
- estado jurídico do título.

Proibir que `expunged` remova a única cópia de documentos, assinaturas, ordens ou relações de titularidade ainda sujeitos a guarda.

### 12.5 `docs/caderno-1-vision/03-legal-and-compliance-framework.md`

Revisar o modelo centrado em consentimento para um ledger de finalidade e base legal. Incluir:

- obrigação legal/regulatória;
- execução de contrato;
- exercício regular de direitos;
- proteção do crédito;
- consentimento quando aplicável;
- retenção após término do tratamento;
- legal hold, restrição de acesso e auditoria de decisões de privacidade.

### 12.6 Nova especificação de domínio: emissão privada e securitização

Criar uma especificação própria, sem alterar o núcleo genérico, contendo no mínimo:

1. **Dossiê da emissão:** deliberação, escritura, forma nominativa não escritural ou escritural, aditamentos, publicações, Junta Comercial, garantias e parecer de enquadramento.
2. **Instrumento:** emissor, série, classe, quantidade, valor, remuneração, vencimento, covenants, condições de circulação e eventos.
3. **Titularidade:** conta individual, titular e beneficiário final, posição, custo/valor informacional quando aplicável e histórico.
4. **Movimentação:** subscrição, integralização, transferência, cancelamento, conversão, resgate e estorno por evento compensatório — nunca alteração silenciosa.
5. **Ordens e poderes:** documento suporte, signatários, poderes, validações, aprovações e data de eficácia.
6. **Gravames e bloqueios:** tipo, beneficiário, prioridade, documento, início, término e impedimentos operacionais.
7. **Eventos financeiros:** juros, amortização, prêmio, vencimento antecipado, pagamento, retenções e conciliação bancária.
8. **Fechamentos:** posição por data, lista de titulares, extrato individual e hash do fechamento.
9. **Livros formais:** Registro e Transferência de Debêntures Nominativas, termos de abertura/encerramento, autenticação, recibo e versão fechada.
10. **Registro externo:** entidade, protocolo, recibo, estado, divergência e reconciliação.
11. **Patrimônio separado:** lastro, elegibilidade, cessão, afetação, fluxo de caixa, contas, razão e demonstrações próprias.
12. **Governança:** segregação de funções, quatro olhos, exceção formal, auditoria e acesso de autoridade.

### 12.7 `docs/caderno-3-sdk/06-connectors.md`

Documentar adaptadores condicionais para:

- Junta Comercial;
- entidade de registro e depositário central;
- provedor de assinatura e validador ICP-Brasil;
- ACT para carimbo do tempo;
- eSocial e EFD-Reinf;
- e-Financeira somente após enquadramento;
- bancos, contas vinculadas e conciliação;
- listas de PEP, sanções e beneficiário final.

Cada integração deve preservar solicitação, resposta, protocolo, recibo, versão de leiaute, identidade técnica, retificação e vínculo com o evento de negócio.

## 13. Critérios para declarar a arquitetura suficiente

A arquitetura poderá ser declarada suficiente para o caso-base de debênture privada somente quando a especificação permitir demonstrar, sem depender de interpretação informal, que:

- [ ] cada emissão possui enquadramento jurídico aprovado e versionado;
- [ ] o processo de colocação registra destinatários, canais e materiais, impedindo comunicação pública não aprovada;
- [ ] escritura, deliberações, arquivamentos, publicações e garantias formam um dossiê íntegro;
- [ ] a forma nominativa não escritural ou escritural está expressa, e os livros próprios ou a instituição autorizada correspondente estão definidos;
- [ ] cada chave/signatura relevante está vinculada à identidade e aos poderes válidos no momento do ato;
- [ ] KYC/KYB, beneficiário final e PLD/FTP são obrigatórios no perfil de securitizadora;
- [ ] o ledger autoritativo é append-only, integral, redundante e não sujeito a poda cliente;
- [ ] correções são eventos compensatórios e nunca reescrita silenciosa;
- [ ] contas, posições, transferências, gravames, bloqueios, eventos e pagamentos estão formalmente modelados;
- [ ] toda movimentação aponta para ordem, documento e cadeia de aprovação válidos;
- [ ] posição histórica, lista de titulares e extrato são reproduzíveis e assináveis;
- [ ] registro ou depósito externo é bloqueante quando o enquadramento o exigir;
- [ ] patrimônios separados possuem isolamento lógico, contábil, de acesso e de relatórios;
- [ ] retenção é calculada por classe, fundamento e evento inicial, com legal hold;
- [ ] pedidos LGPD não destroem registros mantidos por obrigação ou exercício de direitos;
- [ ] há continuidade, backup, restauração, reconciliação e revisão periódica de acessos;
- [ ] obrigações fiscais são habilitadas por uma matriz de enquadramento, não pelo nome da entidade;
- [ ] a plataforma exporta evidências inteligíveis e independentes da aplicação proprietária.

## 14. Registro de fontes oficiais consultadas

### Mercado de capitais, debêntures e securitização

- [Lei 6.385/1976 — mercado de valores mobiliários e ofertas públicas](https://www.planalto.gov.br/ccivil_03/leis/l6385compilada.htm): arts. 2º e 19.
- [Lei 6.404/1976 — Lei das S.A.](https://www.planalto.gov.br/ccivil_03/leis/l6404consol.htm): arts. 31, 34, 52, 61 a 63, 74, 100, 101 e 103.
- [Lei 14.430/2022 — securitização e Certificados de Recebíveis](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2022/lei/l14430.htm): arts. 18 a 28.
- [Lei 12.810/2013 — registro e depósito centralizado](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2013/lei/l12810.htm): regime jurídico da infraestrutura de mercado.
- [Resolução CVM 31 — depósito centralizado](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol031.html): aplicável quando houver depósito centralizado.
- [Resolução CVM 33 — escrituração](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol033.html): perímetro do escriturador autorizado e requisitos operacionais.
- [Resolução CVM 50 — PLD/FTP](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol050.html): aplicável aos participantes nela previstos, incluindo securitizadoras.
- [Resolução CVM 60 — companhias securitizadoras](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol060.html): companhias registradas e ofertas públicas; benchmark para controles.
- [Resolução CVM 160 — ofertas públicas](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol160.html): caracterização, registro e rito das ofertas públicas.
- [Resolução CVM 232 — regime FÁCIL](https://conteudo.cvm.gov.br/export/sites/cvm/legislacao/resolucoes/anexos/200/resol232consolid.pdf): regime especial opcional para companhias de menor porte; não substitui a Resolução 160 em geral.
- [Resolução CVM 226/2025](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol226.html): alterações verificadas nos textos das Resoluções CVM 60 e 160.
- [Resolução CVM 236/2025](https://conteudo.cvm.gov.br/legislacao/resolucoes/resol236.html): alteração verificada no regime FÁCIL da Resolução CVM 232.
- [Resolução CVM 245/2026](https://conteudo.cvm.gov.br/legislacao/resolucoes/anexos/200/resol245.htm): diligência reforçada e atualização da Resolução CVM 50, vigente desde 15 de julho de 2026.
- [IN DREI 82/2021 consolidada — livros digitais](https://www.gov.br/empresas-e-negocios/pt-br/drei/legislacao/arquivos/legislacoes-federais/indrei822023_compilada.pdf): segurança, integridade, assinatura, autenticação e custódia.
- [Ofício Circular DREI 92/2026 — livros de debêntures nominativas](https://www.gov.br/empresas-e-negocios/pt-br/drei/legislacao/oficios-circulares/arquivos/sei_57677695_oficio_circular_92.pdf/%40%40download/file): orientação emitida para sociedades limitadas com regência supletiva da Lei das S.A.; usada como reforço interpretativo, não como norma autônoma da sociedade anônima.
- [Nota Técnica DREI 135/2026](https://www.gov.br/empresas-e-negocios/pt-br/drei/legislacao/notas-tecnicas/sei_57618792_nota_tecnica_135.pdf): fundamento do Ofício Circular 92/2026 e registro de que a matéria ainda estava em estudo para normatização nacional.

### Identidade, assinatura e prova

- [MP 2.200-2/2001 — ICP-Brasil e outros meios de assinatura](https://www.planalto.gov.br/ccivil_03/mpv/antigas_2001/2200-2.htm): art. 10.
- [Lei 14.063/2020 — níveis de assinatura eletrônica](https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/lei/l14063.htm): terminologia e regras para interações em seu âmbito; não aplicada automaticamente a relações exclusivamente privadas.
- [Lei 13.105/2015 — Código de Processo Civil](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13105.htm): art. 784, I e § 4º.
- [STJ, REsp 2.159.442/PR — assinatura Clicksign não ICP-Brasil](https://www.stj.jus.br/sites/portalp/Paginas/Comunicacao/Noticias/2024/03122024-Falta-de-credenciamento-da-entidade-certificadora-na-ICP-Brasil--por-si-so--nao-invalida-assinatura-eletronica-.aspx): validade não afastada apenas pela falta de credenciamento.
- [ITI — carimbo do tempo](https://www.gov.br/iti/pt-br/acesso-a-informacao/perguntas-frequentes/carimbo-do-tempo): alcance probatório do serviço de ACT.

### PLD/FTP, privacidade, guarda e obrigações fiscais

- [Lei 9.613/1998 — prevenção à lavagem de dinheiro](https://www.planalto.gov.br/ccivil_03/leis/l9613compilado.htm): arts. 9º a 11.
- [Lei 13.709/2018 — LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm): arts. 6º, 7º, 16 e 18.
- [Lei 10.406/2002 — Código Civil](https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm): arts. 1.179 e 1.194.
- [IN RFB 1.571/2015 — e-Financeira](https://normas.receita.fazenda.gov.br/sijut2consulta/link.action?idAto=65746&visao=anotado): sujeitos, informações e prazos, conforme alterações vigentes.
- [IN RFB 2.278/2025 — materiais oficiais da e-Financeira](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/apresentacoes/sped/e-financeira): instituições de pagamento e participantes de arranjos; confrontada também com a [orientação oficial da Receita](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2025/setembro/receita-orienta-entidades-e-instituicoes-sobre-a-e-financeira-instituicoes-tem-ate-o-final-de-outubro-para-prestar-informacoes-do-primeiro-semestre/).
- [Solução de Consulta Cosit 3/2018](https://normas.receita.fazenda.gov.br/sijut2consulta/anexoOutros.action?idArquivoBinario=47453): caso específico de securitizadora e e-Financeira.
- [IN RFB 2.043/2021 e Receita Federal — substituição da DIRF](https://www.gov.br/receitafederal/pt-br/canais_atendimento/fale-conosco/suporte-a-dirf/leiame): eSocial e EFD-Reinf para fatos desde o ano-calendário 2025; a página oficial identifica os eventos substitutos e remete ao regime da IN.

## 15. Segunda validação das conclusões

Esta tabela foi preenchida após a releitura integral do documento, confrontando cada conclusão material com a fonte oficial indicada.

| Conclusão revalidada | Fontes confrontadas | Resultado |
|---|---|---|
| Debênture é valor mobiliário e emissão pública depende do regime CVM | Lei 6.385, arts. 2º e 19; Res. CVM 160, arts. 3º e 4º | Confirmada |
| “Sem publicidade” não é teste jurídico suficiente | Lei 6.385, art. 19, § 3º; Res. CVM 160, art. 3º | Confirmada; exige análise factual da comunicação e distribuição |
| Debênture privada, nominativa e não escritural, fora do depósito centralizado, não exige automaticamente a contratação de escriturador autorizado CVM | Lei 6.404, arts. 31, 34, 63 e 103; Res. CVM 33, arts. 1º e 2º | Confirmada dentro das premissas; não se confunde com serviço escritural e outras normas podem criar registro ou formalidade distinta |
| Lei das S.A. rege a debênture, sua escritura, atos de emissão e forma nominativa | Lei 6.404, arts. 52, 61 a 63 | Confirmada |
| Plataforma própria pode ser o suporte técnico dos livros e registros nominativos privados mantidos pela companhia | Lei 6.404, arts. 31, 63 e 103; IN DREI 82, arts. 2º a 8 e 18-A; Ofício DREI 92/2026 como reforço | Confirmada, desde que não se apresente como serviço escritural regulado e satisfaça formalização, integridade, custódia e autenticação |
| A opção pela forma escritural não pode ser inferida apenas porque o banco é digital | Lei 6.404, art. 34, § 2º, e art. 63, § 2º; Res. CVM 33 | Confirmada; a forma jurídica deve constar da escritura e acionar a infraestrutura adequada |
| A Lei 14.430 pode alcançar debêntures representativas de securitização | Lei 14.430, arts. 18 e 22, § 7º | Confirmada |
| Todo CR requer registro ou depósito; depósito é obrigatório no público/mercado organizado | Lei 14.430, art. 23 | Confirmada |
| Patrimônio separado exige registros contábeis independentes | Lei 14.430, art. 28 | Confirmada |
| Append-only e hash não suprem identidade, poderes, posição e documentos suporte | Lei 6.404, arts. 61, 62 e 103; Res. CVM 33, arts. 13 a 16, como benchmark | Confirmada como conclusão arquitetural |
| KYC pode ser opcional no produto genérico, mas não no perfil de securitizadora | Lei 9.613, arts. 9º e 10; Res. CVM 50 | Confirmada |
| Retenção financeira não pode ser resumida universalmente a cinco anos | Lei 9.613, art. 10; Código Civil, art. 1.194; Res. CVM 60, art. 57, se aplicável | Confirmada; usar o maior prazo aplicável e legal hold |
| LGPD não obriga apagar dados mantidos por obrigação legal/regulatória | LGPD, arts. 7º, 16 e 18 | Confirmada |
| e-CPF/e-CNPJ não é obrigatório em toda assinatura privada | MP 2.200-2, art. 10, §§ 1º e 2º; CPC, art. 784, § 4º | Confirmada; exigências específicas do ato ou sistema permanecem |
| Clicksign pode gerar assinatura válida sem ICP-Brasil | STJ, REsp 2.159.442/PR; MP 2.200-2, art. 10, § 2º | Confirmada, dependente da aceitação e das evidências do caso |
| Carimbo do tempo ACT é reforço probatório, não requisito universal | ITI; ausência de imposição geral nas normas examinadas | Confirmada |
| e-Financeira não decorre automaticamente do nome “securitizadora” | IN RFB 1.571; IN RFB 2.278; SC Cosit 3/2018 | Confirmada; requer reenquadramento sempre que atividades ou normas mudarem |
| DIRF foi substituída para fatos desde o ano-calendário 2025 | Receita Federal; regime da EFD-Reinf/eSocial | Confirmada |
| Resolução CVM 232 não revogou o regime geral da Resolução CVM 160 | Res. CVM 232 e referências expressas à Res. CVM 160 | Confirmada; FÁCIL é regime especial e condicional |

## 16. Veredito final

No caso-base — sociedade por ações, colocação genuinamente privada, debênture nominativa não escritural, sem depósito centralizado e sem característica adicional que imponha infraestrutura autorizada —, a securitizadora **pode usar a plataforma própria como substrato do ledger autoritativo e dos livros mantidos pela companhia**, sem contratar automaticamente um escriturador autorizado pela CVM. Isso não permite oferecer serviço regulado de escrituração a terceiros nem chamar o título de “escritural” sem cumprir o regime correspondente.

O desenho atual ainda é **parcialmente aderente**, não por falha do modelo append-only, mas porque a especificação não cristalizou o perfil regulatório, a semântica de titularidade e movimentação, a cadeia de autoridade, os dossiês societários, a retenção por fundamento e os condicionantes de registro externo.

As alterações propostas preservam a flexibilidade original: rede social continua podendo usar identidade leve e poda agressiva; a rede de securitização ativa um perfil mais estrito, com controles não opcionais. Esse é o ponto de equilíbrio arquitetural correto entre núcleo genérico e conformidade setorial.
