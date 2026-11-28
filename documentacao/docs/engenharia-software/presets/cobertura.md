# Preset cobertura

## Perfil

- Nome tecnico: `cobertura`
- Nome de exibicao: `Cobertura Fiel (Alta Geometria)`
- Visibilidade na UI simplificada: visivel
- Alvo principal: telhados e estruturas densas com contornos fechados

## Parametros base

- `edgeThreshold`: 65
- `morphologySize`: 3
- `minArea`: 14.0
- `simplification`: 0.000006
- `contrastBoost`: 1.4
- `minQualityScore`: 34
- `mergeDistance`: 2.0
- `clusteringEnabled`: true
- `clusterEps`: 1.8
- `clusterMinPts`: 4
- `minClusterSize`: 20

## Guardrails de aceitacao

### Compactness

- `guardrailMin`: 0.10
- `rescueMin`: 0.08
- `rescueMinArea`: 8
- `rescueMinScore`: 30

### Converter

- `areaRelaxedFactor`: 0.45
- `scoreRelaxedDelta`: 18
- `scoreRelaxedFloor`: 18
- `emergencyCompactnessMin`: 0.10
- `relaxedCompactnessMin`: 0.16
- `globalCompactnessMin`: 0.12

## Defaults de qualidade poligonal

- `morphOpenEnabled`: true
- `connectedComponentEnabled`: false
- `orthogonalSnapAngle`: 0
- `rectangularizationRelaxed`: false

## Fluxo algoritmico no runtime

1. ROI e mascara de selecao sao capturadas no mapa.
2. Preprocessamento aplica contraste, Sobel, Otsu e morfologia.
3. WASM extrai geometrias candidatas em pixel-space.
4. `converterPixelsParaLatLng` aplica recorte espacial, score e filtros de area/compactness.
5. `filtrarEscalaMinimaEdificacao` remove estruturas abaixo da escala minima esperada para cobertura.
6. `aplicarClassificacaoAutomaticaSemIa` define `tipo_benfeitoria = edificacao`.
7. `corrigirTopologiaCobertura` recorta as deteccoes para a ROI, ordena os candidatos por `confidence_score` decrescente com desempate estavel e subtrai a area ja ocupada por candidatos prioritarios.
8. Resultados `MultiPolygon` sao divididos em todas as partes `Polygon`; rings internos, properties e ordem de origem sao preservados, e as metricas/IDs finais sao recalculados.
9. A correcao nao cria deteccoes, nao preenche terreno e nao altera a segmentacao. Se a validacao falhar, o resultado original e mantido atomicamente, com diagnostico e aviso ao operador.

Precisao e validacao da etapa topologica:

- clip e `cleanCoords` usam grade de 12 casas decimais; a normalizacao topologica generica de fallback mantem grade de 9 casas;
- um `buffer(0)` so e tentado apos kink e so e aceito se a diferenca simetrica do footprint for finita e menor ou igual a `1e-6 m²`;
- a geometria e validada com `turf.booleanValid` e `turf.kinks`;
- falha topologica nao e silenciosamente convertida em sucesso nem em geometria parcialmente aplicada.

## Dados de entrada e saida

Entradas principais:

- ROI raster em canvas.
- Mascara poligonal da selecao.
- Parametros ativos de `CONFIG` para cobertura.

Saida principal:

- `FeatureCollection` GeoJSON com `Polygon` fechados.
- Propriedades por feature: `id`, `area_m2`, `confidence_score`, `compactness`, `quality`, `tipo_benfeitoria`, `run_id`.

## Evidencia do ciclo 31/10/2026 (v1.3.9)

Na execucao real `run_1793467145186_c2714a`, a etapa recebeu 132 features e exportou 134. O aumento representa divisao de partes resultantes da remocao de sobreposicao, nao novas deteccoes. A correcao removeu `109.15199579 m²` de sobreposicao, reparou uma geometria e levou 176.8 ms; o tempo total da execucao foi 14,280.1 ms, com WASM em 87.8 ms.

No GeoJSON exportado: 134 features, area somada de `7,525.24354 m²`, 104 de qualidade alta, 28 media e 2 baixa; sobreposicao residual `4.8678757897e-9 m²`, area fora da ROI `1.67875284e-11 m²`, zero invalidas, zero kinks e zero rings abertos. E uma verificacao de execucao real, nao benchmark com ground truth nem certificacao de acuracia.

## Pontos de tuning prioritarios

- Manter separadas a deteccao base e a correcao topologica final; nao interpretar parts adicionais como novas deteccoes.
- Validar qualquer alteracao contra cobertura do footprint, sobreposicao real de poligonos e invalidade/kinks; nao usar bounding boxes como medida de overlap.
- Ajustar parametros de segmentacao somente com referencia revisada e protocolo comparavel.
