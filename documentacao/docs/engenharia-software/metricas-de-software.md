# Métricas de Software — Vetorizador

**Referência:** 31/10/2026 · Versão declarada: `1.3.9` (AppX `1.3.9.0`)
**Propósito:** Painel unificado de rastreabilidade de requisitos e métricas técnicas para apoio ao gerenciamento de requisitos, auditoria arquitetural e planejamento de backlog.

> **Nota sobre status:** Os campos "Status" desta tabelas são inferidos por contrato reverso (análise de código, configuração e documentação existente), não por cobertura de testes automatizados. Estágios sem testes formais são marcados como _Implementado (estimado)_. Veja [Lacunas de Observabilidade](#10-lacunas-de-observabilidade).

> **Limite deste fechamento:** esta é uma revisão documental da versão declarada, não certificação do produto nem registro de novo instalador/submissão. Evidências de execução real, testes automatizados, benchmark e validação interativa são categorias distintas e descritas separadamente.

---

## Índice

1. [Inventário de Requisitos](#1-inventário-de-requisitos)
2. [Rastreabilidade — Requisitos Funcionais (RF)](#2-rastreabilidade--requisitos-funcionais-rf)
3. [Rastreabilidade — Requisitos Não Funcionais (RNF)](#3-rastreabilidade--requisitos-não-funcionais-rnf)
4. [Rastreabilidade — Requisitos de Projeto (RP)](#4-rastreabilidade--requisitos-de-projeto-rp)
5. [Métricas de Módulos](#5-métricas-de-módulos)
6. [Métricas de Configuração e Feature Flags](#6-métricas-de-configuração-e-feature-flags)
7. [Métricas de APIs e Contratos](#7-métricas-de-apis-e-contratos)
8. [Arquitetura e Evolução](#8-arquitetura-e-evolução)
9. [Benchmarks de Qualidade e Telemetria](#9-benchmarks-de-qualidade-e-telemetria)
10. [Lacunas de Observabilidade](#10-lacunas-de-observabilidade)

---

## 1. Inventário de Requisitos

### 1.1 Resumo por categoria

| Categoria | Sigla | Total | Implementados | Parciais | Pendentes |
|---|---|---|---|---|---|
| Requisitos do Cliente | RC | 10 | 8 | 2 | 0 |
| Requisitos Funcionais | RF | 30 | 30 | 0 | 0 |
| Requisitos Não Funcionais | RNF | 14 | 12 | 2 | 0 |
| Requisitos de Projeto | RP | 14 | 14 | 0 | 0 |
| **Total** | | **68** | **64** | **4** | **0** |

### 1.2 Critério de status

| Status | Critério |
|---|---|
| **Implementado** | Funcionalidade ou restrição observada e ativa no codebase atual |
| **Parcial** | Funcionalidade existe mas com gaps documentados ou desacoplamento incompleto |
| **Pendente** | Não implementado ou protegido por flag desativada por padrão |

---

## 2. Rastreabilidade — Requisitos Funcionais (RF)

Fonte: [requisitos-funcionais.md](../requisitos/requisitos-funcionais.md) · Alocação: [requisitos-alocados.md](../requisitos/requisitos-alocados.md)

| ID | Nome | Status | Módulo(s) Responsável(is) | Observação |
|---|---|---|---|---|
| RF-01 | Busca cartográfica | Implementado | `app.js` → Nominatim | Busca por endereço e coordenada ativa |
| RF-02 | Captura de coordenada | Implementado | `app.js`, `index.html` | Modo de captura de clique ativo |
| RF-03 | Delimitação da área de interesse | Implementado | `app.js`, Leaflet.Draw | Polígono de ROI via Leaflet.Draw |
| RF-04 | Alternância de modo operacional | Implementado | `app.js`, `state-manager.js` | `modoVetorizacao`: `auto` / `manual` |
| RF-05 | Desenho manual de feicao topografica | Implementado | `app.js`, Leaflet.Draw | Poligonos manuais separados do fluxo auto |
| RF-06 | Seleção de preset profissional | Implementado | `preset-manager.js` | Dois presets disponíveis: `cobertura` e `uso_solo`; o modo de desenho manual é independente |
| RF-07 | Ajuste avançado de parâmetros | Implementado | `app.js`, `index.html` | 9 sliders + toggles com guardrails |
| RF-08 | Captura da ROI | Implementado | `app.js`, `vectorization-pipeline.js` | Canvas capture + crop da ROI |
| RF-09 | Pré-processamento da imagem | Implementado | `app.js`, `vectorization-pipeline.js` | Sobel, Otsu, contraste, morfologia |
| RF-10 | Agrupamento opcional (DBSCAN) | Implementado | `app.js`, `vectorization-pipeline.js` | Toggle DBSCAN com `clusterEps` / `clusterMinPts` |
| RF-11 | Vetorização determinística | Implementado | `app.js`, `vetoriza/src/lib.rs`, `vetoriza/pkg/` | WASM: `vetorizar_imagem(base64) → GeoJSON` em Cobertura e como fallback do `uso_solo`; raster `classMap` é o caminho principal deste preset |
| RF-12 | Pós-processamento geométrico | Implementado | `geo-postprocess.js`, `app.js` | NMS/guardrails e topologia final exclusiva de Cobertura; caminho raster de Uso do Solo evita pós-processamento destrutivo |
| RF-13 | Operação assistivo local (com inferência assistiva local ativa) | Implementado | `feature-flag-manager.js`, `app.js`, `desktop/app-server.cjs`, `vetoriza/src/lib.rs` | Flags assistivas ativas por padrão e condicionadas ao runtime local; fallback WASM preservado |
| RF-14 | Exibição de resultados | Implementado | `app.js`, `index.html` | Polígonos no mapa + painel de estatísticas + código de cor por qualidade |
| RF-15 | Edição e rejeição operacional | Implementado | `app.js` | UI atualiza antes do feedback caro; captura/persistência diferidas; exclusão por ID fresco, remoção recursiva de layers e seleção limpa; holes e cancelamento preservados. Teste manual E2E interativo pendente |
| RF-16 | Exportação GeoJSON | Implementado | `app.js` | Exporta FeatureCollection com metadados de execução |
| RF-17 | Exportação Shapefile | Implementado | `app.js`, `shpwrite` | ZIP com `.shp`, `.dbf`, `.prj`; no fluxo de confronto SIGEF exporta polígono + pontos de vértices com colunas `DE`/`PARA` |
| RF-18 | Relatorio de intersecao com camada de referencia | Implementado | `app.js` | PDF report via camada de referencia topografica carregada |
| RF-19 | Carregamento e limpeza de camada de referencia | Implementado | `app-boundary-manager.js` | Normalizacao, cache local, exibicao no mapa, limpeza |
| RF-20 | Persistência local de execução automática | Implementado | `app.js` → IndexedDB `vetorizador_learning_db` | Runs de modo `auto` persistidos apenas localmente |
| RF-21 | Persistência local de feedback operacional | Implementado | `app.js` → IndexedDB | Rejeições e feedback armazenados localmente |
| RF-22 | Servico de persistencia local da camada de referencia | Implementado | `app-boundary-manager.js` | Persistencia/restauracao local da camada de referencia via localStorage (`vetorizador_app_boundary_v2`) |
| RF-23 | Operação sem autenticação remota | Implementado | `app.js`, `app-boundary-manager.js` | Fluxos locais funcionam sem autenticação externa |
| RF-24 | Restauracao da camada de referencia no bootstrap | Implementado | `app-boundary-manager.js` | Camada de referencia restaurada automaticamente do cache local quando disponivel |
| RF-25 | Resiliência offline | Implementado | `app.js`, `app-boundary-manager.js` | Fluxos locais seguem operacionais sem conectividade |
| RF-26 | Operação do módulo PDF | Implementado | `pdfspliter/`, `index.html` (iframe) | 7 submodules (inclui PDF_OCR) + PDFtoArcGIS integrado via iframe |
| RF-27 | Conversão documental geoespacial | Implementado | `api/pdf-to-geojson/`, `api/shp-to-geojson/` | Endpoints locais expostos em `/api` |
| RF-28 | Runtime desktop | Implementado | `desktop/main.cjs`, `desktop/app-server.cjs` | Electron + servidor HTTP local embarcado |
| RF-29 | Saúde operacional local | Implementado | `desktop/app-server.cjs` | Health check endpoints para ambiente local |
| RF-30 | Telemetria e auditoria operacional local | Implementado | `diagnostic-logger.js`, `feature-flag-manager.js` | Exportação de auditoria com buffer + archive + contexto em chunks para download/IPC; ainda consome memória e clipboard faz stringify integral |

**Resumo RF:** 30 Implementados · 0 Parciais · 0 Pendentes

---

## 3. Rastreabilidade — Requisitos Não Funcionais (RNF)

Fonte: [requisitos-nao-funcionais.md](../requisitos/requisitos-nao-funcionais.md)

| ID | Nome | Status | Módulo(s) / Mecanismo | Observação |
|---|---|---|---|---|
| RNF-01 | Consistência geométrica | Implementado | `vetoriza/src/lib.rs`, `app.js`, `geo-postprocess.js` | WASM para Cobertura; classMap raster para Uso do Solo; rings fechados, holes preservados e validação final por preset |
| RNF-02 | Determinismo do núcleo | Implementado | `vetoriza/src/lib.rs`, `app.js` | Extração determinística; WASM no fluxo Cobertura e fallback do Uso do Solo, cujo caminho principal é raster `classMap`; inferência não substitui detecção |
| RNF-03 | Desempenho operacional | Parcial | `diagnostic-logger.js`, pipeline completo | Meta < 60 s/imagem documentada; gate reproduzível aguarda medições rastreáveis |
| RNF-04 | Qualidade mínima do resultado | Parcial | `feature-flag-manager.js` (`BENCHMARK_APROVACAO_PRESET`) | Metas e limites por preset estão configurados, mas ainda não foram validados contra baseline real; gate bloqueado sem evidência |
| RNF-05 | Continuidade offline parcial | Implementado | IndexedDB, localStorage, `app.js` | Fluxos locais independentes de conectividade; camada de referencia topografica local por instalacao |
| RNF-06 | Usabilidade por perfis distintos | Implementado | `index.html`, `preset-manager.js` | Modo simples (presets) e avançado (9 sliders) na mesma UX |
| RNF-07 | Observabilidade mínima | Implementado | `diagnostic-logger.js` | Cobertura ampliada em fluxos SIGEF (importação ponto/polígono, desambiguação de rótulo, memorial e exportação SHP confrontado com `flowStart/flowSuccess/flowError`) + fallback de interceptação para libs externas |
| RNF-08 | Portabilidade de ambiente | Implementado | `desktop/main.cjs`, Electron Builder | Opera em runtime Electron Windows (desktop) |
| RNF-09 | Robustez a falhas de dependência | Implementado | `app.js` (`inicializarWasm()`) | Fallback e mensagens de erro para WASM e libs de exportação |
| RNF-10 | Manutenibilidade arquitetural | Implementado | Etapa 1 concluída (5 módulos extraídos), contratos em `docs/contratos/` | Desacoplamento fino (`StateManager` fase 2, `VectorizationPipeline` fase 2) ainda pendente |
| RNF-11 | Segurança operacional de dados | Implementado | `app-boundary-manager.js`, `storage-keys.md` | Camada de referencia topografica e dados operacionais permanecem locais no desktop |
| RNF-12 | Compatibilidade de integração | Implementado | `app.js` (export), `api/shp-to-geojson/` | GeoJSON e Shapefile compatíveis com ecossistemas GIS |
| RNF-13 | Escalabilidade funcional moderada | Implementado | `preset-manager.js` (`PRESET_DEFINITIONS`), `api/` | Novos presets = nova entrada em `PRESET_DEFINITIONS`; endpoints estáveis |
| RNF-14 | Auditabilidade | Implementado | `diagnostic-logger.js`, `feature-flag-manager.js` | Logs de decisão, auditoria de flags e telemetria operacional local |

**Resumo RNF:** 12 Implementados · 2 Parciais (RNF-03, RNF-04) · 0 Pendentes

---

## 4. Rastreabilidade — Requisitos de Projeto (RP)

Fonte: [requisitos-de-projeto.md](../requisitos/requisitos-de-projeto.md)

| ID | Nome | Status | Onde verificar | Observação |
|---|---|---|---|---|
| RP-01 | Arquitetura desktop unificada | Implementado | `desktop/`, `vite.config.js`, `package.json` | Electron Builder + frontend compilado embarcado |
| RP-02 | Núcleo de vetorização em Rust/WASM | Implementado | `vetoriza/src/lib.rs`, `vetoriza/pkg/` | `wasm-pack --target no-modules --release` |
| RP-03 | Shell cartográfico em Leaflet | Implementado | `index.html`, `app.js` | Leaflet + Leaflet.Draw como base da interação |
| RP-04 | Persistência local-first | Implementado | IndexedDB `vetorizador_learning_db`, localStorage de camada de referencia | Operacao local + camada de referencia topografica local por instalacao desktop |
| RP-05 | Modo assistivo local com guardrails de compatibilidade | Implementado | `feature-flag-manager.js`, `desktop/app-server.cjs`, `geo-postprocess.js` | Caminhos assistivos locais ativos com fallback WASM quando runtime assistivo estiver desativado |
| RP-06 | Pipeline fixo do PDFtoArcGIS | Implementado | `api/pdf-to-geojson/`, `pdfspliter/PDFtoArcgis/` | Sequência OCR front → normalização → inferência determinística → GeoJSON |
| RP-07 | Backend sem OCR produtivo para PDFtoArcGIS | Implementado | `api/pdf-to-geojson/index.js` | OCR no frontend; backend apenas recebe resultado processado |
| RP-08 | Runtime desktop embarcado | Implementado | `desktop/app-server.cjs`, `desktop/main.cjs` | Frontend compilado + endpoints embutidos |
| RP-09 | Endpoints locais padronizados | Implementado | `api/`, `desktop/app-server.cjs` | Rotas locais de conversao, SIGEF, assistencia e health, mais proxies ativos `/api/proxy/*` |
| RP-10 | Ordem de carregamento crítica | Implementado | `index.html` | CDN libs → `vetoriza/pkg/vetoriza.js` → `app.js` |
| RP-11 | Compatibilidade de build | Implementado | `vite.config.js` (writeBundle) | Copia `vetoriza/pkg/` e `pdfspliter/` para `dist/` |
| RP-12 | Plataforma desktop alvo | Implementado | `package.json` (Electron Builder) | Empacotamento Windows com AppX/MSIX (Store) e NSIS (fluxo tecnico local) |
| RP-13 | Autenticação local e autonomia operacional | Implementado | `app.js`, `app-boundary-manager.js` | Fluxo desktop opera sem autenticação remota obrigatória |
| RP-14 | Observabilidade de engenharia | Implementado | `diagnostic-logger.js` | Logs técnicos e exportação de diagnóstico offline |

**Resumo RP:** 14 Implementados · 0 Parciais · 0 Pendentes

---

## 5. Métricas de Módulos

Fonte: [catalogo-de-modulos.md](catalogo-de-modulos.md)

### 5.1 Contagem por camada

| Camada | Módulos | Arquivos principais |
|---|---|---|
| Frontend core | 3 | `app.js`, `index.html`, `style.css` |
| Frontend suporte | 5 | `app-boundary-manager.js`, `feature-flag-manager.js`, `preset-manager.js`, `state-manager.js`, `vectorization-pipeline.js` |
| Frontend utilitários | 5 | `geo-postprocess.js`, `scene-classifier.js`, `diagnostic-logger.js`, `selection-policy.js`, `flow-diagnostics.js` |
| Desktop runtime | 3 | `desktop/main.cjs`, `desktop/app-server.cjs`, `desktop/preload.cjs` |
| APIs auxiliares | 3 | `api/pdf-to-geojson/`, `api/shp-to-geojson/`, `api/sigef-download/` |
| PDFSpliter | 7 submodules | `Dividir/`, `DividirApenas/`, `JPGtoPDF/`, `PDFtoJPG/`, `UnirPDF/`, `PDF_OCR/`, `PDFtoArcgis/` |
| Núcleo Rust/WASM | 2 | `vetoriza/src/lib.rs`, `vetoriza/pkg/` |
| Build e scripts | 2+ | `vite.config.js`, `package.json`, `scripts/` |
| **Total catalogado** | **33** | |

### 5.2 Módulos críticos (alto impacto transversal)

| Módulo | Criticidade | Motivo |
|---|---|---|
| `app.js` | Alta | Orquestrador principal; acoplamento transversal a todos os subsistemas |
| `vetoriza/src/lib.rs` | Alta | Única fonte de extração geométrica (invariante de soberania WASM) |
| `vectorization-pipeline.js` | Alta | Fronteira explícita do fluxo de vetorização |
| `feature-flag-manager.js` | Média-Alta | Controla guardrails de modo operacional e telemetria de flags |
| `app-boundary-manager.js` | Media | Gestao da camada de referencia topografica local por instalacao desktop |

### 5.3 Dependências por camada

| Camada | Gerenciador | Dependências diretas declaradas | Arquivo |
|---|---|---|---|
| Frontend / Desktop | npm | 15 runtime + 12 de desenvolvimento | `package.json` (raiz) |
| API auxiliar | npm | 1 runtime | `api/package.json` |
| Núcleo Rust/WASM | Cargo | 8 crates | `vetoriza/Cargo.toml` |

As dependencias raiz/API foram atualizadas no ciclo. Auditorias pontuais anteriores registraram zero vulnerabilidades nos escopos verificados; isso nao e garantia continua. OCR local integra o fluxo frontend PDFtoArcGIS; o backend nao executa OCR produtivo.

**Rust crates principais:** `wasm-bindgen`, `imageproc`, `image`, `geojson`, `base64`, `serde`, `serde_json`.

---

## 6. Métricas de Configuração e Feature Flags

Fonte: [persistencia-configuracao-e-dados.md](persistencia-configuracao-e-dados.md) · `app.js` · `feature-flag-manager.js`

### 6.1 Parâmetros do objeto CONFIG

`CONFIG` em `app.js` é a fonte única dos parâmetros do pipeline. Qualquer novo parâmetro exige atualização em quatro pontos: controles de UI, `sincronizarControle`, `aplicarPreset` e `resetarParametros`.

| Grupo | Parâmetros |
|---|---|
| Detecção/preprocessamento | `edgeThreshold`, `morphologySize`, `minArea`, `simplification`, `contrastBoost`, `minQualityScore` |
| Clustering DBSCAN | `clusteringEnabled`, `clusterEps`, `clusterMinPts`, `minClusterSize` |
| Geometria e UX | `mergeDistance`, `editHandleSize`, `morphOpenEnabled`, `connectedComponentEnabled`, `orthogonalSnapAngle`, `rectangularizationRelaxed` |
| Preset/calibração | `presetProfile`, `calibrationProfileId`, `calibrationMode`, `calibrationLocked` |
| Pós-processamento | `geoPostprocessEnabled` |

O objeto `DEFAULT_APP_CONFIG` em `app-context.js` e `PRESET_DEFINITIONS` em `preset-manager.js` sao as fontes atuais; nao incluir campos que nao existam nesses contratos.

### 6.2 Presets profissionais

**Presets visíveis na UI simplificada:**

| Preset | Cenário de uso |
|---|---|
| `cobertura` | Cobertura de telhado / estruturas densas |
| `uso_solo` | Parcelas e manchas de uso do solo |

Valores persistidos por versões anteriores (`agua`, `floresta`, `viario` e `manual`) são migrados para um dos dois presets ativos. O modo de desenho manual continua disponível, mas não é um preset profissional nem um grupo de benchmark.

**Total: 2 presets profissionais**

### 6.3 Feature flags gerenciadas

| Flag | Tipo | Efeito |
|---|---|---|
| `geoPostprocess` | Booleano | Ativa pós-processamento geométrico local após saída WASM |
| `autoClassificacaoCena` | Booleano | Ativa classificação automática de cena para ajuste contextual |
| `autoClassificacaoAplicarPreset` | Booleano | Permite aplicar preset sugerido automaticamente |
| `fusaoMultiPerfil` | Booleano | Ativa fusão multi-perfil no pós-processamento local |
| `backendGeoAIOrchestrator` | Booleano | Mantido para compatibilidade, habilitado por padrão e condicionado ao runtime |
| `backendSegAssistivo` | Booleano | Mantido para compatibilidade, habilitado por padrão e condicionado ao runtime |
| `backendInferenciaAssistiva` | Booleano | Mantido para compatibilidade, habilitado por padrão e condicionado ao runtime |
| `backendRefinoAssistivo` | Booleano | Mantido para compatibilidade, habilitado por padrão e condicionado ao runtime |

**Total: 8 feature flags (4 de fluxo local + 4 de compatibilidade runtime-gated)**

### 6.4 Guardrails de Operacao assistivo local

Aplicados por contrato em `feature-flag-manager.js` e verificados automaticamente por `scripts/verify-assistive-runtime-guardrail.mjs`:

- defaults assistivos (`backendGeoAIOrchestrator`, `backendSegAssistivo`, `backendInferenciaAssistiva`, `backendRefinoAssistivo`) em `true`;
- re-leitura de estado e salvamento de flags respeitam gate de runtime (`assistive-local` ou `ALLOW_ASSISTIVE=true`);
- pipeline ativo com chamada local para `/api/desktop/assist-inference`;
- telemetria de fallback usa motivo `assistive_runtime_disabled` quando o runtime assistivo é desabilitado.

---

## 7. Métricas de APIs e Contratos

Fonte: [api-schemas.md](../contratos/api-schemas.md) · [wasm-contract.md](../contratos/wasm-contract.md)

### 7.1 Endpoints da API auxiliar

| Endpoint | Método | Módulo | Propósito |
|---|---|---|---|
| `/api/pdf-to-geojson` | POST | `api/pdf-to-geojson/` | Conversão PDF → GeoJSON |
| `/api/shp-to-geojson` | POST | `api/shp-to-geojson/` | Conversão Shapefile ZIP → GeoJSON |
| `/api/sigef-imoveis` | POST | `api/sigef-download/` | Consulta e download de imóveis SIGEF via WFS INCRA |
| `/api/desktop/assist-inference` | POST | `desktop/app-server.cjs` | Assistência local runtime-gated com fallback determinístico |

Endpoints proxy do servidor desktop (sem CORS/CSP):

| Endpoint | Destino real | Motivo |
|---|---|---|
| `/api/proxy/nominatim-reverse` | nominatim.openstreetmap.org | CORS/CSP no renderer |
| `/api/proxy/nominatim-search` | nominatim.openstreetmap.org | CORS/CSP no renderer |
| `/api/proxy/incra-wfs` | WFS SIGEF INCRA por UF | CORS/CSP no renderer |
| `/api/proxy/sicar-wfs` | WFS SICAR/CAR por UF | CORS/CSP no renderer |
| `/api/proxy/elevation` | api.opentopodata.org (SRTM 30m) | CORS/CSP no renderer |

O conjunto acima registra os quatro endpoints operacionais, mais o health local `/api/desktop/health` e as cinco rotas proxy listadas.

### 7.2 Contrato WASM

| Item | Valor |
|---|---|
| Função exportada | `wasm_bindgen.vetorizar_imagem(base64_png)` |
| Entrada | PNG em Base64 (sem prefixo `data:image/png;base64,`), pré-processado, escala de cinza |
| Saída | `FeatureCollection` GeoJSON com `Polygon` de anel externo fechado único |
| Coordenadas | Valores `f64` absolutos `x/y` em pixel-space (nao normalizados para `[0,1]`); `app.js` converte para coordenadas geograficas. Suporte JS a coordenadas normalizadas e apenas compatibilidade legada |
| Properties | `None` no retorno Rust atual; propriedades operacionais sao associadas no pipeline frontend |
| Módulo responsável | `vetoriza/src/lib.rs` → `vetoriza/pkg/` |
| Invariante crítico | WASM fornece a deteccao inicial de Cobertura e o fallback do Uso do Solo; nao e a fonte primaria de `classMap` |

### 7.3 Contrato de camada de referencia local (desktop)

| Item | Valor |
|---|---|
| Armazenamento principal | localStorage `vetorizador_app_boundary_v2` |
| Autenticação | Não requerida no fluxo desktop local-only |
| Escopo exclusivo | Somente camada de referencia topografica |
| Proibido | Misturar camada de referencia com runs automaticos, feedback operacional ou dados de ML |

### 7.4 Contratos de exportação

| Formato | Mecanismo | Observação |
|---|---|---|
| GeoJSON | API nativa JS | `FeatureCollection` com metadados de execução |
| Shapefile ZIP | `shpwrite` | `shpwrite.zip()` pode retornar Base64; decode com `atob()` antes de criar Blob |
| PDF (relatorio de intersecao) | `pdf-lib` | Baseado na camada de referencia carregada |

---

## 8. Arquitetura e Evolução

Fonte: [estrategia-de-evolucao-e-escala.md](estrategia-de-evolucao-e-escala.md) · [visao-geral-da-arquitetura.md](visao-geral-da-arquitetura.md)

### 8.1 Estágios de evolução arquitetural

| Estágio | Descrição | Status | Detalhes |
|---|---|---|---|
| Etapa 1 | Modularização de orquestração | **Concluído** | 5 módulos extraídos de `app.js` com padrão factory + dependency injection |
| Etapa 2 | Contratos técnicos explícitos | **Concluído** | 4 documentos em `docs/contratos/`: WASM, storage-keys, api-schemas, app-boundary-firestore (contrato local atual) |
| Etapa 3 | Observabilidade e testes por fluxo | **Em andamento** | Checks de topologia e contratos passam; benchmark real continua bloqueado por ausência de medições revisadas; E2E manual interativo não realizado. Permanecem desacoplamento interno (L-07) e cobertura de linha (L-08) |
| Etapa 4 | Escala de produto | **Pendente** | Separação de pacotes por domínio, ampliação de suite documental |

**Pendências residuais da Etapa 1:**
- `StateManager` fase 2 — migrar callsites remanescentes de escrita direta em `app.js`
- `VectorizationPipeline` fase 2 — extrair corpo de `processarAreaDesenhadaCore` por subetapas

### 8.2 Mapa de subsistemas e requisitos alocados

| Subsistema | Componente(s) principal(is) | Requisitos alocados |
|---|---|---|
| Shell e orquestração | `app.js`, `index.html` | RF-01 a RF-07, RF-14, RF-15, RF-16, RF-17, RF-18, RF-19, RF-25, RF-30 |
| Núcleo de vetorização | `vectorization-pipeline.js`, `vetoriza/src/lib.rs` | RF-08, RF-09, RF-10, RF-11, RF-12, RF-13 |
| Pós-processamento e classificação | `geo-postprocess.js`, `scene-classifier.js` | RF-06, RF-12, RF-13, RF-30 |
| Persistência local | `app.js` → IndexedDB | RF-20, RF-21, parte de RF-19 |
| Persistencia de camada de referencia local | `app-boundary-manager.js` | RF-19, RF-22, RF-24 |
| Desktop | `desktop/main.cjs`, `desktop/app-server.cjs`, `desktop/preload.cjs` | RF-28, RF-29, suporte a RF-26 e RF-27 |
| Serviços auxiliares | `api/pdf-to-geojson/`, `api/shp-to-geojson/` | RF-26, RF-27 |

### 8.3 Invariantes arquiteturais

| # | Invariante | Estado | Onde verificar |
|---|---|---|---|
| I-1 | Extração determinística respeita o caminho do preset: WASM em Cobertura e raster `classMap` em Uso do Solo | Ativo | `app.js`, `vetoriza/src/lib.rs`, [wasm-contract.md](../contratos/wasm-contract.md) |
| I-2 | Camada de referencia topografica e local por instalacao desktop | Ativo | `app-boundary-manager.js`, `storage-keys.md` |
| I-3 | `CONFIG` é a única fonte de parâmetros do pipeline | Ativo | `app.js`, `preset-manager.js` |
| I-4 | Ordem de carregamento em `index.html` é crítica | Ativo | `index.html`, `vite.config.js` |
| I-5 | Não introduzir novos globais `window.*` implícitos | Monitorado | `app.js` (API pública existente) |

---

## 9. Benchmarks de Qualidade e Telemetria

### 9.1 Metas de qualidade do resultado (quando há ground truth)

As metas gerais abaixo são objetivos documentados, não resultados observados. Os limites ativos do gate por preset estão listados na seção 9.2 e não substituem a validação da qualidade do dataset e do método.

| Métrica | Meta mínima | Meta recomendada | Estado |
|---|---|---|---|
| F1 Score | ≥ 0,70 | ≥ 0,80 | Objetivo; sem medição de baseline |
| IoU | ≥ 0,60 | ≥ 0,70 | Objetivo; sem medição de baseline |
| Precisão | ≥ 0,70 | ≥ 0,75 | Objetivo; sem medição de baseline |
| Recall | ≥ 0,65 | ≥ 0,70 | Objetivo; sem medição de baseline |
| Tempo de processamento | < 60 s/imagem | < 30 s/imagem | Objetivo; sem medição de baseline |

### 9.2 Gate de benchmark e protocolo de medição

`qa:benchmark:gates` não cria valores de desempenho. Ele lê `qa-results/benchmark/measurements.json` (ou o caminho informado por `--sample=`), valida proveniência e pelo menos cinco execuções de amostras distintas em cada preset ativo (`cobertura` e `uso_solo`) e calcula as médias a partir dos registros. Sem arquivo, schema válido, preset ou amostra suficiente, o resultado é **BLOCKED** e o comando retorna código diferente de zero. Métricas válidas abaixo do limite produzem **FAIL**; só dados válidos que atendam a todos os limites produzem **PASS**.

Cada artefato requer:

- `schemaVersion: 1` e `provenance` com instante ISO 8601, commit Git, versão do protocolo, ID/versão/SHA-256 do dataset, número de amostras, método e ambiente (SO, CPU, versão do app e modo de execução);
- fonte do dataset e licença/termos de uso identificáveis;
- `runs` para exatamente os dois presets ativos, com pelo menos cinco registros por preset e `sampleId` distintos;
- em cada registro, SHA-256 da entrada, referência/ground truth e relatório exportado, F1, IoU, `qualityProxy`, `duracaoTotalMs` e `duracaoAssistMs`;
- hash e identificação que permitam rastrear a origem. Os arquivos-fonte devem ser sanitizados antes de serem versionados; hash não anonimiza nem substitui controle de acesso.

As médias aritméticas são calculadas a partir dos registros. F1, IoU e `qualityProxy` devem estar entre 0 e 1. F1/IoU vêm do avaliador atual, que compara polígonos automáticos às referências manuais da ROI: associação gulosa um-para-um, correspondência com IoU ≥ 0,5 e precisão/recall calculadas por contagem de polígonos; não são métricas pixel a pixel. O `referenceSha256` deve identificar exatamente o conjunto de polígonos de referência usado naquela execução.

A métrica de latência reproduz a telemetria atual: `duracaoAssistMs / duracaoTotalMs * 100`; apesar do nome legado `latenciaOverheadMedioPct`, esse valor é a participação percentual da etapa assistiva no tempo total, não o aumento percentual contra um baseline independente. Não comparar ou divulgar esse campo como overhead incremental.

O limite `deltaQualMin` configurado é aplicado à média absoluta de `qualityProxy` do relatório por preset (`mediaQualityProxy`), não a uma diferença entre execução assistida e baseline. A fórmula e o limite devem ser reavaliados antes de alterar os thresholds. Ground truth, método de cálculo de F1/IoU, ambiente e configuração do pipeline devem ser mantidos consistentes entre medições. O validador verifica estrutura, faixas, proveniência declarada e thresholds; ele não recalcula interseções a partir dos arquivos geoespaciais nem prova sozinho que hashes e valores são autênticos. A primeira baseline precisa de revisão contra os arquivos sanitizados de entrada/referência e os relatórios exportados da execução.

#### Captura automática e desenho inicial de amostras

Ao concluir uma vetorização em `desktop:dev`, o app grava uma captura local para os dois presets ativos em `qa-results/benchmark/captures/<preset>/<runId>/`. A captura inclui `input.png` (pixels da ROI usados pelo pipeline), `roi.geojson`, `reference.geojson` (polígonos manuais dentro da ROI, ou coleção vazia se não houver), `output.geojson`, `report.json`, `map.png` (recorte do mapa com coordenadas centrais da ROI visíveis no canto inferior esquerdo) e `manifest.json` com hashes SHA-256. `capture-index.json` lista os runs gravados. O MSIX de teste local pode habilitar a captura; o MSIX de submissão à Store a desabilita no build do renderer, não registra o canal IPC e não expõe a API no preload.

Antes de iniciar a vetorização, desenhe/revise no modo manual as referências da amostra e classifique cada polígono; depois volte ao modo automático e execute a mesma ROI sem limpar as feições manuais. Desenhar manualmente não gera uma captura independente: a execução automática seguinte registra essas referências em `reference.geojson`, desde que estejam classificadas e dentro da ROI. Sem referência elegível, o app ainda salva a captura e a tela, mas avisa que ela não mede F1/IoU. Capturas anteriores sem referência não são atualizadas retroativamente. A captura automática não confirma fonte/licença dos dados nem gera `measurements.json` aprovado. Depois de conferir ground truth, fonte, licença e hashes, os runs elegíveis podem ser consolidados no artefato do gate. `qa-results/` é ignorado pelo Git: os arquivos permanecem locais até serem sanitizados e compartilhados conscientemente.

O primeiro conjunto de aceitação terá **10 pares distintos de entrada/ROI e referência manual**: cinco por preset ativo. Cinco por preset é somente o mínimo técnico imposto pelo gate, não uma amostra estatística suficiente para alegações de generalização, capability ou otimização quantitativa. Selecionar as áreas antes de executar o pipeline, com variação de escala, forma e fragmentação pertinente ao preset, sem escolher casos com base no resultado produzido.

| Preset | Cenários que devem ser representados nas cinco amostras |
|---|---|
| `cobertura` | Telhados/limites de cobertura com variedade de forma, escala e fragmentação |
| `uso_solo` | Mosaicos de classes/áreas de uso do solo com limites variados |

Para cada par, conservar a entrada original sanitizada, ROI/bounds, GeoJSON de referência manual, CRS, resolução/GSD quando conhecida, data da fonte, licença e relatório da execução. Calcular e registrar os SHA-256 desses artefatos. Ground truth deve ser revisado antes da execução e não pode ser alterado para melhorar o resultado. Separar casos usados para calibração dos casos de aceitação; não reutilizar um caso de calibração como evidência independente.

Cada arquivo de medições cobre um único modo de execução e uma configuração fixa do pipeline. Não misturar `desktop:dev`, MSIX/Store ou ambientes/hardware diferentes na mesma média; executar e identificar artefatos separados usando `--sample=` para comparações entre ambientes. Usar cinco execuções em cinco pares distintos por preset. Uma execução dessa dimensão dá uma baseline inicial operacional, não intervalos de confiança nem prova de desempenho geral; repetição/maior amostra deverá ser definida antes de qualquer alegação quantitativa.

| Preset | F1 mínimo | IoU mínimo | Quality proxy mínimo | Participação assistiva máxima | Execuções mínimas |
|---|---:|---:|---:|---:|---:|
| `cobertura` | 0,55 | 0,50 | 0,00 | 30% | 5 |
| `uso_solo` | 0,48 | 0,40 | 0,00 | 35% | 5 |

**Estado da baseline:** ainda não há artefato de medições reais. O autoteste do validador usa fixtures sintéticas em memória exclusivamente para exercitar aprovações, reprovações e validação de amostra insuficiente; isso não é benchmark, baseline, ground truth nem evidência de desempenho. A CI informa o gate como bloqueado até que um artefato de medição rastreável seja produzido e revisado.

**Limitação do F1 com referência incompleta:** o F1 casa polígonos 1:1 (IoU ≥ 0,5) e conta como falso positivo toda detecção fora da referência; portanto, só é interpretável com referência exaustiva e revisada por ROI. As métricas auxiliares de cobertura/IoU de união, quando disponíveis, não alteram o gate nem substituem ground truth exaustivo. Nenhuma execução descrita abaixo constitui benchmark real.

### 9.2.1 Evidência observada no ciclo 31/10/2026

| Preset/execução | Evidência medida | Interpretação e limite |
|---|---|---|
| `uso_solo` · `run_1793465688203_ai58f7` | 180 polígonos; cobertura `0.9999999991385117`; overlap `1.741706e-10 m²`; zero inválidos/kinks | Aprovação visual do usuário. Strict QA falhou em 3/17 verificações de confiança, fragmentação e taxa de qualidade alta; não é aprovação integral nem benchmark |
| `cobertura` · `run_1793467145186_c2714a` | 132 features de entrada → 134 de saída por split; `109.15199579 m²` overlap removido; 1 reparo; latência de correção 176.8 ms; total 14,280.1 ms; WASM 87.8 ms | Replay/execução real; parts adicionais não são novas detecções |
| Export final de `cobertura` | 134 features; área somada `7,525.24354 m²`; 104 alta/28 média/2 baixa; overlap `4.8678757897e-9 m²`; fora da ROI `1.67875284e-11 m²`; zero inválidos/kinks/rings abertas | Evidência topológica da execução, sem avaliação contra ground truth |

O relatório QA de Uso do Solo usa métricas sobre o GeoJSON da execução e checks de limiar; a reprovação estrita em confiança/fragmentação/qualidade alta não invalida a aprovação visual nem deve ser “corrigida” reduzindo limites sem referência revisada. A execução anterior `132→135` com `148.46 m²` de overlap removido não é a evidência mais recente e não deve ser apresentada como baseline atual.

### 9.3 Categorias de telemetria ativa

| Categoria | Mecanismo | Destino |
|---|---|---|
| Configuração do pipeline (CONFIG snapshot) | `diagnostic-logger.js` | Exportação de diagnóstico (JSON) |
| Ambiente e runtime | `diagnostic-logger.js` | Exportação de diagnóstico |
| Chamadas WASM (duração, erro, saída) | `diagnostic-logger.js` | Exportação de diagnóstico |
| Chamadas de backend (endpoint, latência, erro) | `diagnostic-logger.js` | Exportação de diagnóstico |
| Estatísticas de ROI (área, polígonos, scores) | `diagnostic-logger.js` | Exportação de diagnóstico |
| Eventos de UI relevantes | `diagnostic-logger.js` | Exportação de diagnóstico |
| Decisões assistivas (estratégia, peso, baseline vs assist) | `localStorage` | Sessão / auditoria local |
| Auditoria de feature flags (mudanças, overrides) | `feature-flag-manager.js` → `localStorage` | Auditoria local |
| Benchmark por preset (IoU/F1 quando há referência) | `feature-flag-manager.js` | localStorage + flag `BENCHMARK_MODE` |
| Archive de sessão de diagnóstico (redução de perda por buffer circular) | IndexedDB `vetorizador_diagnostic_archive_db` | Exportação de auditoria completa v2 |

---

## 10. Lacunas de Observabilidade

As lacunas a seguir representam áreas sem cobertura de teste automatizado ou validação formal documentada. São candidatas prioritárias para a **Etapa 3** da estratégia de evolução.

| # | Lacuna | Requisito(s) afetado(s) | Impacto | Status |
|---|---|---|---|---|
| L-01 | Ausência de teste automatizado do fluxo completo de vetorização (ROI → processamento do preset → GeoJSON no mapa) | RF-08 a RF-14, RNF-02, RNF-03 | Alto — regressões de pipeline não são detectadas objetivamente | **Mitigado parcialmente** — `qa:vectorization:e2e` e topologias foram executados; interação manual E2E e benchmark com ground truth permanecem pendentes |
| L-02 | Sem baseline de benchmark F1/IoU por preset em CI | RNF-04 | Alto — qualidade do resultado depende de medições ainda não rastreadas | **Em andamento, bloqueado por dados** — o verificador não sintetiza mais métricas e a CI marca a ausência de amostras reais como `BLOCKED`; pendentes dataset sanitizado, ground truth, medições e execução do workflow |
| L-03 | Ausência de smoke test do empacotamento desktop após `npm run dist:win` e `npm run dist:win:store` | RF-28, RF-29, RP-08 | Alto — regressões de empacotamento passam despercebidas | **Mitigado parcial** — script `qa:desktop:health` cobre servidor embarcado; pendente smoke de artefatos NSIS e AppX |
| L-04 | Fluxo de camada de referencia local (upload -> persistencia local -> mapa) sem teste E2E dedicado | RF-19, RF-22 | Medio - regressões locais podem passar sem massa de teste fixa | **Mitigado parcial** — script `qa:app-boundary:contract` existente; pendente cenário E2E desktop local-only |
| L-05 | Fluxo PDFtoArcGIS sem teste end-to-end automatizado | RF-26, RF-27, RP-06 | Médio — pipeline OCR → GeoJSON validado manualmente | **Em andamento** — scripts `qa:pdftoarcgis:*` integrados na bateria core com `SKIP` sem massa de teste |
| L-06 | Falta de benchmark aprovado por preset cartográfico (cobertura/uso do solo) com massas reais e ground truth versionados | RF-06, RNF-04 | Médio — a evidência topológica isolada não mede acurácia de detecção ou classificação | **Aberto** — execuções reais atuais não têm ground truth/benchmark; manter thresholds e não inferir PASS integral |
| L-07 | `StateManager` e `VectorizationPipeline` (fase 2) de desacoplamento pendentes | RP-05, RNF-10 | Baixo-Médio — funcional, mas migração interna de callsites sem cobertura de teste | **Em andamento** — `state-manager` expandido com métodos de intenção e início do uso no pipeline |
| L-08 | Sem relatório de cobertura de código (front JS + Rust) | — | Baixo — dificuldade em priorizar refatoração por risco | **Mitigado parcial** — `qa:coverage:flow` acompanha cobertura por fluxo; cobertura de linha JS/Rust permanece pendente |

---

*Documento gerado por extração e análise do codebase. Atualizar sempre que um estágio de evolução mudar de estado, um requisito for marcado como concluído ou uma lacuna for endereçada.*
