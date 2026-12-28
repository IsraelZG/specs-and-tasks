# Handoff — diagnóstico de sessões Crush/Estaleiro

Gerado em: 2026-07-25 00:00 America/Sao_Paulo  
Sessão de origem: conversa sobre importação do `crush.db`, analytics de desenvolvimento e segmentação por task/etapa  
Foco: consolidar o que já implementamos, o que já validamos em dados reais, o que falta validar/implementar e como continuar sem perder contexto

## 1. Objetivo real desta frente

O objetivo evoluiu durante a conversa e ficou assim:

1. importar sessões do Crush CLI para o banco canônico do Estaleiro;
2. suportar importações incrementais com deduplicação;
3. rodar diagnósticos sobre sessões armazenadas no banco do Estaleiro;
4. permitir que esse mesmo pipeline funcione depois também para sessões nativas do Estaleiro;
5. combinar:
   - métricas determinísticas locais; e
   - classificação semântica por modelo remoto leve;
6. descer o nível de análise de “sessão” para “trechos por task e por etapa”:
   - hardening
   - work
   - review
   - rework
   - integration / merge / fechamento
   - outros estágios relevantes

Em outras palavras: não basta saber “esta sessão usou muitas tools”. Precisamos saber, dentro da sessão:

- qual trecho correspondeu a qual task;
- em que etapa do fluxo MGTIA aquele trecho estava;
- qual modelo trabalhou naquele trecho;
- quantos tokens, tool calls, retries, duplicações e tempo foram consumidos por trecho;
- onde o processo ficou caro, lento, redundante ou mal roteado.

## 2. Bancos e caminhos importantes

- Banco do Crush (origem): `C:\Dev2026\Docs\.crush\crush.db`
- Banco canônico do Estaleiro usado no trabalho: `C:\Dev2026\superapp\apps\estaleiro\estaleiro.db`
- Backup criado antes da importação:
  - diretório: `C:\tmp\estaleiro-db-backups`
  - exemplo observado: `estaleiro-20260724-162859.db*`

## 3. O que já foi validado em dados reais

### 3.1 Importação do Crush para o banco do Estaleiro

Importação executada com sucesso.

Resultado importado:

- 681 conversas
- 109.439 mensagens

Antes disso houve um bloqueio de schema:

- erro: `table conversations has no column named workspace_root`
- correção aplicada: rodar a migração `createConversationStore(db)` sobre `estaleiro.db`

Conclusão: o caminho de importação já foi exercitado em base real e funcionou depois do alinhamento de schema.

### 3.2 Refresh das facts determinísticas

O refresh local das facts de analytics foi executado com sucesso via rota do Estaleiro.

Resultado observado:

```json
{"calculated":681,"unchanged":0,"markedStale":0}
```

### 3.3 Sumário local já extraído do corpus importado

Métricas globais observadas:

- sessões: 681
- mensagens: 109.439
- toolCalls: 60.248
- inputTokens: 46.952.271
- outputTokens: 838.006
- costUsd: 17.66708752
- toolTokens estimados: 6.788.243

Insights operacionais importantes:

- 656 de 681 sessões usaram tools
- média de tool calls por sessão: 88,47
- máximo de tool calls em uma sessão: 988
- 317 sessões com tool calls duplicadas exatas
- 415 sessões com transport errors
- chars de input em tools: 27.064.039
- chars de output em tools: 240.916

Ferramentas dominantes no corpus:

- `bash`: 24.740
- `view`: 16.134
- `edit`: 4.870
- `grep`: 3.358
- `glob`: 2.685
- `todos`: 2.019
- `write`: 1.402

Distribuição de tool calls:

- p50: 49
- p90: 230
- p95: 308

Leitura prática:

- o maior custo do processo está em descoberta/navegação/leitura/edição;
- o gargalo principal não parece ser geração de resposta do modelo;
- a fase cara está antes e ao redor da execução.

### 3.4 Cuidado com uma métrica ainda não confiável

Foi observado que `unmatched_tool_result_count` ficou quase 1:1 com `toolCallCount` no corpus importado do Crush.

Interpretação atual:

- isso provavelmente é limitação do importer/normalizer atual;
- não deve ser tratado ainda como comportamento real do agente;
- essa métrica precisa de revisão antes de ser usada para decisão.

## 4. Achados já obtidos sobre otimização do fluxo

### 4.1 Efeito do novo comando de contexto inicial

Foi comparado um período recente, já com o novo fluxo de contexto inicial, contra a baseline anterior.

Janela recente:

- 2026-07-21 a 2026-07-24

Baseline:

- 2026-06-21 a 2026-07-20

Resultado:

- avg tool calls/session: `91.77 -> 71.14` (-22,5%)
- avg discovery calls/session: `74.00 -> 57.19` (-22,7%)
- avg discovery ratio: `83,54% -> 81,60%` (-1,94 pp)
- avg discovery tokens/session: `2837,60 -> 2442,27` (-13,9%)
- avg discovery chars/session: `11243,01 -> 9684,52` (-13,9%)
- avg duplicate calls/session: `2,97 -> 1,16` (-61,0%)
- avg transport errors/session: `2,77 -> 1,82` (-34,3%)

Mas houve um efeito colateral:

- calls before first edit: `15,60 -> 21,89` (+40,3%)
- discovery before first edit: `14,35 -> 19,94` (+39,0%)

Leitura prática:

- o novo fluxo ajudou a reduzir descoberta ad hoc total;
- porém ele front-loadou descoberta no começo;
- isto ainda não reduziu o “tempo até a primeira ação útil”.

### 4.2 Hipóteses de otimização priorizadas por impacto

As hipóteses mais promissoras, dadas as métricas já vistas:

1. reduzir descoberta repetida antes do primeiro edit  
   Maior potencial de impacto porque ainda estamos gastando muitas chamadas antes da primeira intervenção concreta.

2. melhorar roteamento de contexto por task/etapa  
   Se o agente entrar já sabendo task, etapa, arquivos centrais e estado do fluxo, deve cair bastante o custo de navegação.

3. persistir memória operacional por task  
   Evita redescobrir “onde está”, “o que falta”, “qual parecer bloqueou”, “qual arquivo concentra a mudança”.

4. reduzir tool calls duplicadas exatas  
   Já caiu com o novo fluxo, então vale continuar: há sinal de ganho fácil.

5. tratar melhor transport/runtime errors  
   Há custo não trivial em tentativas perdidas e reexecuções.

6. escolher melhor o modelo por complexidade/etapa  
   Os dados sugerem diferença operacional relevante entre famílias de modelo.

## 5. Comparação por tipo de modelo

Foi possível extrair o tipo de modelo por sessão.

Top modelos brutos observados:

- `minimax-m3`: 238 sessões
- `big-pickle`: 139
- `deepseek-v4-pro`: 135
- `deepseek-v4-flash`: 56
- `qwen3.7-plus`: 25

Comparação por família normalizada:

### minimax

- sessões: 240
- avg tool calls: 123,76
- avg discovery calls: 108,96
- avg exact tokens: 72.801,86
- avg duplicate calls: 3,79
- avg transport errors: 2,99
- avg calls before first edit: 24,35

### deepseek

- sessões: 209
- avg tool calls: 92,29
- avg discovery calls: 64,34
- avg exact tokens: 96.810,70
- avg duplicate calls: 2,47
- avg transport errors: 3,18
- avg calls before first edit: 15,91

### big-pickle

- sessões: 139
- avg tool calls: 50,19
- avg discovery calls: 39,89
- avg exact tokens: 37.354,55
- avg duplicate calls: 1,51
- avg transport errors: 1,65
- avg calls before first edit: 6,90

### qwen3.7-plus

- sessões: 25
- avg tool calls: 37,12
- avg discovery calls: 31,72
- avg exact tokens: 43.733,72
- avg duplicate calls: 0,72
- avg transport errors: 1,32
- avg calls before first edit: 9,72

Leitura prática:

- `minimax` apareceu como a família mais cara em toolflow;
- `deepseek` ficou no meio;
- `big-pickle` e `qwen3.7-plus` pareceram mais eficientes operacionalmente;
- isso é observacional, não experimental.

### Cruzamento com complexidade da task

Limitação importante:

- só 77 de 681 sessões puderam ser ligadas com segurança a tasks/complexidade;
- as sessões importadas do Crush não traziam `task_id` estruturado;
- o vínculo foi inferido por menção explícita da task no título;
- 11 títulos eram ambíguos.

Conclusão:

- já existe sinal útil;
- mas para comparações sérias por complexidade, precisamos da nova camada de segmentação por trecho/task/etapa.

## 6. Pipeline remoto já testado

O usuário autorizou explicitamente enviar algumas conversas para modelo remoto leve.

Modelo usado no teste:

- `deepseek/deepseek-v4-flash`

Teste executado em lote pequeno de 3 sessões pela rota do analytics.

Resultados observados:

1. sessão `daeb982a-2ece-4197-87e5-53294c8467e1`
   - 87 msgs / 42 tools
   - categoria: `operations`
   - outcome: `partial`
   - confidence: `0.95`
   - retryGroups: `2`

2. sessão `4bc1a6bd-2f5f-4ffd-9bc5-846de5f9c7c7`
   - 75 msgs / 40 tools
   - categoria: `review`
   - outcome: `resolved`
   - confidence: `0.9`

3. sessão `bf8360fd-c947-487c-aa86-212b604dce12`
   - 31 msgs / 21 tools
   - categoria: `implementation`
   - outcome: `resolved`
   - confidence: `1.0`

Sumário após o teste:

- analyzedSessions: 3
- resolvedSessions: 2
- avoidableRetryGroups: 1
- averageConfidence: 0.95

Conclusão:

- o pipeline remoto básico funciona;
- o próximo passo não era mais “provar que a chamada remota funciona”;
- era enriquecer o corpus e a classificação para operar em nível de task/etapa.

## 7. O que foi implementado no código

## 7.1 Meta-objetivo desta rodada de implementação

Foram perseguidos três passos:

1. expor mais metadata por mensagem no corpus;
2. estender a classificação remota para devolver `taskSegments[]`;
3. persistir e expor métricas derivadas por segmento.

## 7.2 Arquivos alterados

### `C:\Dev2026\superapp\packages\plugin-agent-learning\src\types.ts`

Adições principais:

- novos campos opcionais em `CorpusMessage`:
  - `modelId`
  - `provider`
  - `updatedAt`
  - `finishedAt`
  - `sourceExternalId`
  - `isSummary`
- novos tipos:
  - `TaskStage`
  - `TaskMatchMethod`
  - `TaskSegmentClassification`
  - `TaskSegmentDetail`
- `SessionClassification.taskSegments`
- `SessionDetail.taskSegments`

### `C:\Dev2026\superapp\packages\plugin-agent-learning\src\classifier.ts`

Intenção implementada:

- bump do schema/prompt para versão 2;
- schema zod para task segment;
- instrução explícita para o modelo devolver `taskSegments`;
- sanitização de segmentos inválidos;
- saneamento de ranges e referências de tool call.

Observação importante:

- este arquivo foi um dos afetados pela confusão com `apply_patch` em path absoluto;
- a versão confiável é a reaplicada com path relativo;
- vale reler o arquivo antes de continuar qualquer mudança.

### `C:\Dev2026\superapp\packages\plugin-agent-learning\src\task-segments.ts`

Arquivo novo.

Responsabilidade:

- construir `TaskSegmentDetail[]` de forma determinística a partir de:
  - classificação remota;
  - corpus;
  - facts;
  - análise/runs disponíveis.

Métricas calculadas por segmento:

- task/stage
- método de match
- intervalo de mensagens
- modelo(s) e provider(s)
- exact input/output/total tokens
- estimated input/output/total tokens
- toolCallCount
- discoveryCallCount
- duplicateCallCount
- transportErrorCount
- startAt
- endAt
- wallClockMs
- callsBeforeFirstEdit

Conjunto de discovery tools incluído:

- `bash`
- `view`
- `grep`
- `glob`
- `ls`
- `read_mcp_resource`
- `mcp_headroom_headroom_retrieve`
- `mcp_git_git_status`
- `mcp_git_git_log`
- `mcp_git_git_diff`

### `C:\Dev2026\superapp\packages\plugin-agent-learning\src\index.ts`

Exporta os novos tipos e `buildTaskSegmentDetails`.

### `C:\Dev2026\superapp\packages\plugin-agent-learning\src\store.ts`

Mudanças principais:

- criação da tabela `agent_learning_task_segments`
- criação de índices por conversa e por analysis run
- novo tipo `TaskSegmentRow`
- novos métodos:
  - `replaceTaskSegments(conversationId, analysisRunId, contentHash, segments)`
  - `taskSegmentsForAnalysis(analysisRunId)`

### `C:\Dev2026\superapp\packages\plugin-agent-learning\src\service.ts`

Mudanças principais:

- usa `buildTaskSegmentDetails`
- no `detailFor`, tenta carregar segmentos persistidos e faz fallback para recomputar
- no `analyze`, persiste segmentos após a classificação
- expõe `taskSegments` em `SessionDetail`

Correção final aplicada:

- `let taskSegments: TaskSegmentDetail[] = [];`

Isso foi necessário para fechar erro de build.

### `C:\Dev2026\superapp\packages\plugin-agent-learning\src\conversation-normalizer.ts`

Mudança intencional:

- o `contentHash` passa a considerar os novos metadados relevantes da mensagem

Isso importa porque:

- análises antigas podem ficar stale após esse enriquecimento;
- pode ser necessário forçar refresh/reanálise em conversas já processadas.

### `C:\Dev2026\superapp\apps\estaleiro\core\src\conversation-store.ts`

Mudanças principais:

- `ConversationMessage` ganhou metadados opcionais equivalentes
- adição de `loadImportMeta(messageIds)`
- `get(id)` agora enriquece mensagens importadas com metadata de `conversation_import_messages`
- `appendMessage()` mantém defaults nulos para mensagens nativas sem esses dados

### `C:\Dev2026\superapp\apps\estaleiro\core\src\development-analytics-provider.ts`

Mudança:

- o corpus passado ao analytics agora encaminha os metadados extras das mensagens

### Testes

#### `C:\Dev2026\superapp\packages\plugin-agent-learning\test\classifier.test.ts`

- atualizado para schema v2
- inclui exemplo de `taskSegments`
- cobre sanitização de segmentos inválidos

#### `C:\Dev2026\superapp\packages\plugin-agent-learning\test\store.test.ts`

- cobre a nova tabela `agent_learning_task_segments`
- cobre `replaceTaskSegments()` e `taskSegmentsForAnalysis()`

## 8. O que já foi validado no código

Depois das correções finais, os checks observados ficaram verdes:

- `pnpm --filter @plataforma/plugin-agent-learning test` ✅
- `pnpm --filter @plataforma/plugin-agent-learning build` ✅
- `pnpm --filter @plataforma/estaleiro-core build` ✅

Observação:

- houve uma falha intermediária por tipagem implícita em `service.ts`;
- isso foi corrigido com import de `TaskSegmentDetail` e tipagem explícita da variável.

## 9. O que falta validar

Esta é a principal pendência técnica real.

Ainda não foi feita a validação funcional de ponta a ponta do novo fluxo com `taskSegments`.

Falta:

1. subir o servidor local do Estaleiro;
2. reprocessar ao menos uma sessão real;
3. chamar a análise remota novamente;
4. inspecionar a resposta/detalhe persistido para confirmar:
   - `taskSegments` preenchido;
   - task/stage corretos;
   - modelo/provider corretos;
   - tokens/tempo por segmento plausíveis;
   - persistência em `agent_learning_task_segments`.

## 10. Próximos passos recomendados

### Passo 1 — verificar os arquivos realmente presentes

Por causa de um comportamento estranho anterior com `apply_patch` em paths absolutos, a primeira coisa recomendada é reler estes arquivos e confirmar o conteúdo:

- `C:\Dev2026\superapp\packages\plugin-agent-learning\src\classifier.ts`
- `C:\Dev2026\superapp\packages\plugin-agent-learning\src\task-segments.ts`
- `C:\Dev2026\superapp\packages\plugin-agent-learning\src\service.ts`
- `C:\Dev2026\superapp\apps\estaleiro\core\src\conversation-store.ts`

O ponto-chave aqui é simples:

- as alterações confiáveis são as reaplicadas com path relativo `../superapp/...`;
- não assumir que toda alteração “aparentemente aplicada” em path absoluto realmente ficou no arquivo final.

### Passo 2 — subir o Estaleiro localmente

Diretório:

- `C:\Dev2026\superapp\apps\estaleiro`

Comandos de verificação que já fizeram sentido nesta frente:

```bash
rtk corepack pnpm --filter @plataforma/plugin-agent-learning test
rtk corepack pnpm --filter @plataforma/plugin-agent-learning build
rtk corepack pnpm --filter @plataforma/estaleiro-core build
```

Depois, subir a app localmente e usar as rotas de analytics.

### Passo 3 — forçar refresh/reanálise de uma sessão boa para teste

Idealmente escolher uma sessão que:

- mencione explicitamente uma task no título;
- tenha tamanho moderado;
- tenha mistura suficiente de messages/tool calls;
- possua chance real de conter mais de uma etapa.

Rotas úteis:

- `POST /api/development-analytics/refresh`
- `POST /api/development-analytics/sessions/:id/analyze`
- `GET /api/development-analytics/sessions/:id`

Na reanálise, usar:

- modelo: `deepseek/deepseek-v4-flash`
- `force: true`

### Passo 4 — inspecionar a persistência

Confirmar:

- criação/preenchimento de `agent_learning_task_segments`
- coerência dos `messageStartIndex` / `messageEndIndex`
- coerência dos `toolCallIds`
- coerência de `wallClockMs`
- coerência da distribuição de tokens entre segmentos

### Passo 5 — só então escalar o processamento

Se a validação de 1 sessão estiver boa:

- rodar um lote pequeno;
- inspecionar manualmente 3–5 casos;
- só depois disparar volume maior.

## 11. Métricas novas que agora fazem sentido perseguir

Com a segmentação por task/etapa, as métricas mais úteis passam a ser:

1. tempo por etapa  
   Hardening, work, review, rework etc.

2. tool calls por etapa  
   Especialmente discovery vs action.

3. tempo até primeira ação útil por etapa  
   Não só por sessão inteira.

4. retries por objetivo  
   Quantas vezes o agente precisou “tentar de novo” para resolver o mesmo subobjetivo.

5. custo por task  
   Tokens e tool workload por task, não apenas por sessão.

6. custo por etapa x modelo  
   Ex.: review com modelo A é barato, rework com modelo B explode.

7. handoff tax  
   Custo adicional entre hardening -> work -> review -> rework.

8. recovery cost após erro  
   Quanto tempo/tokens a sessão perde quando cai em transport error ou falha de ambiente.

9. taxa de redescoberta  
   Quantas vezes a sessão revisita os mesmos arquivos/comandos/consultas.

10. eficiência por complexidade declarada  
    Cruzar complexidade `haiku | sonnet | opus` do frontmatter da task com consumo real por etapa.

## 12. Restrições e decisões já tomadas

- o texto bruto da conversa é importante para análise e classificação;
- a direção atual não é “jogar fora o texto”, e sim:
  - usar o banco do Estaleiro como base canônica das sessões;
  - enriquecer analytics sem perder a capacidade de reconstrução/inspeção;
  - evitar duplicações ruins ou cópias desnecessárias onde houver possibilidade de referenciar metadados/import data de forma mais limpa.

Também ficou decidido que:

- a ferramenta de diagnóstico deve operar sobre sessões do banco do Estaleiro;
- o import do Crush é uma ferramenta separada;
- deve haver suporte a import incremental com deduplicação;
- o destino final é migrar o fluxo de desenvolvimento do Crush para o Estaleiro;
- por isso a análise precisa funcionar nativamente com sessões do próprio Estaleiro.

## 13. Cuidados operacionais

1. Há conteúdo sensível em conversas de desenvolvimento.  
   O envio para modelo remoto só deve continuar porque houve autorização explícita do usuário nesta thread.

2. O conteúdo dos segmentos precisa ser auditável.  
   Não basta a classificação do LLM “parecer boa”; precisamos conseguir comparar com o transcript.

3. O importer/normalizer ainda merece auditoria extra.  
   Principalmente onde o comportamento observado parece implausível, como no caso de `unmatched_tool_result_count`.

4. O passo que mais merece inspeção manual agora é a segmentação.  
   É onde existe maior risco de parecer convincente mas deslocar boundaries de task/etapa.

## 14. Pendências menores / housekeeping

- verificar se ficou algum artefato temporário de teste em:
  - `C:\Dev2026\superapp\apps\estaleiro\.codex-patch-test`

Se existir, remover depois de confirmar que não é usado por ninguém.

## 15. Sugestão de continuidade imediata

Se alguém for assumir daqui, a sequência mais segura é:

1. reler os arquivos alterados;
2. rodar os 3 checks que já estavam verdes;
3. subir o Estaleiro;
4. escolher 1 sessão com task explícita;
5. forçar reanálise com `deepseek/deepseek-v4-flash`;
6. validar `taskSegments` na resposta e no banco;
7. ajustar o que faltar;
8. só então escalar para lote.

## 16. Arquivos centrais para continuar

- `C:\Dev2026\superapp\packages\plugin-agent-learning\src\types.ts`
- `C:\Dev2026\superapp\packages\plugin-agent-learning\src\classifier.ts`
- `C:\Dev2026\superapp\packages\plugin-agent-learning\src\task-segments.ts`
- `C:\Dev2026\superapp\packages\plugin-agent-learning\src\store.ts`
- `C:\Dev2026\superapp\packages\plugin-agent-learning\src\service.ts`
- `C:\Dev2026\superapp\packages\plugin-agent-learning\src\conversation-normalizer.ts`
- `C:\Dev2026\superapp\apps\estaleiro\core\src\conversation-store.ts`
- `C:\Dev2026\superapp\apps\estaleiro\core\src\development-analytics-provider.ts`
- `C:\Dev2026\superapp\packages\plugin-agent-learning\test\classifier.test.ts`
- `C:\Dev2026\superapp\packages\plugin-agent-learning\test\store.test.ts`

## 17. Resumo executivo

O estado atual é bom:

- a importação Crush -> Estaleiro já funcionou em base real;
- o analytics local já gerou achados úteis;
- já existe comparação por período e por família de modelo;
- a análise remota leve já foi validada em lote pequeno;
- o código foi estendido para suportar segmentação por task/etapa;
- builds e testes principais ficaram verdes.

O que falta não é mais descoberta conceitual; é validação funcional final do novo modelo de segmentação em sessão real.

Se essa validação passar, a frente fica pronta para produzir insights bem mais úteis sobre custo, latência, redundância e eficiência do processo de desenvolvimento.
