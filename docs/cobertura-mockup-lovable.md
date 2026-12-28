# Cobertura do Mockup Lovable × Specs dos Módulos

> Cruzamento entre `inventario-de-telas.md` (o que cada módulo deve ter), `mecanica-de-telas.md`
> (o que o mockup validou — auditoria de 2026-07-07) e a **árvore de código atual do projeto
> Lovable** (`7f5a44a2`, HEAD pós-reforma visual de 2026-07-16). Gerado em 2026-07-20.
> Não commitado — agentes não rodam git no Docs.

Legenda: ✅ implementado/validado · 🟡 existe mas parcial/não auditado · ❌ ausente no mockup.

## Invariantes transversais (valem para TODOS os módulos)

- ❌ **i18n (6 locales + RTL)** — copy 100% pt-BR; nunca exercitado no mockup.
- ❌ **a11y AA sistemática** — só pontos isolados (aria-live, role=alert, aria-pressed).
- 🟡 **Tokens** — mockup agora usa o sistema brutalista (paper/ink/signal) enviado em 2026-07-16, mas a spec exige tokens `--ds-*` e a paleta definitiva é decisão de **T-DS-05** (a paleta do mockup é placeholder por regra).

## A. Globais

### A1. Shell & Composição — código: `shell/*` (AppShell, Workspace, CollapsedStack, panels, flexlayout)
- ✅ App frame (rails, coluna central, footer de status), mecânica de colunas + pilha de colapsados, persistência `model.toJson()`, mobile coluna única.
- ✅ Command palette (em A5).
- ❌ **Workspace switcher** (contrato já fixado em T-SHL-01 §1, sem UI).
- ❌ Deep-link/rota de painel · ❌ drag-and-drop entre painéis / share sheet (T-SHL-04) · ❌ estados painel-em-erro/skeleton/suspenso.

### A2. Identidade & Onboarding — código: `onboarding/*`
- ✅ Boas-vindas (3 entradas), criação de identidade (seed 12/24 + confirmação ativa), desbloqueio.
- ❌ **Cerimônia de convite** (backend T-210 done; o botão existe, o fluxo não).
- ❌ **Pareamento QR + SAS** (T-705 ready) · ❌ gênese gerida · ❌ seletor de persona.

### A3. Permissões & Segurança — código: `security/*`, rota `configuracoes.permissoes`
- ✅ Prompt de consentimento (pesos iguais), gerenciador com revogação por cortesia, bloqueios, estados de acesso.
- 🟡 Copy do acesso negado vaza existência do dado — decisão pendente ao endurecer T-503/T-506.

### A4. Sistema/Configurações — código: rota `configuracoes.index`, `ThemeSync`, themes css
- ✅ Configurações completas (locales declarados, tema, densidade, a11y), ThemeEditor 4 níveis com preview isolado, rede/peers, telemetria, notificações.
- ❌ Menu de conta/avatar no header · ❌ agrupamento de notificações.

### A5. IA & Agentes — código: `ai/CommandPalette`, rota `agente`
- ✅ Palette 3 modos (busca com filtro de permissão pré-render, agir, gerar com streaming + recusa como estado), painel do agente com atribuição de ator, RRF com badge de fonte, geração `SPEC:PAGE` proposta-first.
- ❌ Padrões T1 (assistente contextual por módulo — 3 portas de entrada) são [proposta], nada no mockup.

## B. Módulos de negócio

### B1. Mensageria — código: `messaging/*`, `shell/panels/Messaging`, rota `mensagens.chamada`
- ✅ Lista de conversas, conversa 1:1/grupo com status sending→read e ator IA, composer, offline com fila, chamada 3 estados (LiveKit simulado).
- ❌ **Estado vazio da lista** (gap marcado como BLOCKER de review na spec §6).
- ❌ Falha de envio + retry · ❌ digitando · ❌ presença efêmera (T-MSG-03) · ❌ detalhe de contato/grupo · ❌ encaminhar · ❌ galeria de mídia.

### B2. Marketplace + Fintech — código: `marketplace/*`
- ✅ Vitrine, detalhe, carrinho/checkout com revalidação anti-oversell no submit, saga do pedido com compensação explicada, painel do vendedor, ofertas/lances.
- 🟡 Instrumentos financeiros = placeholder assumido (`FinancePlaceholder.tsx`).
- ❌ Régua de cobrança · ❌ multi-moeda/câmbio · ❌ cupom (vetor "cupom reusado" de T-MK-06 sem tela).

### B3. ERP/CRM — código: `erp/*`
- ✅ Pedidos de venda/compra, estoque multi-depósito com LOCK visual em 3 estados (livre/reservado com TTL/expirado), reserva por modal.
- 🟡 Pipeline kanban, visão 360 (`CustomersView`) e dashboard existem, mas mecânica fina (drag entre etapas, custo de traversal) **não auditada**.
- ❌ Contas a pagar/receber e conciliação = EmptyState "em breve".

### B4. Contábil/Fiscal/RH — código: `contabil/*`
- ✅ Plano de contas, lançamentos derivados com origem, competências com fechamento destrutivo parametrizado e read-only real, visão do contador, folha (`EmployeesView`), export SPED/NF-e (modal).
- ❌ Jurisdição ausente (degradação) · ❌ conector fiscal ausente — vetores de T-CFR-05 sem tela.

### B5. Mapa — código: `mapa/MapaModule` (arquivo único)
- ✅ Busca por proximidade lista↔mapa sincronizados, degradação parcial de localização, rota com proveniência, compartilhamento efêmero com TTL.
- 🟡 Render é **SVG placeholder de propósito** — produção = `maplibre-gl` + conector Classe E (T-MAP-02).

### B6. Logística — código: `logistica/*`
- ✅ Fulfillment em 3 filas com saga, sem-entregadores bloqueando alocação, surge/repasse, disputa segurando escrow, app do entregador (visão básica).
- ❌ WMS fino (endereçamento, inventário cíclico — `WmsView` é casca) · ❌ rastreio ao vivo no mapa · ❌ cotação/etiqueta transportadora · ❌ prova de entrega.

### B7. Social & Feed — código: `social/*`, rota `social.perfil.$id`
- ✅ Feed rankeado com visibilidade por post, ações otimistas, slot de anúncio como post com badge, stories com expiração honesta, compositor, perfil, bloqueio/denúncia.
- ❌ Detalhe do post com thread de comentários (só toast) · ❌ privacidade retroativa (vetor T-SOC-03) · ❌ conexões/seguidores.

### B8. Streaming — código: `streaming/*`
- ✅ Descobrir/canal/player VOD com degradação declarada (sem seeder, renditions processando), live→VOD, estúdio do criador, tip/PPV modal, variante áudio.
- 🟡 Reprodução real = `hls.js` sobre media plane (mockup simula).

### B9. Anúncios — código: `ads/AdsModule` (arquivo único)
- ✅ Campanhas com verba estourada como estado terminal, segmentação bloqueada sem vazar critérios, anti-fraude como transparência, promover item por referência.
- 🟡 Dashboard de medição básico (métricas sobre cliques cobráveis) — pacing fino por task.

### B10. Email — código: `email/EmailModule` (arquivo único)
- ✅ Inbox por thread, multi-conta com sync por conta, thread colapsável, envio como saga, eco suprimido explicado, compositor em overlay fullscreen.
- 🟡 Decisão pendente: modal "confirmar envio" (inventário) × envio direto (mockup; recomendação da mecânica: sem modal).

### B11. Calendário — código: `calendario/CalendarioModule` (arquivo único)
- ✅ 4 visões, instâncias virtuais por janela (invariante T-CAL-01), exceções por override, "esta ocorrência ou a série?", RSVP, capacidade/lotado, import .ics com origem, editor de recorrência.
- 🟡 Parser RRULE mínimo escrito à mão — produção usa `rrule.js` mantendo a mecânica.

### B12. Studio (Office & Criação) — código: `studio/*`
- ✅ Home com estados de sync por arquivo (inclusive "mesclado" CRDT), editores em overlay fullscreen (decisão reusada pelo Email), doc/planilha/slides/mídia, presença, SaveIndicator, ConflictIndicator, export e inserir mídia.
- 🟡 Mecânica interna dos editores existe mas **não foi auditada linha a linha** — auditar ao endurecer T-OFF-02..05.
- ❌ Navegador de arquivos como view estruturada (Base) · ❌ perfis de capacidade do motor.

## C. Catálogo transversal — código: `catalog/*`, rota `catalogo`
- ✅ 7/7 estados (Empty/Error/Skeleton/Offline/AccessDenied/Syncing/Pending-Done), modais (Confirm/Destructive parametrizável/Form/Sheet/Wizard), menus, notificações, saga feedback.
- 🟡 **TTLLock** e **SagaProgress+CompensationBadge** validados no mockup mas **ainda não existem** no `@plataforma/design-system` (45 componentes atuais cobrem o resto) — candidatos a componentes novos.

## D. Orquestrador (Nexus como produto)
- ❌ Nada no mockup — decisão de promover a módulo da Camada 2 continua pendente.

## Resumo executivo

| Bloco | Cobertura | Maiores lacunas |
|---|---|---|
| A1 Shell | alta | workspace switcher, DnD/share entre painéis, deep-link |
| A2 Onboarding | média | convite, pareamento QR+SAS, persona |
| A3–A5 | alta | copy de acesso negado; assistente contextual T1 |
| B1 Mensageria | média-alta | estado vazio (BLOCKER), falha de envio, presença |
| B2 Marketplace | alta | fintech real (instrumentos, cobrança, moeda, cupom) |
| B3 ERP | média-alta | financeiro/conciliação vazios; kanban não auditado |
| B4 Contábil | alta | degradações (jurisdição/conector) |
| B5 Mapa | média | tiles reais (maplibre) |
| B6 Logística | média | WMS fino, rastreio, etiqueta, prova de entrega |
| B7 Social | alta | comentários, privacidade retroativa |
| B8 Streaming | alta | reprodução real (hls.js) |
| B9–B11 | alta | pendências pontuais |
| B12 Studio | média-alta | auditoria fina dos editores |
| C Catálogo | alta | TTLLock/Saga → design-system |
| D Nexus | zero | decisão pendente |
