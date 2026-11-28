# Contratos HTTP locais e bridge desktop

> Fechamento documental: 31/10/2026 — produto 1.3.9; versão declarada do pacote AppX: 1.3.9.0.
>
> Os contratos abaixo foram conferidos nos handlers de `api/`, em `desktop/app-server.cjs` e no preload. Exemplos representam formatos aceitos/retornados; não criam rotas ou campos não implementados.
>
> Versão declarada atual: 1.4.8 / manifesto 1.4.8.0. O pacote MSIX 1.4.8 foi gerado para submissão, mas o fechamento histórico não constitui homologação da versão atual; consulte os trechos atualizados de SIGEF e elevação abaixo.

## Endpoints HTTP do servidor desktop

O servidor embarcado é servido por `desktop/app-server.cjs` em loopback. As rotas API passam pelas validações locais de origem e metadados de requisição.

### `POST /api/pdf-to-geojson`

O OCR é executado e orquestrado no frontend por runtime local PaddleOCR. O backend recebe o texto OCR e executa parsing, normalização e inferência determinísticos de coordenadas; não recebe PDF para OCR produtivo. Um runtime assistivo local opcional pode contribuir candidatos, mas não substitui o parser e as verificações determinísticas.

Request JSON efetivamente lido:

```json
{
  "fileName": "memorial.pdf",
  "ocrText": "texto OCR produzido no frontend",
  "rawText": "texto OCR original, quando disponível",
  "patternHint": "memorial-azimuth-distance",
  "flowMode": "auto",
  "totalPagesHint": 4
}
```

`ocrText` ou `rawText` deve conter texto. `patternHint`, `fileName` e `totalPagesHint` são opcionais; `flowMode` admite `auto`, `ocr` ou `no-ocr` e valores desconhecidos são normalizados para `auto`. O endpoint rejeita corpo `application/pdf` e requisição sem texto OCR.

Resposta de sucesso: objeto com `success: true`, `geojson` (`FeatureCollection` com polígono de anel fechado) e metadados do resultado, que podem incluir `projectionKey`, `geometryMode`, `sourcePattern`, `warnings`, `pagesAnalyzed`, `pageNumbers`, `pagesRequestedHint`, `usedPagedFallback`, `textSourceUsed`, `expectedVertices`, `extractedVertices`, `extractionScore`, `extractionConfidence` e `extractionMethod`. Campos opcionais dependem do ramo de parsing selecionado.

Erros observados: `400` para método/corpo/texto inválido, `405` para método não permitido, `422` para falha de extração não transitória e `502` para falha transitória. O endpoint `GET /api/pdf-to-geojson/health` retorna status do conversor embarcado.

### `POST /api/shp-to-geojson`

Request JSON:

```json
{
  "zipBase64": "UEsDB...",
  "fileName": "camada.zip"
}
```

`zipBase64` é obrigatório; `fileName` é opcional e assume `arquivo.zip` por padrão.

Resposta de sucesso:

```json
{
  "success": true,
  "fileName": "camada.zip",
  "totalFeatures": 12,
  "geojson": {
    "type": "FeatureCollection",
    "features": []
  }
}
```

O handler retorna `400` para ZIP ausente/inválido, `422` quando não há feições válidas, `500` em falha de conversão e `405` para método não permitido. Não há contrato de health para esta rota.

### `POST /api/sigef-imoveis`

A consulta usa a fonte WFS configurada no ambiente local. A requisição recebe a geometria da ROI (Feature, FeatureCollection — primeira feição — ou geometria Polygon/MultiPolygon) e deriva seu bbox. Não recebe `uf`, `bbox` nem `maxFeatures` como campos de request.

```json
{
  "roiGeoJSON": {
    "type": "Polygon",
    "coordinates": [[[0, 0], [1, 0], [1, 1], [0, 0]]]
  }
}
```

Resposta de sucesso:

```json
{
  "success": true,
  "totalFeatures": 1,
  "provider": {
    "type": "wfs",
    "url": "URL configurada",
    "layer": "camada configurada",
    "version": "2.0.0",
    "srsName": "EPSG:4326"
  },
  "query": {
    "bbox": {
      "minX": 0,
      "minY": 0,
      "maxX": 1,
      "maxY": 1
    },
    "bboxCrs": "EPSG:4326"
  },
  "geojson": {
    "type": "FeatureCollection",
    "features": []
  }
}
```

O health `GET /api/sigef-imoveis/health` informa se URL/camada estão configuradas; não prova conectividade ou êxito de consulta WFS. Erros de request, configuração, rede ou resposta WFS retornam `success: false` e uma mensagem de erro.

### `POST /api/desktop/assist-inference`

Request JSON:

```json
{
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[0, 0], [1, 0], [1, 1], [0, 0]]]
      },
      "properties": {}
    }
  ],
  "config": {
    "presetProfile": "cobertura"
  },
  "context": {
    "runId": "run-123",
    "stage": "phase4_auto_inferencia"
  }
}
```

`features` aceita array de feições ou objeto com array `features`; geometrias reconhecidas incluem Polygon, MultiPolygon, Point e MultiPoint. `config` e `context` são opcionais. A tarefa é determinada pelo conteúdo/configuração, e a resposta contém campos específicos do task (por exemplo, candidatos de texto/coordenada ou feições); portanto, não há um único schema fixo de payload de resposta para todos os tasks. Respostas bem-sucedidas incluem os metadados do runtime local e os resultados da tarefa; JSON inválido retorna `400`, método não permitido retorna `405`.

O health `GET /api/desktop/health` retorna `{"ok":true,"service":"vetorizador-desktop"}`.

### Proxies desktop ativos

Rotas GET implementadas para contornar CORS/CSP do renderer:

- `/api/proxy/nominatim-reverse` — `lat`, `lon`.
- `/api/proxy/nominatim-search` — `q`, opcional `limit`.
- `/api/proxy/incra-wfs` — `uf`, `bbox`, opcionais `maxFeatures`, `tema`/`layer`.
- `/api/proxy/sigef-geo` — `bbox` (longitude/latitude em EPSG:4326) e `startIndex` opcional; retorna uma página GeoJSON de até 500 parcelas SIGEF do Geoportal INCRA.
- `/api/proxy/sicar-wfs` — `uf`, `bbox`, opcionais `maxFeatures`, `srsname`.
- `/api/proxy/elevation` — `locations`.

Cada rota aplica validação própria e repassa a consulta à fonte externa correspondente; dependem de conectividade. Este documento não atribui semântica adicional ou garantia de resposta além da implementação.

## IPC do preload para exportação de diagnóstico

Estas interfaces são canais IPC locais, não endpoints HTTP. O renderer acessa somente a bridge exposta como `window.__vetorizadorBridge`.

| Bridge | Canal IPC | Entrada efetiva | Retorno |
|---|---|---|---|
| `diagnostic.log(payload)` | `diagnostic-log` | Objeto com `level`, `category`, `message` e, opcionalmente, `data` | `{ ok: true }` ao registrar; `{ ok: false }` em erro |
| `diagnostic.saveExport(content, meta)` | `diagnostic-save-export` | String não vazia ou array não vazio de strings; o preload preserva array de chunks. `meta` é encaminhado, mas não determina o conteúdo gravado. | `{ ok: true, filePath }` ou `{ ok: false, reason: "write_failed" }` |
| `clipboard.writeText(text)` | `clipboard-write` | Texto convertido para string | Sem payload de retorno documentado |

O handler de exportação grava cada string sequencialmente em `userData/logs/diagnostic-export-<timestamp>.json`, sem concatenar as partes numa única string e sem truncamento intencional. Isso não é streaming ponta a ponta: o renderer monta os chunks e o array completo é enviado pelo IPC, permanecendo sujeito a consumo de memória. A exportação também disponibiliza um Blob para download. Já a cópia do diagnóstico para clipboard continua serializando o objeto completo com `JSON.stringify`.

## Referência de health checks

- `GET /api/pdf-to-geojson/health`
- `GET /api/sigef-imoveis/health`
- `GET /api/desktop/health`

O estado `ok` do health check confirma resposta local, não disponibilidade de serviços externos.
