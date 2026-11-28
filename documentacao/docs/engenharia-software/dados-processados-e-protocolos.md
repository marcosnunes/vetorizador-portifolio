# Dados Processados e Protocolos do Vetorizador

## Objetivo

Documentar, de forma ponta a ponta, todos os dados processados pelo Vetorizador no fluxo ativo desktop local-first.

## Escopo de dados

O Vetorizador processa cinco grupos de dados:

1. Dados de captura e imagem (raster).
2. Dados geoespaciais vetoriais (GeoJSON).
3. Dados de qualidade, classificacao e diagnostico.
4. Dados de estado e configuracao de execucao.
5. Dados de persistencia local (IndexedDB e localStorage).

No fluxo SIGEF, existe um grupo adicional:

6. Dados de confrontacao entre poligono de referencia e parcelas SIGEF para memorial descritivo.

## Cadeia de processamento de dados

1. Captura da ROI no mapa e formacao da mascara de selecao.
2. Preprocessamento de imagem (contraste, Sobel, Otsu, morfologia e DBSCAN quando aplicavel).
3. Extracao varia por preset: `cobertura` usa WASM (`vetorizar_imagem`); `uso_solo` segmenta toda a ROI no raster `classMap` e vetoriza seus contornos dirigidos 4-conectados.
4. Conversao para coordenadas geograficas, filtros/classificacao aplicaveis ao preset e metadados.
5. Topologia final: `cobertura` recorta na ROI e remove sobreposicoes; `uso_solo` verifica cobertura e preenche somente residuos raster dentro da ROI.
6. Revisao/edicao manual, persistencia local do run/feedback e telemetria.
7. Exportacao GeoJSON, Shapefile e relatorios.

### Particularidades do `uso_solo`

- classificacao de cor HSL/ExG alimenta `classMap` sobre toda a ROI;
- reclassificacao de ruido altera o rotulo, sem apagar celulas;
- contornos dirigidos em 4-conectividade preservam diagonais como regioes separadas e rings internos como holes;
- suavizacao compartilha coordenadas de vertices, fixa junctions e borda da ROI;
- a verificacao final mede cobertura e completa residuos dentro da ROI; nao preenche terreno;
- o caminho raster nao cria mascara agregada de floresta, nao consolida automaticamente areas da mesma classe, e nao aplica filtros de edificacao, inferencia geometrica, fusao multi-perfil ou pos-processamento geometrico destrutivo;
- a classe semantica pode ser revisada manualmente sem alterar a segmentacao espacial, que esta congelada apos aprovacao visual do usuario.

### Particularidades do `cobertura`

- a geracao inicial continua sendo WASM;
- `corrigirTopologiaCobertura` e restrito a este preset e recorta cada candidato pela ROI;
- prioridade por confianca decrescente com desempate estavel; sobreposicoes sao subtraidas dos candidatos posteriores;
- resultados multiparte sao divididos em todos os `Polygon`, preservando holes, properties e ordem de origem; IDs/metricas sao recalculados;
- a etapa nao e deteccao adicional e nao preenche terreno. Erro de validacao preserva atomicamente o conjunto original, com diagnostico e aviso.

## Dados de entrada

### Entrada cartografica

- Centro e zoom do mapa.
- Limites da ROI (`bounds`) e geometria de selecao (`selectionMaskFeature`).
- Camadas base e sobreposicoes exibidas ao usuario.

### Entrada de imagem

- Canvas principal capturado do mapa.
- ROI recortada (`roiCanvas`).
- Copia de cor original da ROI (antes de contrast boost) para fluxos de classificacao por cor.
- Mascara da selecao desenhada no canvas.

### Entrada de parametros

- Estrutura `CONFIG` em runtime.
- Regras de preset em `PRESET_DEFINITIONS` e `PRESET_PIPELINE_RULES`.
- Feature flags locais (com guardrail assistivo local para modulos assistivos).

## Dados intermediarios

### Matrizes e buffers de pixel

- `ImageData` da ROI preprocessada.
- Magnitude Sobel por pixel.
- Mascara binaria apos Otsu.
- Mascara morfologica e estado de flood fill.
- Labels de cluster/componentes (nos fluxos que usam clusterizacao).
- Mapa de classes de uso do solo (`classMap`) e versao suavizada (`classMapSuavizado`).
- Arestas dirigidas por classe, rings externos e internos e vertices compartilhados na tessellacao raster de `uso_solo`.

### Estruturas de vetorizacao

- GeoJSON em pixel-space vindo do WASM.
- No Rust atual, coordenadas são `f64` absolutos `x/y` em pixels e `properties` é `None`; o frontend converte as coordenadas e associa propriedades de operação. A leitura de `[0,1]` em JS existe apenas por compatibilidade legada.
- GeoJSON regularizado antes da conversao geoespacial.
- Features candidatas, fallback candidates e candidatos emergenciais durante filtros.
- Candidatos de `cobertura` apos clipping e diferenca espacial; a diferenca pode produzir multiplas partes e holes.
- Metadados `relatorio.topologiaCobertura` com contagens, area de overlap removida, geometrias reparadas e latencia.
- Metadados da verificacao final `relatorio.coberturaRoi` para `uso_solo`; nao representa garantia de cobertura integral em outros presets.

### Estruturas de diagnostico

- `relatorio.etapas` com metricas por fase.
- metadados de duracao (`assistRunMeta`) por etapa.
- logs de rejeicao por regra (`_diagRejections`).

## Dados de saida

### Saida vetorial principal

- `FeatureCollection` GeoJSON.
- Geometria alvo: `Polygon` com anel fechado.

### Saida de confrontacao SIGEF/memorial

- camada SIGEF carregada por consulta WFS (FeatureCollection com Polygon/MultiPolygon);
- resultado de confronto de vertices com classificacao:
	- vertices certificados (coincidentes com SIGEF dentro da tolerancia);
	- vertices novos a certificar (prefixo configuravel, ex.: `NV-001`);
- cota Z opcional por vertice quando a geometria de entrada possui coordenada tridimensional;
- documento DOCX do memorial descritivo;
- SHP do imovel confrontado com tabela de atributos sinteticos de confronto.

### Propriedades por feature (schema operacional)

Campos mais recorrentes:

- `id`
- `area_m2`
- `confidence_score`
- `compactness`
- `vertices`
- `water_ratio`
- `vegetation_ratio`
- `quality` (`alta`, `media`, `baixa`)
- `tipo_benfeitoria`
- `run_id`
- `feedback_status`
- `feedback_reason`
- `source`

### Classes de saida por preset

- `cobertura`: `edificacao`.
- `uso_solo`: subclasses de uso do solo (agricultura, pastagem, silvicultura, area umida, area urbanizada, solo exposto).
- `manual`: segue a classificacao de `cobertura` quando normalizado pela UI.

## Persistencia local dos dados processados

### IndexedDB `vetorizador_learning_db`

Stores:

- `runs`: snapshot de execucao (bounds, config, relatorio, features).
- `feedback`: validacoes do usuario e marcacoes de qualidade por feature.

### IndexedDB `vetorizador_diagnostic_archive_db`

Stores:

- `entries`: eventos de diagnostico por sequencia.
- `sessions`: metadados de sessao de diagnostico.

Politica operacional atual:

- captura automatica de eventos de UI e rede durante toda a sessao ativa;
- exportacao consolida buffer em memoria + archive da sessao corrente;
- o JSON de download e serializado em chunks, sem truncar, e escrito por Blob/IPC sem formar uma unica string gigante; a sessao/archive ainda precisa ser carregada em memoria;
- a funcao de copiar para clipboard ainda usa stringify integral e pode falhar para diagnosticos muito grandes;
- retencao local controlada em modo `session-only` para evitar crescimento indefinido de cache.

### localStorage

Chaves principais:

- `vetorizador_feature_flags_v1`
- `vetorizador_assist_telemetry_v1`
- `vetorizador_hidden_roof_calibration_v1`
- `vetorizador_app_boundary_v2` (cache local da camada de referencia, Area de Preservacao Permanente - APP)
- `vetorizador_multiselect_hint_v1` (flag de notificacao educativa Shift multi-select exibida)

Observacao de contrato no fluxo de memorial SIGEF:

- o shapefile de entrada pode conter varios poligonos e todos ficam disponiveis no cache local;
- cada geracao de memorial processa exatamente 1 poligono por vez, escolhido explicitamente pelo usuario por clique no mapa;
- os candidatos incluem todas as 4 fontes de poligono: vetorizados, desenhados, camada APP e parcelas SIGEF;
- em clique com sobreposicao, a escolha final e feita por modal de desambiguacao.

## Contratos e invariantes

- Extracao geometrica deterministica por preset: WASM em `cobertura`; raster `classMap` em `uso_solo`.
- Contrato de saida principal em GeoJSON `Polygon` com anel fechado.
- A excecao do fluxo `uso_solo` e explicita: `classMap` raster e principal, com fallback de mascara/WASM somente em contingencia.
- Persistencia operacional principal local-first.
- Fluxo desktop sem dependencia obrigatoria de servicos remotos para vetorizacao base.
- No `uso_solo`, a geometria reflete particao espacial do raster por cor; reclassificacao semantica pode ser revisada manualmente.
- A verificacao de cobertura aplica-se ao caminho `uso_solo`; em `cobertura` a etapa final remove overlap e recorta, sem preencher o restante da ROI.
- O contrato de diagnostico em chunks reduz o tamanho maximo de string, mas nao elimina o uso de memoria de dados completos.

## Evidencia topologica do ciclo 31/10/2026 (v1.3.9)

- `uso_solo`, `run_1793465688203_ai58f7`: 180 features, cobertura `0.9999999991385117`, overlap `1.741706e-10 m²`, sem invalidas/kinks.
- `cobertura`, `run_1793467145186_c2714a`: 132 features de entrada e 134 de saida devido ao split de partes; `109.15199579 m²` de overlap removido, uma geometria reparada; export final com 134 features, zero invalidas/kinks/rings abertas, overlap `4.8678757897e-9 m²` e fora da ROI `1.67875284e-11 m²`.
- Esses resultados sao verificacoes de execucoes reais, nao benchmark com ground truth nem aprovacao integral de qualidade.

## Mapa rapido de onde cada dado vive no codigo

- Captura e pipeline principal: `app.js`.
- Definicao de presets e regras por perfil: `preset-manager.js`.
- Estado de execucao e mascara corrente: `state-manager.js`.
- Persistencia da camada de referencia (APP): `app-boundary-manager.js`.
- Contratos de armazenamento: `docs/contratos/storage-keys.md`.
- Contrato WASM: `docs/contratos/wasm-contract.md`.

## Relacao com documentos da suite

- Detalhe de persistencia: [persistencia-configuracao-e-dados.md](persistencia-configuracao-e-dados.md).
- Detalhe por perfil: [presets/README.md](presets/README.md).
- Fluxos operacionais: [fluxos-operacionais-e-integracoes.md](fluxos-operacionais-e-integracoes.md).
