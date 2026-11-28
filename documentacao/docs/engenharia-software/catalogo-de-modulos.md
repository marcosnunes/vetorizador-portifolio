# Catalogo de Modulos

## Objetivo

Este documento lista os principais modulos do Vetorizador e explica qual responsabilidade cada um cumpre dentro do sistema. O objetivo e reduzir dependencia de conhecimento tacito e facilitar manutencao orientada a fronteiras.

## Frontend principal

### `app.js`

Responsabilidade atual:

- inicializacao do shell principal;
- estado global de operacao;
- configuracao do pipeline;
- integracao com mapa, capturas, presets e exportacao;
- coordenacao entre persistencia local, camada de referencia topografica local, WASM e servicos auxiliares;
- orquestracao de caminhos distintos: `cobertura` usa deteccao WASM e correcao topologica final; `uso_solo` usa segmentacao raster `classMap` de toda a ROI com contornos dirigidos;
- correcao topologica de `cobertura` em `corrigirTopologiaCobertura`: clip na ROI, prioridade estavel por confianca, diferenca espacial, split de todas as partes e validacao; sem novas deteccoes ou preenchimento de terreno;
- ciclo de desenho/edicao manual, incluindo atualizacao imediata da UI e registro de feedback diferido;
- pipeline de selecao de poligonos: `lidarCliquePoligono` e o handler padrao para todos os cliques em camadas desenhadas; faz hit-test via Turf em todas as 4 fontes (`geojsonFeatures`, `manualPolygonFeatures`, camada de referencia APP e parcelas SIGEF) e aciona `escolherComDesambiguacaoGlobal` quando ha sobreposicao.
- split final de `MultiPolygon` em partes `Polygon`, sem interpretar a divisao como novas deteccoes ou como consolidacao automatica por classe.
- rastreabilidade de classificacao manual (inclusive `snap_draw`) com registro em DIAG e exportacao para GeoJSON/SHP.

Helpers do pipeline de selecao (introduzidos nesta fase):

- `aplicarSelecaoCandidataNoMapa(item, { multiSelect, layerFallback, evt })` — ponto unico de despacho apos desambiguacao ou clique direto; roteia para SIGEF, referencia importada ou poligono regular;
- `aplicarSelecaoSigefNoMapa(idx, multiSelect)` — toggle de selecao de parcela SIGEF com atualizacao de estilo e chamada a `atualizarExportSigefUi()`;
- `_buscarLayerPorFeatureId(featureId)` — localiza layer Leaflet pelo ID da feature em `drawnItems`.

Padrao de modo de selecao para memorial:

- `_selecaoMemorialAtiva = true` durante coleta de referencia para memorial descritivo;
- `_selecaoMemorialClickHandler` recebe o clique antes do processamento padrao;
- `lidarCliquePoligono` delega ao handler de memorial quando o modo esta ativo.

Shift multi-select:

- Shift+clique ativa adicao/remocao de poligono ao conjunto `selectedFeatureIds` sem desselecionar os demais;
- funciona em todas as 4 fontes;
- na primeira selecao simples, `_mostrarDicaMultiSelecao()` exibe uma notificacao educativa (uma unica vez, persistida em `vetorizador_multiselect_hint_v1`).

Desenho com snap e auto-vertex (Shift auto-snap):

- durante `iniciarDesenhoPoligonoAtributos()`, segurar Shift ativa `_snapShiftAutoMode = true`;
- a cada evento `mousemove`, vertices sao auto-inseridos apenas quando o snap detectado e do tipo `vertex` (vertice real da geometria-base), com deduplicacao por `_snapLastAutoPointKey`;
- soltar Shift desativa o modo; `_pararDesenhoPoligonoAtributos()` remove listeners e reinicia as flags.

Estilo de selecao:

- `aplicarEstiloSelecao(baseStyle, isSelected)` retorna highlight `color:#00e5ff`, weight+2, `dashArray: null` (sem tracejado) para todas as fontes selecionaveis.

Observacao:

- e o modulo mais critico e mais acoplado do sistema;
- qualquer alteracao relevante deve ser avaliada pelo impacto transversal.

### `index.html`

Responsabilidade atual:

- shell da interface principal;
- definicao de containers, paineis, botoes e modais;
- ordem de carregamento de bibliotecas, WASM e scripts principais.

### `style.css`

Responsabilidade atual:

- layout, densidade visual, estados e componentes do shell principal.

### `diagnostic-logger.js`

Responsabilidade atual:

- recebe telemetria estruturada diretamente dos modulos internos via `window.DIAG?.*`;
- intercepta `console.*` como fallback para libs de terceiros (Leaflet, Turf, shpwrite);
- captura erros globais (`window.onerror`, `unhandledrejection`) e eventos de rede (`fetch`);
- persiste archive de sessao em IndexedDB para reduzir perda por limite de buffer circular;
- exporta auditoria completa (buffer + archive + contexto expandido) sem truncar, em chunks JSON para download Blob e escrita IPC/disco sem concatenar todo o documento em uma string;
- a montagem do conteudo ainda carrega o archive/sessao na memoria, e a copia para clipboard ainda usa `JSON.stringify` integral; o caminho de exportacao nao e ilimitado.

Categorias emitidas pelos modulos internos (telemetria direta via `window.DIAG?.*`):

| Categoria | Modulo de origem |
|-----------|-----------------|
| `APP`     | `app.js` (176 call sites) |
| `GEO`     | `geo-postprocess.js` |
| `SCENE`   | `scene-classifier.js` |
| `PRESET`  | `preset-manager.js` |
| `BOUNDARY`| `app-boundary-manager.js` |
| `CONSOLE` | fallback — libs externas que ainda usam `console.*` |

API publica (assinaturas corretas):

```js
DIAG.funcEntry(funcName, data)            // registra entrada de funcao
DIAG.log(category, message, data)         // log geral — SEMPRE 3 parametros
DIAG.warn(category, message, data)        // aviso — SEMPRE 3 parametros
DIAG.error(category, message, data)       // erro — SEMPRE 3 parametros
DIAG.uiEvent(element, eventType, details) // evento de UI (2 ou 3 params)
DIAG.section(category, name, data)        // delimitador de secao logica
```

Atencao: `DIAG.log` aceita exatamente 3 parametros `(category, message, data)`. Chamadas com 4 parametros sao incorretas e devem ser corrigidas.

Convencao para modulos internos: chamar `window.DIAG?.log/warn/error(CATEGORIA, mensagem, dados)` em vez de `console.*`. O operador `?.` garante que o logger seja opcional (sem quebrar em contextos de teste ou carga tardia).

## Modulos de suporte no frontend

### `app-boundary-manager.js`


Responsabilidade atual:

- concentrar o ciclo de vida da camada de referencia topografica por instalacao;
- normalizar GeoJSON da camada de referencia;
- persistir cache local da camada de referencia no dispositivo instalado;
- reduzir o acoplamento direto de `app.js` com estado e mapa da camada de referencia.

### `feature-flag-manager.js`

Responsabilidade atual:

- gerenciar flags de feature persistidas em localStorage;
- aplicar defaults e guardrails do modo assistivo local;
- registrar e resumir auditoria de mudancas operacionais;
- expor benchmark de aprovacao por preset (`BENCHMARK_APROVACAO_PRESET`).

Padrao de inicializacao:

- `initFeatureFlagManager({ syncConfigField })` chamado uma vez no bootstrap de `app.js`, apos `CONFIG` ser definido.
- `FEATURE_FLAGS` e exportado como objeto mutavel em-place; nunca e reatribuido, garantindo que todos os modulos que importam a referencia vejam os valores atualizados.

### `preset-manager.js`

Responsabilidade atual:

- manter as definicoes de valores de todos os presets (`PRESET_DEFINITIONS`);
- manter flags de qualidade de poligono por perfil (`PRESET_POLY_QUALITY_DEFAULTS`);
- manter valores de reset canonicos de `CONFIG` (`CONFIG_RESET_DEFAULTS`);
- implementar `aplicarPreset` e `resetarParametros` com dependencias injetadas.

Padrao de inicializacao:

- `createPresetManager({ getConfig, setConfig, getFeatureFlags, calibrarPreset, garantirClustering, aplicarTamanhoHandles })` retorna `{ aplicarPreset, resetarParametros, obterDadosPreset }`.
- `app.js` mantém wrappers de uma linha que delegam para o presetManager.

### `state-manager.js`

Responsabilidade atual:

- centralizar o estado operacional mutavel da sessao frontend;
- manter por referencia os vetores de saida (`geojsonFeatures`, `manualPolygonFeatures`) para estabilidade dos callsites atuais;
- expor ciclo de estado da execucao (`activeRunId`, `activeRunStartedAt`, `currentSelectionMaskFeature`);
- reduzir acoplamento de escrita direta de estado dispersa em `app.js`.

Padrao de inicializacao:

- `createStateManager()` e chamado no bootstrap de `app.js`.
- `app.js` usa aliases de referencia para arrays e sincroniza transicoes de modo/execucao via metodos do manager.

### `vectorization-pipeline.js`

Responsabilidade atual:

- definir a fronteira explicita do pipeline de vetorizacao;
- expor `processarAreaDesenhada` via factory (`createVectorizationPipeline`);
- delegar a implementacao core para `executeCore` injetado, preservando comportamento enquanto o desacoplamento fino e concluido.

Padrao de inicializacao:

- `createVectorizationPipeline({ executeCore: processarAreaDesenhadaCore })` e criado no bootstrap de `app.js`.
- `app.js` mantem `processarAreaDesenhada` como wrapper publico e encaminha execucao para o modulo.
- No pré-processamento DBSCAN, cada pixel entra na fila de expansão no máximo uma vez. Isso limita a fila ao número de pixels candidatos sem reduzir a resolução do recorte.

### `geo-postprocess.js`

Responsabilidade atual:

- supressao de redundancia geometrica;
- filtros por area, bounding box e IoU;
- guardrails por preset e refinamento de features;
- nao e aplicado de forma destrutiva ao caminho raster principal de `uso_solo`; topologia final de `cobertura` e coordenada em `app.js`.

### QA geoespacial do pipeline

- `scripts/verify-uso-solo-topology.mjs`: regressao de contornos raster, conectividade, holes, suavizacao compartilhada e cobertura;
- `scripts/verify-cobertura-topology.mjs`: usa Turf vendorizado real, fixtures e replay opcional; valida clip de ROI, overlap, parts/holes, validade, kinks e preservacao do footprint;
- `scripts/verify-geo-postprocess-nms.mjs`: regressao do NMS.
- Esses testes validam contratos topologicos; nao equivalem a benchmark de deteccao com ground truth.

### `sigef-wfs.js`

Responsabilidade atual:

- consultar por ROI as parcelas SIGEF disponiveis no Geoportal INCRA e paginar os resultados; cobertura integral e presenca de outras bases fundiarias nao foram comprovadas;
- detectar UF a partir da ROI quando disponivel, sem exigir geocodificacao para a consulta nacional;
- normalizar GeoJSON retornado pelo servico WFS;
- rotear requisicoes pelo proxy local Electron quando o CORS do browser bloquear o endpoint direto.

### `sicar-wfs.js`

Responsabilidade atual:

- consultar imóveis rurais cadastrados no SICAR (Cadastro Ambiental Rural) via WFS público do GeoServer oficial;
- extrair feições, geometrias e códigos CAR das propriedades na ROI;
- converter respostas GML do GeoServer em GeoJSON FeatureCollection normalizado.

### `sigef-memorial.js`

Responsabilidade atual:

- comparar vertices do poligono de referencia carregado com vertices SIGEF dentro de tolerancia configuravel;
- herdar identificacao e cota Z dos vertices SIGEF para vertices coincidentes;
- gerar memorial descritivo DOCX com azimute, distancia (haversine), area geodesica em hectares e cota Z por vertice;
- exportar funcoes publicas `getPrimaryPolygonFeature`, `compareVerticesForMemorial` e `gerarMemorialDescritivoSigef`.

Observacao de cota Z:

- vertices certificados recebem cota Z da metadada SIGEF ou, na sua ausencia, do array de coordenadas da feature carregada;
- vertices novos recebem cota Z do array de coordenadas (coord[2]) quando o shapefile de referencia tiver geometria tridimensional;
- quando a fonte nao possui coordenada Z, o campo `altitudeSource` e marcado como `NAO_INFORMADA` e o memorial registra "Cota Z nao informada".

### `scene-classifier.js`

Responsabilidade atual:

- classificar a cena da ROI;
- apoiar selecao automatica de preset;
- contribuir para limites e comportamento deterministico por cenario.

### `selection-policy.js`

Responsabilidade atual:

- centralizar regras de UX de selecao no mapa para evitar divergencia entre fontes;
- exportar `shouldOpenPopupForSelection({ multiSelect })` — retorna `true` apenas quando nao e Shift+clique;
- ponto unico de decisao sobre abertura de popup, eliminando condicionais dispersas em `app.js`.

### `flow-diagnostics.js`

Responsabilidade atual:

- exportar utilitarios `flowStart(name, details)`, `flowSuccess(name, details)` e `flowError(name, error)` para emissao de telemetria estruturada de fluxo via `window.DIAG?.section('FLOW', ...)`;
- padronizar rastreamento de inicio/sucesso/erro de fluxos operacionais sem acoplamento direto ao modulo de diagnostico.

## Runtime desktop

### `desktop/main.cjs`

Responsabilidade atual:

- bootstrap do Electron;
- ciclo de vida da aplicacao desktop;
- criacao da janela principal;
- integracao com subprocessos e recursos locais.

### `desktop/app-server.cjs`

Responsabilidade atual:

- servidor local HTTP;
- exposicao do frontend compilado;
- roteamento de APIs embarcadas.

### `desktop/preload.cjs`

Responsabilidade atual:

- ponte controlada entre renderer e capacidades do Electron.

## APIs auxiliares em `api/`

### `sigef-memorial.js`

Responsabilidade atual:

- comparar vertices do poligono carregado com vertices da camada SIGEF (`compareVerticesForMemorial`);
- classificar cada vertice como certificado (dentro de tolerancia haversine de 5 m) ou novo;
- para vertices certificados, adotar coordenadas oficiais SIGEF como referencia de coordenadas, azimute e distancia no memorial;
- nomear vertices certificados com prefixo lido do campo `rt`/`RT` da feature SIGEF (ex: `JoaoSilva-001`);
- estimar cotas ausentes de vertices novos, quando solicitado, com SRTM via proxy e conversao EGM96 local para altitude elipsoidal WGS84 aproximada (`enrichVerticesWithElevation`); validar com responsavel tecnico;
- gerar o documento DOCX de memorial descritivo (`gerarMemorialDescritivoSigef`);
- exportar resumo de cotas e fonte de altitude para o SHP de confrontacao.

Exportacoes publicas:

- `compareVerticesForMemorial(newFeature, sigefFeature, options)`
- `gerarMemorialDescritivoSigef(options)`
- `getPrimaryPolygonFeature(featureCollection)`
- `enrichVerticesWithElevation(vertices)`

Dependencias de runtime:

- `globalThis.docx` (docx.js)
- `globalThis.saveAs` (FileSaver)
- endpoint local `/api/proxy/elevation` (desktop local-only)

### Ortofotos: `ortho-loader.js`, `ortho-license.js`

- `ortho-loader.js`: leitura de GeoTIFF e JPEG/PNG com world file, e clientes de servidores remotos (WMS, ArcGIS ImageServer/MapServer sem login, WMTS, XYZ). Tiles baixados em paralelo (6 trabalhadores, 3 tentativas), com `zoomWmtsParaGsd` limitado ao `zoomMax` da fonte e `gsdDoZoomWmts`. Falha sem tiles gera `OrthoError('server')`.
- `ortho-license.js`: classificação de licença por domínio; `capturarRoiOrtofoto` bloqueia a vetorização em fontes de uso não comercial.
- O painel genérico recebe a URL do servidor sem fontes pré-configuradas. A
  ortofoto remota ativa pode ser removida sem apagar as feições vetorizadas.
- Rede: download remoto via IPC `ortho-fetch-url` (`fetch` do Node, limite 64 MB, timeout 45 s).
- Limites: sem autenticação; sem fonte brasileira verificada.

### Ortofoto IAT / GeoPR: `iat-catalog.js`, `iat-map-panel.js`

- O seletor oferece Mapeamento 10 (25 cm/pixel) e Alto Iguaçu (cerca de
  83 cm/pixel). O botão “Conectar” verifica o serviço e carrega a ortofoto
  diretamente, sem etapa adicional de escolha de camada.
- Os servidores de ortofotos usam ArcGIS ImageServer, não WFS. A conexão
  consulta metadados e testa um tile no zoom 15 ou 16 via IPC desktop. Os tiles em
  EPSG:3857 exibem imagens PNG de 512 px na grade de 256 px do Leaflet. A
  captura segue em EPSG:4326 e respeita a resolução nativa declarada.
- A configuração `vetorizador_iat_map_v1` no localStorage lembra a última
  ortofoto usada no seletor, sem conectar automaticamente. A vetorização
  não exige confirmação na interface para as fontes IAT cadastradas.
- A proveniência IAT e os parâmetros da captura acompanham `relatorio.roi.fonte`
  nas execuções locais em IndexedDB. APP (Área de Preservação Permanente) não é
  alterada nem enviada ao provedor.
- A conexão testa a imagem no centro atual do mapa quando ele está dentro
  da extensão; caso contrário, usa o centro da extensão publicada. O teste
  não certifica direitos, precisão ou cobertura em outros recortes.
- As imagens exigem ao menos 98% de cobertura opaca na amostra e 98% de cobertura
  reportada pelo extrator na ROI. Transparência/NoData informado é rejeitado;
  pixels NoData publicados como opacos sem indicação não são inferidos pela cor.
- Mapeamento 10 e Alto Iguaçu retornaram imagens nos zooms 15 e 16 e
  recortes geográficos na resolução nativa em amostras. Acesso público e
  liberação no aplicativo não comprovam autorização de uso.
- Validação sem rede: `node scripts/verify-iat-catalog.mjs`. Consulte o
  [registro da integração inicial](../interno/sprint-integracao-iat-geopr.md).

### `api/pdf-to-geojson/`

Responsabilidade atual:

- fluxo principal do PDFtoArcGIS;
- parsing e normalizacao deterministas de coordenadas;
- recebe dados OCR processados pelo frontend ou executa o caminho sem OCR; nao executa OCR produtivo no backend.

### `api/shp-to-geojson/`

Responsabilidade atual:

- receber shapefile compactado e converter para GeoJSON.

### `api/sigef-download/`

Responsabilidade atual:

- receber parametros de consulta (UF, bbox, maxFeatures) e retornar FeatureCollection SIGEF do WFS publico do INCRA;
- isolar o renderer Electron do WFS externo (sem restricoes de CORS/CSP no Node).

### Runtime assistivo local

Os modulos legados `segassist`, `vectorrefine`, `vetorizadorinferencia` e `yolo-seg-local` nao fazem parte do fluxo ativo. O endpoint local de assistência continua ativo e é runtime-gated; não representa inferência remota.

Responsabilidade atual do backend local (`desktop/app-server.cjs`):

- manter conversoes documentais/geoespaciais auxiliares (`pdf-to-geojson`, `shp-to-geojson`);
- expor consulta e download SIGEF via endpoint embarcado (`/api/sigef-imoveis`);
- expor `/api/desktop/assist-inference` para a assistencia local, com fallback deterministico;
- atuar como proxy para servicos externos que o renderer Electron nao pode chamar diretamente por restricoes CSP/CORS:
  - `/api/proxy/nominatim-reverse` — geocodificacao reversa;
  - `/api/proxy/nominatim-search` — busca por endereco;
  - `/api/proxy/sigef-geo` — paginas GeoJSON de parcelas SIGEF no Geoportal INCRA;
  - `/api/proxy/incra-wfs` — camada WFS do INCRA/SIGEF por UF e tema;
  - `/api/proxy/sicar-wfs` — camada WFS do SICAR (CAR) por UF;
  - `/api/proxy/elevation` — cotas SRTM 30m via OpenTopoData (sem chave de API);
- preservar operacao local sem dependencia de sincronizacao remota e sem OCR produtivo no backend PDFtoArcGIS.

## PDFSpliter e modulos embarcados

### `pdfspliter/`

Responsabilidade atual:

- suite de utilitarios documentais integrados ao shell principal.

Submodulos principais:

- `Dividir/`
- `DividirApenas/`
- `JPGtoPDF/`
- `PDFtoJPG/`
- `UnirPDF/`
- `PDF_OCR/`
- `PDFtoArcgis/`

## Nucleo Rust/WASM

### `vetoriza/src/lib.rs`

Responsabilidade atual:

- receber imagem binarizada;
- extrair contornos;
- simplificar e limpar geometria;
- serializar GeoJSON de poligonos fechados.

### `vetoriza/pkg/`

Responsabilidade atual:

- artefatos compilados do WASM consumidos pelo frontend e empacotamento desktop.

## Build e scripts

### `vite.config.js`

Responsabilidade atual:

- build frontend;
- copy de artefatos necessarios para `dist/`;
- segmentacao de bundles;
- preservacao de PDFSpliter, portfolio e assets criticos.

### `package.json`

Responsabilidade atual:

- scripts de desenvolvimento, build e empacotamento;
- metadados do Electron Builder;
- lista de dependencias e configuracao de distribuicao.

### `scripts/`

Responsabilidade atual:

- bootstrap de OCR offline;
- validacoes de fluxos PDFtoArcGIS;
- inicializacao de stack local;
- hooks de empacotamento.

## Regra de manutencao

Sempre que um modulo mudar de responsabilidade, este catalogo deve ser revisado. Se um arquivo crescer a ponto de assumir mais de uma responsabilidade dominante, isso deve ser tratado como sinal de refatoracao futura, nao apenas como detalhe de implementacao.
