# Auditoria de Clustering DBSCAN

## Objetivo

Avaliar o filtro DBSCAN da vetorizacao a partir do diagnostico exportado por uma execucao real. A auditoria nao muda a vetorizacao: ela verifica se os pontos de entrada, a mascara filtrada e as metricas reportadas pelo pipeline sao coerentes e gera um relatorio JSON comparavel entre cenarios.

O pipeline assistive-local usa extracao base deterministica em WASM. A persistencia operacional permanece local-first: IndexedDB preserva continuidade e relatorios de execucao; localStorage mantem estado leve e telemetria.

## Coleta

1. Execute uma vetorizacao com clustering habilitado para cada imagem e ROI de referencia.
2. Exporte o diagnostico pela aplicacao e salve o JSON em `relatorio_Diagnostico/` ou `relatório_Diagnóstico/`.
3. Execute `npm run qa:clustering:audit` para auditar o diagnostico mais recente.
4. Para um arquivo especifico, execute `npm run qa:clustering:audit -- --diag=relatorio_Diagnostico/diag_EXEMPLO.json`. Nomes antigos `vetorizador-diagnostic-*.json` continuam aceitos.

O comando cria `qa-dbscan-audit-<timestamp>.json` no mesmo diretorio de diagnosticos.

## Gates Opcionais

Os limiares devem ser definidos depois de coletar uma baseline por preset e tipo de cena. O auditor nao inventa uma taxa universal de retencao, porque ROIs de agua, viario, cobertura e uso do solo possuem distribuicoes de borda diferentes.

```powershell
npm run qa:clustering:audit -- --require-valid-clusters --min-keep-rate=0.08 --max-duration-ms=1500
```

Use `--require-valid-clusters` em cenarios nos quais o resultado esperado possui objetos detectaveis. Use `--min-keep-rate` para detectar descarte excessivo apos estabelecer a baseline do cenario. Use `--max-duration-ms` para limitar regressao de desempenho na maquina de referencia.

## Criterios de Analise

- `point_accounting` garante que pontos de entrada sejam a soma de mantidos e removidos.
- `mask_output_matches_kept_points` garante que a mascara resultante contenha somente os pontos preservados.
- `otsu_input_matches_dbscan_input` confere que a entrada do DBSCAN e a saida binaria de Otsu.
- `valid_clusters_present`, `minimum_keep_rate` e `maximum_duration` so falham quando seus gates forem solicitados.

Registre para cada execucao: imagem/ROI, preset, densidade de borda, `eps`, `minPts`, `minClusterSize`, taxa de retencao, clusters validos, duracao e qualidade visual do GeoJSON `Polygon` com aneis fechados. Compare sempre a mesma ROI antes de aprovar mudancas em parametros ou no algoritmo.