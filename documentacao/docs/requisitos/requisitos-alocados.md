# Requisitos Alocados

> Fechamento documental: 31/10/2026 — produto 1.3.9; versão declarada do pacote AppX: 1.3.9.0.

## 1. Objetivo

Este documento distribui os principais requisitos do sistema entre subsistemas e componentes da solução, facilitando planejamento de refatoração, responsabilização técnica e decomposição de backlog.

## 2. Alocação por subsistema

### 2.1 Shell de interface e orquestração

**Componente principal:** `app.js` e `index.html`

Responsável por navegação, desenho e revisão humana, atualização visual imediata antes de captura/persistência de feedback, seleção e remoção segura de feições, exportação e telemetria operacional.

Responsável pelos requisitos:

- RF-01, RF-02, RF-03, RF-04, RF-05, RF-06, RF-07, RF-14, RF-15, RF-16, RF-17, RF-18, RF-19, RF-25, RF-30.

### 2.2 Núcleo de vetorização

**Componentes principais:** `app.js` e `vetoriza/src/lib.rs`

Responsável por captura da ROI, pré-processamento, invocação WASM e orquestração do ramo de segmentação raster específico de `uso_solo`.

Responsável pelos requisitos:

- RF-08, RF-09, RF-10, RF-11, RF-12, RF-13.

### 2.3 Pós-processamento e classificação de cena

**Componentes principais:** `geo-postprocess.js` e `scene-classifier.js`

Responsável pela classificação de cena e ajustes locais documentados. No fluxo de `uso_solo`, a segmentação raster e a limpeza por reclassificação são específicas do pipeline; não há filtros de edificações, inferência de geometria, fusão multiperfil ou pós-processamento destrutivo.

Responsável pelos requisitos:

- RF-06, RF-12, RF-13, RF-30.

### 2.4 Persistência local

**Componentes principais:** `app.js` com IndexedDB e `app-boundary-manager.js`

Responsável por persistência IndexedDB/localStorage e continuidade local da APP, sem Firebase no fluxo desktop.

Responsável pelos requisitos:

- RF-20, RF-21, RF-22, RF-23, RF-24 e parte de RF-19.

### 2.5 Plataforma desktop

**Componentes principais:** `desktop/main.cjs`, `desktop/app-server.cjs`, `desktop/preload.cjs`

Responsável por runtime local, servidor HTTP embarcado, bridge IPC exposta ao renderer e gravação desktop de partes do diagnóstico.

Responsável pelos requisitos:

- RF-28, RF-29 e suporte operacional para RF-26 e RF-27 em ambiente local.

### 2.6 Serviços locais e conversões

**Componentes principais:** `api/*`

Responsável por handlers HTTP ativos para conversões, inferência assistiva e consulta SIGEF.

Responsável pelos requisitos:

- RF-27, RF-29 e suporte auxiliar a conversões e refino determinístico local.

### 2.7 Módulos documentais

**Componentes principais:** `pdfspliter/*`

Responsável por:

- RF-26 e parte de RF-27.

## 3. Relação entre requisitos não funcionais e subsistemas

- RNF-01, RNF-02, RNF-04: núcleo de vetorização e pós-processamento.
- RNF-03, RNF-07, RNF-14: orquestração, telemetria e QA.
- RNF-05, RNF-08, RNF-09: persistência local, runtime desktop e fallback de integrações.
- RNF-10, RNF-13: arquitetura modular e fronteiras de responsabilidade.
- RNF-11, RNF-12: exportações e integrações GIS.

## 4. Uso deste documento

Durante a evolução da engenharia, qualquer requisito novo ou mudança relevante deve ser alocado explicitamente a um subsistema. Isso reduz a tendência atual de concentrar mudanças diretamente em `app.js` sem explicitar fronteiras de responsabilidade.

## 5. Rastreabilidade de validação no fechamento

- `uso_solo`: run `run_1793465688203_ai58f7`, 180 polígonos, cobertura da ROI `0.9999999991385117`, sobreposição `1.741706e-10 m²`, sem polígonos inválidos ou kinks.
- `cobertura`: run `run_1793467145186_c2714a`, saída corrigida de 132 para 134 polígonos por divisão, remoção de `109.15199579 m²` de sobreposição e 176.8 ms na correção. A exportação final observada contém 134 polígonos válidos/fechados, zero kinks, sobreposição `4.8678757897e-9 m²`, área fora da ROI `1.67875284e-11 m²` e qualidades 104 alta, 28 média, 2 baixa.
- `npm run qa:cobertura:topology` valida fixtures com o Turf distribuído em `vendor`; `npm run qa:uso-solo:topology`, `npm run qa:geo-postprocess:nms`, lint e build foram registrados como aprovados na validação técnica informada.
- O QA estrito de `uso_solo` continua com 3/17 verificações heurísticas abaixo dos alvos (confiança, fragmentação e proporção de qualidade alta). Não existe benchmark real aprovado; esses resultados geométricos não substituem referência de terreno.
- A validação interativa E2E de desenho, classificação, edição e exclusão manual está pendente. Nenhum ID RF/RNF é declarado cumprido apenas por ter sido alocado ou por um teste de fixture passar.