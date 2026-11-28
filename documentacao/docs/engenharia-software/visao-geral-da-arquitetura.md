# Visao Geral da Arquitetura

## Panorama

O Vetorizador e um sistema desktop composto por renderer local em Electron, servicos locais em Node/Python e um nucleo deterministico de vetorizacao em Rust/WebAssembly.

A arquitetura atual prioriza entrega operacional. Isso significa que o produto funciona como plataforma integrada de uso real, mas ainda concentra muita orquestracao no `app.js`. A documentacao abaixo descreve a forma atual do sistema e os contratos que precisam ser protegidos durante refatoracao.

## Subsystems

### 1. Shell principal de interface

Responsavel por:

- mapa e controles do Vetorizador;
- navegacao entre modos de operacao;
- exibicao de resultados, metricas e exportacoes;
- embed do PDFSpliter via iframe.

Arquivos centrais:

- `index.html`
- `style.css`
- `app.js`

### 2. Pipeline de vetorizacao

Responsavel por:

- captura da ROI no mapa;
- preprocessamento da imagem;
- chamada do WASM de vetorizacao;
- pos-processamento geometrico;
- preparacao para revisao e exportacao.

Arquivos centrais:

- `app.js`
- `geo-postprocess.js`
- `scene-classifier.js`
- `vetoriza/src/lib.rs`
- `vetoriza/pkg/*`

### 3. Persistencia e estado

Responsavel por:

- persistencia local de execucoes e feedback operacional;
- cache e flags em `localStorage`;
- persistencia local da camada de referencia topografica por instalacao desktop.

Arquivos centrais:

- `app-boundary-manager.js`
- trechos de persistencia em `app.js`

### 4. Servicos embarcados e APIs auxiliares

Responsavel por:

- OCR local (PaddleOCR) inicializado de forma assíncrona/não-bloqueante em background e fluxo PDFtoArcGIS;
- orquestracao de OCR no frontend PDFtoArcGIS; backend local recebe o resultado e faz parsing/normalizacao deterministas, sem OCR produtivo no backend;
- conversao de shapefile para GeoJSON;
- consulta e download de imoveis SIGEF/INCRA e SICAR via WFS embarcado;
- proxies locais para servicos externos (Nominatim, WFS de parcelas SIGEF do Geoportal INCRA, SICAR/CAR WFS, OpenTopoData SRTM);
- operacao auxiliar local de conversao documental/geoespacial.

Arquivos centrais:

- `api/pdf-to-geojson/*`
- `api/shp-to-geojson/*`
- `api/sigef-download/*`
- `desktop/app-server.cjs` (rotas locais e proxies)

Rotas desktop ativas: `/api/pdf-to-geojson`, `/api/shp-to-geojson`, `/api/sigef-imoveis`, `/api/desktop/assist-inference`, health `/api/desktop/health` e proxies `/api/proxy/*`. Para PDFtoArcGIS, OCR e orquestrado no frontend; o backend faz parsing/normalizacao deterministas e nao executa OCR produtivo.

### 5. Confrontacao SIGEF, SICAR e memorial descritivo

Responsavel por:

- consulta WFS publica das parcelas SIGEF disponiveis no Geoportal INCRA e do SICAR (CAR) a partir de ROI; a cobertura integral e a presenca de outras bases fundiarias na camada SIGEF nao foram comprovadas;
- renderizacao e selecao visual de parcelas SIGEF/CAR no mapa;
- selecao do poligono de referencia para o memorial por clique no mapa (candidatos: poligonos vetorizados, desenhados manualmente, carregados como referencia e parcelas SIGEF);
- confronto de vertices entre poligono de referencia selecionado e poligono SIGEF;
- geracao de memorial descritivo com vertices certificados (SIGEF) e vertices novos a certificar;
- exportacao SHP do imovel confrontado com atributos de confronto e sanitizacao de nomes curtos para compatibilidade com Windows Explorer.

Arquivos centrais:

- `sigef-wfs.js`
- `sicar-wfs.js`
- `sigef-memorial.js`
- `app.js`

### 6. Runtime desktop

Responsavel por:

- iniciar a janela Electron;
- subir servidor HTTP local;
- expor o frontend e os endpoints embarcados;
- preparar distribuicao instalavel para Windows.

Arquivos centrais:

- `desktop/main.cjs`
- `desktop/app-server.cjs`
- `desktop/preload.cjs`

### 7. Utilitarios de politica e diagnostico de fluxo

Responsavel por:

- centralizar regras de UX de selecao (quando abrir popup, quando suprimir) para evitar divergencia entre fontes;
- emitir telemetria estruturada de fluxos operacionais (start / success / error) via DIAG.

Arquivos centrais:

- `selection-policy.js`
- `flow-diagnostics.js`
- `scripts/beforePack.cjs`
- `scripts/afterPack.cjs`
- `package.json`

## Fluxo arquitetural principal

```text
Usuario -> UI Leaflet/Controles -> app.js
       -> preprocessamento JS
       -> preset cobertura: vetoriza_imagem (Rust/WASM) -> filtros -> correcao topologica cobertura
       -> preset uso_solo: raster classMap de toda a ROI -> contornos dirigidos 4-conectados
          -> verificacao de cobertura/residuos; fallback por mascara/WASM somente em contingencia
       -> revisao/edicao manual -> persistencia e exportacao local
       -> revisao visual (selecao, desambiguacao, Shift multi-select)
```

## Pipeline de selecao de poligonos

Todo clique em poligono no mapa e tratado por `lidarCliquePoligono()`. A funcao:

1. Verifica se ha modo de selecao ativa de memorial (`_selecaoMemorialAtiva`) e delega ao handler especifico.
2. Coleta candidatos via `turf.booleanPointInPolygon` em todas as 4 fontes: `geojsonFeatures` (vetorizados), `manualPolygonFeatures` (desenhados), camada de referencia (`app-boundary-manager`) e parcelas SIGEF.
3. Se 1 candidato: chama `aplicarSelecaoCandidataNoMapa()` diretamente.
4. Se 2+ candidatos: abre modal de desambiguacao via `escolherComDesambiguacaoGlobal()` e encaminha a escolha para `aplicarSelecaoCandidataNoMapa()`.
5. Shift+clique em qualquer fonte mantém multi-selecao cruzada.

Helpers do pipeline de selecao:

- `aplicarSelecaoCandidataNoMapa(item, layer, evt)` — ponto unico de despacho apos selecao ou desambiguacao;
- `aplicarSelecaoSigefNoMapa(idx, multiSelect)` — toggle de selecao SIGEF com atualizacao de estilo;
- `_buscarLayerPorFeatureId(featureId)` — busca layer Leaflet por ID em `drawnItems`.

## Variaveis globais criticas do pipeline de selecao

```js
let _selecaoMemorialAtiva = false;      // true quando aguardando clique para memorial
let _selecaoMemorialClickHandler = null; // handler registrado durante selecao de memorial
let selectedFeatureId = null;           // feature ativa (single)
const selectedFeatureIds = new Set();   // features selecionadas (multi)
let sigefSelectedIds = new Set();       // indices SIGEF selecionados
let suppressMapClickDeselectUntil = 0;  // timestamp para suprimir deselect imediato
```

## Pipeline de desenho com snap (poligono de atributos)

Durante `iniciarDesenhoPoligonoAtributos()`, o usuario pode:

- mover o cursor sobre pontos magneticos para ver snap visual;
- clicar para inserir vertices manualmente;
- **segurar Shift** para ativar modo auto-snap: vertices sao inseridos automaticamente a cada ponto snap detectado no `mousemove` (`_snapShiftAutoActive = true`);
- soltar Shift para desativar auto-snap e retornar ao modo manual.

Variaveis de controle:

```js
let _snapShiftAutoActive = false;  // Shift pressionado = auto-insercao ativa
let _snapLastAutoPoint = null;     // ultimo ponto auto-inserido (deduplicacao)
```

## Fronteiras que devem ser preservadas

### Fronteira 1: extracao deterministica e contratos geoespaciais

- `cobertura` usa `vetorizar_imagem` (Rust/WASM) como fonte da deteccao geometrica inicial; a etapa topologica final so recorta, subtrai sobreposicoes e divide partes, sem criar deteccoes.
- `uso_solo` usa a segmentacao raster `classMap` como caminho principal para toda a ROI; contornos dirigidos de 4-conectividade preservam holes e evitam unir contatos diagonais. O caminho por mascara/WASM e fallback de contingencia.
- O fluxo ativo e deterministico e assistivo-local; a inferencia local nao substitui nem expande silenciosamente a geometria detectada.
- Saida principal obrigatoria: GeoJSON `Polygon` com rings fechados. MultiPolygon resultante pode ser dividido em features Polygon mantendo todas as partes e propriedades.

### Fronteira 1.1: qualidade geometrica do uso_solo

- a geometria raster deve manter cobertura espacial da ROI; a verificacao final calcula cobertura e completa somente residuos, sem preencher terreno;
- a matriz raster inteira e segmentada; reclassificacao do ruido nao apaga celulas;
- suavizacao compartilhada preserva vertices de junction e borda da ROI;
- a segmentacao aprovada visualmente neste ciclo fica congelada. Reclassificacao semantica pode ser feita manualmente nos dois presets sem mudar a geometria;
- nao ha consolidacao final automatica por classe nem mascara agregada de floresta no caminho raster;
- a rota raster evita filtros de edificacoes, inferencia geometrica, fusao multi-perfil e pos-processamento geometrico destrutivo.

### Fronteira 1.2: topologia de cobertura

- somente o preset `cobertura` executa `corrigirTopologiaCobertura`; a etapa recorta pela ROI, prioriza maior `confidence_score` com desempate estavel e subtrai overlaps dos candidatos seguintes;
- diferenca pode produzir varias partes: todas sao mantidas, com holes e properties preservados e ordem original restaurada;
- metricas e IDs finais sao recalculados; a validacao usa `turf.booleanValid` e `turf.kinks`;
- `cleanCoords` atua apos clip em grade de 12 casas; a normalizacao topologica generica de fallback mantem grade de 9 casas; `buffer(0)` e uma reparacao restrita a footprint delta simetrico finito <= `1e-6 m²`;
- falha topologica e atomica: notifica UI, registra diagnostico e preserva as features originais; nunca e convertida em preenchimento de terreno.

### Fronteira 2: camada de referencia local por instalacao

- A camada de referencia topografica deve permanecer local na instalacao desktop do usuario.
- No fluxo de memorial SIGEF, exatamente 1 poligono de referencia e escolhido por clique (com desambiguacao se necessario); os candidatos incluem todas as 4 fontes de poligono disponíveis no mapa.
- Runs, feedback e telemetria continuam locais e nao dependem de nuvem para continuidade operacional.
- Vetorizacao automatica persiste dados da execucao em IndexedDB local; APP (Area de Preservacao Permanente) permanece no localStorage local do desktop, sem sincronizacao remota.

### Fronteira 3: CONFIG como contrato central

- Parametros do pipeline ainda dependem de `CONFIG` em `app.js`.
- Qualquer novo parametro precisa refletir controles de UI, aplicacao de preset, sincronizacao de controle e reset.

### Fronteira 4: Desktop como produto de primeira classe

- O instalador Windows nao e acessorio; ele faz parte do produto.
- O build desktop deve continuar levando frontend compilado, endpoints locais e artefatos WASM.
- Versao declarada no ciclo: package `1.3.9` e AppX `1.3.9.0`; nao houve novo instalador nem submissao neste fechamento documental.

## Decisoes arquiteturais praticas observadas

- O sistema usa orquestracao central em `app.js` para velocidade de entrega.
- O frontend faz preprocessamento e parte das validacoes locais antes de chamar servicos.
- A arquitetura mistura browser, desktop e backend local em uma mesma base de codigo, o que exige disciplina de fronteira documental.
- O shell principal funciona como plataforma de multiplos produtos: Vetorizador, PDFSpliter e PDFtoArcGIS.

## Principais passivos arquiteturais

- `app.js` atua como orquestrador grande demais.
- Estado, UI, persistencia e regras de negocio ainda se cruzam no mesmo modulo.
- Configuracoes e limites de preset estao distribuidos entre arquivos e trechos de codigo.
- Contratos de entrada/saida dos servicos auxiliares nao estao formalizados em um unico documento.

## Direcao desejada

A evolucao recomendada nao e reescrever tudo, mas mover o sistema gradualmente para:

- modulos de dominio mais explicitos;
- contratos tecnicos documentados por subsistema;
- menos dependencia de globais em `window.*`;
- runbooks e validacoes padronizadas para cada area critica.
