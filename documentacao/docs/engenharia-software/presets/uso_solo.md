# Preset uso_solo

## Perfil

- Nome tecnico: `uso_solo`
- Nome de exibicao: `Uso do Solo`
- Visibilidade na UI simplificada: visivel
- Alvo principal: manchas cartograficas de ocupacao/cobertura do solo

## Parametros base

- `edgeThreshold`: 56
- `morphologySize`: 8
- `minArea`: 70.0
- `simplification`: 0.000036
- `contrastBoost`: 1.18
- `minQualityScore`: 27
- `mergeDistance`: 6.5
- `clusteringEnabled`: true
- `clusterEps`: 3.2
- `clusterMinPts`: 5
- `minClusterSize`: 48

## Guardrails de aceitacao

### Compactness

- `guardrailMin`: 0.08
- `rescueMin`: 0.06
- `rescueMinArea`: 30
- `rescueMinScore`: 18

### Converter

- `areaRelaxedFactor`: 0.62
- `scoreRelaxedDelta`: 22
- `scoreRelaxedFloor`: 14
- `emergencyCompactnessMin`: 0.08
- `relaxedCompactnessMin`: 0.12
- `globalCompactnessMin`: 0.09

## Defaults de qualidade poligonal

- `morphOpenEnabled`: true
- `connectedComponentEnabled`: false
- `orthogonalSnapAngle`: 0
- `rectangularizationRelaxed`: true

## Fluxo algoritmico no runtime

1. ROI e mascara de selecao sao capturadas.
2. O caminho principal segmenta toda a ROI no raster `classMap`, com classificacao de cor HSL/ExG e paleta de referencia; a rota nao depende do tamanho da ROI.
3. O mapa de classes e suavizado. A reclassificacao local de ruido altera rotulos sem apagar celulas, preservando a cobertura do raster.
4. Contornos dirigidos com 4-conectividade geram GeoJSON `Polygon`, mantem rings internos (holes) e resolvem contatos diagonais sem unir as regioes pela diagonal.
5. A suavizacao move vertices compartilhados uma unica vez, mantendo junctions e vertices na borda da ROI fixos para evitar fendas entre features.
6. O fluxo raster nao aplica filtros de edificacao, inferencia geometrica, fusao multi-perfil nem pos-processamento geometrico destrutivo.
7. A verificacao de cobertura final mede residuos e preenche somente lacunas residuais do raster dentro da ROI; nao preenche terreno nem cria classe a partir de uma mascara agregada.
8. A rota por mascara/WASM permanece como fallback de contingencia (erro ou resultado vazio), nao como preferencia para ROIs pequenas.
9. A classificacao automatica sem IA atribui rotulos assistivos por feature; a revisao e reclassificacao semantica manual continuam permitidas sem alterar a segmentacao espacial.

## Garantias operacionais do preset

- O raster `classMap` e a fonte geometrica principal para toda a ROI; a segmentacao aprovada visualmente fica congelada neste ciclo.
- Contornos dirigidos preservam holes e evitam unir componentes que apenas se tocam diagonalmente.
- A reclassificacao de ruido nao apaga celulas; a cobertura espacial permanece verificavel ao final.
- Suavizacao de vertices compartilhados preserva fronteiras comuns, junctions e borda da ROI.
- Nao existe consolidacao final automatica por classe nem mascara agregada dedicada para floresta no caminho raster.
- A reclassificacao semantica manual pode ser feita nos dois presets; ela nao implica alteracao da segmentacao geometrica.
- A rota por mascara/WASM e fallback, e o caminho raster evita filtros e pos-processamentos destrutivos de edificacoes.

## Metas de qualidade e nao-regressao

- cobertura da ROI: verificar o resultado final e preencher apenas residuos dentro da ROI, preservando a atribuicao raster;
- sobreposicao: medir a geometria exportada, sem inferir cobertura/overlap por bounding boxes;
- fidelidade: avaliar contornos e classes em revisao visual e contra referencia rotulada; metricas heuristicas nao equivalem a acuracia semantica;
- congelamento: nao alterar a segmentacao aprovada por perseguicao de thresholds de QA sem referencia real revisada.

## Classificacao semantica e revisao

A atribuicao automatica de classe e assistiva e pode ser revista manualmente. A geometria raster nao consolida automaticamente areas da mesma classe, nao funde manchas distantes e nao usa mascara agregada de `silvicultura` para fechar ou expandir a floresta.

## Classes de saida esperadas

- `uso_solo_area_umida`
- `uso_solo_silvicultura`
- `uso_solo_pastagem`
- `uso_solo_area_urbanizada` (rotulo exibido: area antropizada)
- `uso_solo_solo_exposto`
- `uso_solo_agricultura`

## Dados de entrada e saida

Entradas principais:

- ROI original em cor (antes de boost de contraste) para classificacao de cluster.
- ROI preprocessada/contexto de cor utilizado pelo `classMap` e pelos guardrails de execucao.
- Mascara geoespacial da selecao.

Saida principal:

- `FeatureCollection` GeoJSON com manchas por classe de uso do solo.
- Propriedades por feature: `tipo_benfeitoria`, `confidence_score`, `quality`, `area_m2`, `compactness`, `water_ratio`, `vegetation_ratio`.
- Anel externo fechado e rings internos preservados; coordenadas da rota raster usam precisao topologica de 12 casas decimais.
- O fallback de normalizacao topologica generica conserva a grade de 9 casas decimais.

## Evidencia do ciclo 31/10/2026 (v1.3.9)

Execucao `run_1793465688203_ai58f7`: 180 poligonos; cobertura medida de `0.9999999991385117`; sobreposicao de `1.741706e-10 m²`; zero geometrias invalidas e zero kinks. O usuario aprovou visualmente o resultado. O modo estrito de QA ainda falha em 3 de 17 verificacoes de confianca/fragmentacao/qualidade alta. Essa execucao nao e benchmark com ground truth nem aprovacao integral.

## Pontos de tuning prioritarios

- Preservar a segmentacao aprovada; eventual ajuste semantico deve ser avaliado contra referencia real e sem remover celulas do raster.
- Revisar metricas de confianca/fragmentacao sem trata-las como prova de acuracia semantica.
