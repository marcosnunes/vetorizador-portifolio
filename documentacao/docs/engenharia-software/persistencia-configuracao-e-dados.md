# Persistencia, Configuracao e Dados

## Objetivo

Consolidar a engenharia de dados do Vetorizador: estrutura de dados em runtime, protocolos de persistencia local-first e contratos de intercambio criticos para o fluxo assistivo local com fallback determinístico WASM.

Complemento recomendado: [dados-processados-e-protocolos.md](dados-processados-e-protocolos.md) para visao ponta a ponta de todos os dados processados no pipeline.

## Principios obrigatorios

- Persistencia operacional local-first.
- APP (Area de Preservacao Permanente) local por instalacao desktop, no `localStorage`, sem sincronizacao remota.
- Execucoes automaticas persistidas apenas localmente em IndexedDB para continuidade operacional e relatorios.
- Extracao deterministica: WASM no fluxo `cobertura`; segmentacao raster `classMap` como caminho principal em `uso_solo`, com fallback WASM de contingencia.
- Contrato de saida geometrica em GeoJSON `Polygon` com anel fechado.

## Estruturas de dados em runtime

### 1) Estrutura de `CONFIG` (`app.js`)

`CONFIG` e a fonte unica dos parametros do pipeline.

| Campo | Tipo | Papel |
|---|---|---|
| `edgeThreshold` | number | limiar de borda |
| `morphologySize` | number | kernel de morfologia |
| `minArea` | number | area minima candidata |
| `simplification` | number | tolerancia de simplificacao |
| `contrastBoost` | number | ganho de contraste |
| `minQualityScore` | number | score minimo para aceite |
| `mergeDistance` | number | distancia de fusao |
| `clusteringEnabled` | boolean | habilita agrupamento |
| `clusterEps` | number | raio DBSCAN |
| `clusterMinPts` | number | densidade minima DBSCAN |
| `minClusterSize` | number | tamanho minimo de cluster |
| `editHandleSize` | number | UX de edicao |
| `presetProfile` | string | perfil ativo |
| `calibrationProfileId` | string | identificador do perfil de calibracao |
| `calibrationMode` | string | modo de calibracao |
| `calibrationLocked` | boolean | trava do perfil de calibracao |
| `geoPostprocessEnabled` | boolean | pos-processamento local |
| `morphOpenEnabled` | boolean | opening experimental |
| `connectedComponentEnabled` | boolean | componente conexa experimental |
| `orthogonalSnapAngle` | number | snap ortogonal |
| `rectangularizationRelaxed` | boolean | retangularizacao relaxada |

Defaults definidos em `app-context.js` e resetados por `preset-manager.js`; os valores por preset estao em `PRESET_DEFINITIONS`.

Regra de contrato: todo novo campo em `CONFIG` exige atualizacao em UI, `sincronizarControle`, `aplicarPreset` e `resetarParametros`.

### 2) Estrutura de estado de sessao (`state-manager.js`)

| Campo | Tipo | Papel |
|---|---|---|
| `modoVetorizacao` | `'auto' | 'manual'` | modo operacional |
| `geojsonFeatures` | array | features de vetorizacao automatica |
| `manualPolygonFeatures` | array | features de desenho manual |
| `activeRunId` | string/null | id da execucao corrente |
| `activeRunStartedAt` | string/null | timestamp ISO da execucao |
| `currentSelectionMaskFeature` | Feature/null | mascara de selecao ativa |

Estado complementar de confrontacao SIGEF em runtime (`app.js`):

| Campo | Tipo | Papel |
|---|---|---|
| `sigefGeoJSON` | FeatureCollection/null | camada SIGEF ativa carregada por consulta WFS ou importacao local (SHP/CSV) |
| `sigefLayer` | Leaflet Layer/null | camada SIGEF renderizada no mapa |
| `sigefQueryMetadata` | object/null | metadados da origem da camada SIGEF (fonte, UF quando houver, timestamp e modo append) |
| `sigefSelectedIds` | Set<number> | indices de features SIGEF selecionadas visualmente |

### 3) Estruturas de preset (`preset-manager.js`)

| Estrutura | Papel |
|---|---|
| `PRESET_DEFINITIONS` | parametros base por perfil |
| `PRESET_PIPELINE_RULES` | guardrails de compacidade e regras de converter |
| `PRESET_POLY_QUALITY_DEFAULTS` | defaults de qualidade poligonal por perfil |
| `VISIBLE_PRESETS_UI` | presets expostos na UI simplificada |
| `PRESET_UI_FALLBACK` | normalizacao de presets solicitados para o conjunto ativo da UI |

Detalhamento por preset: ver [presets/README.md](presets/README.md).

## Protocolos de persistencia local

### 1) IndexedDB operacional

Base: `vetorizador_learning_db` (v1).

Object stores:

- `runs` (`keyPath: runId`)
- `feedback` (`keyPath: feedbackId`, indices `runId` e `featureId`)

Schema de `runs` (payload persistido em `salvarRunLocalExecucao`):

```json
{
	"runId": "run_...",
	"createdAt": "2026-04-27T00:00:00.000Z",
	"finishedAt": "2026-04-27T00:00:05.000Z",
	"config": { "presetProfile": "cobertura" },
	"modoVetorizacao": "auto",
	"geoPostprocess": {},
	"relatorio": {},
	"bounds": { "north": 0, "south": 0, "east": 0, "west": 0 },
	"features": [
		{
			"featureId": "imovel_...",
			"geometry": { "type": "Polygon", "coordinates": [] },
			"properties": {},
			"feedbackStatus": "pendente",
			"feedbackReason": ""
		}
	]
}
```

Schema de `feedback` (payload persistido em `salvarFeedbackAprendizado`):

```json
{
	"feedbackId": "fb_...",
	"runId": "run_...",
	"featureId": "imovel_...",
	"status": "rejeitado",
	"reason": "sombra",
	"editedGeometry": null,
	"originalGeometry": { "type": "Polygon", "coordinates": [] },
	"timestamp": "2026-04-27T00:00:00.000Z",
	"label": "rejeitado",
	"tipoBenfeitoria": "edificacao",
	"trainingEligible": false,
	"dataQualityScore": 40,
	"dataQualityFlags": ["motivo-curto"],
	"hardNegativeCategory": "sombra",
	"visualDescriptors": {
		"version": "vd_v1",
		"sampleCount": 500
	}
}
```

### 2) IndexedDB de diagnostico

Base: `vetorizador_diagnostic_archive_db` (v1).

Object stores:

- `entries` (`id = sessionId:seq`)
- `sessions` (`sessionId`)

Uso: exportacao de auditoria completa combinando buffer em memoria + archive persistido. O download serializa JSON em chunks e a escrita IPC/disco recebe as partes sem concatena-las em uma string integral. A sessao e o archive ainda ocupam memoria durante a montagem; copiar para clipboard continua usando `JSON.stringify` integral.

### 3) `localStorage`

Chaves principais:

- `vetorizador_app_boundary_v2`: snapshot local-only da APP (Area de Preservacao Permanente) nesta instalacao desktop.
- `vetorizador_app_boundary_v1`: chave legada — lida apenas para migracao automatica para `_v2`; pode ser removida apos migracao.
- `vetorizador_feature_flags_v1`: overrides de feature flags.
- `vetorizador_assist_telemetry_v1`: telemetria das decisoes do pipeline.
- `vetorizador_multiselect_hint_v1`: flag de exibicao unica da notificacao educativa de Shift multi-select.
- `vetorizador_hidden_roof_calibration_v1`: calibracao local auxiliar.

Schema base da camada de referencia (`app-boundary-manager.js`):

```json
{
	"geojson": {
		"type": "FeatureCollection",
		"features": []
	},
	"metadata": {
		"loadedAt": "2026-04-27T00:00:00.000Z",
		"fileName": "app.zip"
	}
}
```

Regra operacional do memorial SIGEF:

- para confrontacao e memorial descritivo, o app sempre processa 1 unico poligono por execucao;
- ao carregar novo shapefile de referencia, o anterior e substituido;
- se o ZIP contiver varios poligonos, todos permanecem no cache local da referencia;
- no momento da geracao, a escolha do poligono e obrigatoriamente explicita (clique no mapa e, em sobreposicao, modal de desambiguacao).

Fronteira de persistencia da APP:

- o cache e local ao desktop/instalacao; nao existe sincronizacao remota na operacao descrita aqui;
- runs e feedback operacional ficam em IndexedDB e nao sao armazenados na chave de APP;
- diagnosticos sao mantidos no archive local de sessao.

Schema base de telemetria operacional local (`registrarTelemetriaAssist`):

```json
{
	"runId": "run_...",
	"timestamp": "2026-04-27T00:00:00.000Z",
	"preset": "cobertura",
	"configBaseline": {},
	"configAplicada": {},
	"assistencia": {},
	"assistRunMeta": {},
	"totalFeaturesWasm": 12,
	"totalFeaturesFinal": 10,
	"geoPostprocess": {},
	"quality": { "highQ": 6, "medQ": 3, "lowQ": 1, "qualityIndex": 0.78 },
	"benchmark": null
}
```

Contrato detalhado de chaves: [../contratos/storage-keys.md](../contratos/storage-keys.md).

## Protocolos de dados do pipeline

### 1) Protocolo WASM

- Entrada: PNG em Base64 sem prefixo data URI.
- Saida: string JSON de `FeatureCollection` com `Polygon` de anel fechado.
- Coordenadas Rust atuais: `f64` absolutos `x/y` em pixel-space, sem normalizacao para `[0,1]`; `app.js` converte para lat/long.
- Properties: `None` no retorno Rust atual; propriedades de negocio/qualidade sao acrescentadas no frontend. Leitura de coordenadas normalizadas em JS e somente compatibilidade legada.

Contrato formal: [../contratos/wasm-contract.md](../contratos/wasm-contract.md).

### 2) Protocolo de API auxiliar local

- `POST /api/pdf-to-geojson` -> `FeatureCollection`
- `POST /api/shp-to-geojson` -> `FeatureCollection`
- `POST /api/sigef-imoveis` -> consulta/FeatureCollection SIGEF local
- `POST /api/desktop/assist-inference` -> assistencia local runtime-gated com fallback deterministico
- `GET /api/desktop/health` -> status local

Endpoints proxy do backend desktop (Node.js, sem restricoes CORS/CSP):

- `GET /api/proxy/nominatim-reverse?lat=&lon=` -> JSON Nominatim (geocodificacao reversa)
- `GET /api/proxy/nominatim-search?q=` -> JSON Nominatim (busca por endereco)
- `GET /api/proxy/sigef-geo?bbox=&startIndex=` -> pagina GeoJSON do WFS nacional SIGEF
- `GET /api/proxy/incra-wfs?uf=&bbox=&maxFeatures=` -> proxy legado XML WFS por UF
- `GET /api/proxy/sicar-wfs?...` -> WFS SICAR/CAR
- `GET /api/proxy/elevation?locations=lat,lon|lat,lon` -> JSON OpenTopoData SRTM 30m; a conversao EGM96 local gera altitude elipsoidal WGS84 aproximada para estimativas, nao levantamento certificado.

Regra do proxy de elevacao:

- o renderer Electron nao pode chamar `api.opentopodata.org` diretamente (sandbox + CSP);
- `sigef-memorial.js` roteia sempre para `/api/proxy/elevation` no backend desktop local;
- o parametro `locations` e validado contra injecao antes do repasse (aceita apenas digitos, ponto, virgula, pipe e sinal).

Contratos formais: [../contratos/api-schemas.md](../contratos/api-schemas.md).

### 3) Protocolo de exportacao

- GeoJSON: serializacao direta das features no mapa.
- Shapefile ZIP: `shpwrite.zip()` com tratamento de retorno Base64 via `atob()` antes de `Blob`.
- PDF (relatorio de intersecao com camada de referencia): gerado localmente.

Exportacoes SIGEF complementares:

- camada SIGEF: GeoJSON/SHP (todos os poligonos carregados ou apenas selecionados no mapa);
- imovel confrontado para memorial: SHP contendo o poligono de referencia com atributos sinteticos de confronto
	(vertices herdados do SIGEF, vertices novos a certificar, prefixo de novos vertices e resumo de cotas Z quando disponivel).

## Engenharia de presets

Presets visiveis na UI simplificada:

- `cobertura`
- `uso_solo`

Perfil tecnico de compatibilidade:

- `manual` (normalizado para `cobertura` quando aplicado via UI)

Documentacao separada por preset: [presets/README.md](presets/README.md).

## Governanca de mudanca

1. Tratar alteracao em schema (`runs`, `feedback`, camada de referencia, telemetria) como mudanca de contrato.
2. Preservar retrocompatibilidade de leitura local sempre que possivel.
3. Atualizar simultaneamente este documento e os contratos em `docs/contratos/` quando houver mudanca estrutural.
4. Nao introduzir dependencia de persistencia remota no fluxo desktop sem alterar explicitamente os requisitos.
