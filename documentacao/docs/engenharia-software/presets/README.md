# Engenharia de Presets do Vetorizador

## Objetivo

Documentar, por preset, o comportamento real do pipeline de vetorizacao no runtime atual: entradas, transformacoes, filtros, saida e pontos de calibracao.

## Escopo

- Extracao deterministica especifica por preset: WASM em `cobertura`, raster `classMap` em `uso_solo` e fallback por mascara/WASM somente em contingencia para este ultimo.
- Parametros base e regras por perfil vindos de `preset-manager.js`.
- Regras de filtro final e classificacao aplicadas em `app.js`.
- Classificacao/revisao manual pode alterar a classe em ambos os presets sem alterar a segmentacao geometrica.

## Presets documentados

- [cobertura.md](cobertura.md)
- [uso_solo.md](uso_solo.md)
- [manual.md](manual.md)

## Presets ativos na interface

- `cobertura`
- `uso_solo`

## Compatibilidade tecnica

- `manual` permanece suportado e e normalizado para `cobertura` quando acionado pela UI.
- No preset `uso_solo`, a classe tecnica `uso_solo_area_urbanizada` e exibida para o usuario como area antropizada.

## Convencoes

- Fonte canonica de parametros: `PRESET_DEFINITIONS`.
- Fonte canonica de guardrails e regras de converter: `PRESET_PIPELINE_RULES`.
- Fonte canonica de qualidade poligonal: `PRESET_POLY_QUALITY_DEFAULTS`.
- Presets visiveis em UI: `VISIBLE_PRESETS_UI`.

## Contratos relacionados

- Contrato de dados processados no pipeline: [../dados-processados-e-protocolos.md](../dados-processados-e-protocolos.md).
- Contrato WASM: [../../contratos/wasm-contract.md](../../contratos/wasm-contract.md).
- Chaves e schemas de persistencia local: [../../contratos/storage-keys.md](../../contratos/storage-keys.md).

