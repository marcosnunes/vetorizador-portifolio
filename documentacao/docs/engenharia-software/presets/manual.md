# Preset manual

## Perfil

- Nome tecnico: `manual`
- Nome de exibicao: nao aplicavel (perfil tecnico de compatibilidade)
- Visibilidade na UI simplificada: oculto
- Papel principal: manter retrocompatibilidade para fluxos sem preset explicito

## Parametros base

- Nao possui entrada dedicada em `PRESET_DEFINITIONS`.
- Na UI simplificada, e normalizado para `cobertura` via `resolverPresetParaUi`.
- Em runtime, o comportamento depende do estado corrente de `CONFIG` e dos guardrails de `manual`.

## Guardrails de aceitacao

`manual` nao possui entrada propria em `PRESET_DEFINITIONS` nem `PRESET_PIPELINE_RULES`. Quando o perfil e normalizado para a UI, usa `cobertura`; fora desse caminho, o comportamento depende do `CONFIG` corrente e dos fallbacks ativos. Nao tratar valores de guardrail de Cobertura como uma configuracao independente de `manual`.

## Fluxo algoritmico no runtime

1. O pipeline segue o fluxo geral de vetorizacao.
2. Sem preset explicito valido, o sistema aplica comportamento seguro de compatibilidade.
3. Classificacao sem IA para `manual` segue heuristicas de cobertura quando necessario.
4. Regras de filtro priorizam estabilidade e reducao de falso positivo.

O perfil tecnico `manual` nao e o mesmo que o fluxo de desenho e edicao manual de poligonos. Na edicao manual, a classificacao e a confirmacao de geometria atualizam a UI antes da captura de imagem e do registro de feedback, que sao agendados depois. A exclusao busca novamente a feicao pelo ID apos a confirmacao, remove layers aninhadas e limpa a selecao; a conversao de edicao preserva holes e o cancelamento restaura a geometria original.

## Dados de entrada e saida

Entradas principais:

- ROI raster e mascara de selecao.
- Parametros correntes em `CONFIG` no momento da execucao.

Saida principal:

- `FeatureCollection` GeoJSON com propriedades padrao de qualidade e rastreabilidade.
- Classe final pode permanecer conservadora quando nao ha sinal forte de outro preset.

## Observacoes de engenharia

- Deve permanecer estavel para evitar regressao em rotas legadas.
- Nao deve ser promovido como preset principal para usuario final na UI simplificada.
- Testes interativos ponta a ponta do fluxo manual nao foram realizados neste ciclo; o comportamento documentado descreve o codigo implementado, nao uma certificacao manual de UX.
