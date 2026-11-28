# Vetorizador — ABB completo

Revisão: **31/10/2026 · versão 1.3.9**.

Este documento usa o nome histórico ABB para representar fluxos de decisão,
não uma estrutura de dados de busca binária implementada. A arquitetura é
assistiva-local: ortofotos usam base Rust/WASM e, em Uso do Solo, partição raster
por cor; PDFtoArcGIS usa OCR orquestrado no frontend e parsing determinístico
no backend; SHP usa leitura e normalização geoespacial. PDF/SHP não passam
obrigatoriamente pelo motor de vetorização de imagens.

## Visão lógica

```mermaid
flowchart TD
    A[Carrega arquivo e inicia processamento] --> B{Arquivo de entrada}
    B -- Ortofoto --> O[ROI e preprocessamento local]
    O --> P{Preset}
    P -- Cobertura --> W[Base WASM e filtros de edificacoes]
    W --> T[Recorte ROI e subtracao de sobreposicoes]
    P -- Uso do Solo --> R[Particao raster e vertices compartilhados]
    R --> Q[Verificacao de cobertura da ROI]
    T --> H[Validacao geometrica e revisao manual]
    Q --> H
    B -- PDF --> C[Fluxo PDF carregado]
    B -- SHP --> D[Fluxo SHP carregado]
    C --> E[OCR frontend/runtime local e parser backend]
    D --> F[SHPtoGeoJSON: leitura + CRS + ring]
    E --> G[Normalizacao para GeoJSON]
    F --> G
    G --> H
    H --> I[Exportação: SHP/CSV/GeoJSON/DOCX]
```

## ABB do fluxo PDF carregado

```text
                               [PDF carregado]
                                        |
                                        v
              ┌──────────────────────────────────────────────┐
              │  [1] OCR local no frontend + parsing local   │
              │      (`extractPdfTextLocally` / backend local) |
              └──────────────────────────────────────────────┘
                                        |
                                        v
       ┌────────────────────────────────────────────────────────┐
       │  [2] reforço assistivo local opcional                │
       │      ├── habilitado → melhora de contexto/coord.     │
       │      └── desabilitado → segue com parsing local      │
       └────────────────────────────────────────────────────────┘
                                        |
                  ┌─────────────────────┴─────────────────────┐
                  │                                           │
                  v                                           v
  [3a] Parser/layout branch                     [3b] Reforço assistivo local
  ├── `runParserLayoutFallbackBranch`           ├── `assist-inference` (opcional)
  ├── `buildBackendRetryTextCandidates`        ├── contexto + validação
  ├── normalização determinística              ├── fallback determinístico
  └── geometrias candidatas                   └── não substitui o parser determinístico
                  |
                  v
      [4] `choosePreferredExtractionResult`
                  |
                  v
             [5] `applyExtractionGeoJsonResult`
                  |
                  v
            [6] `displayResults()` + export
```

## ABB do fluxo SHP carregado

```text
                              [SHP carregado]
                                       |
                                       v
             ┌────────────────────────────────────────────────┐
             │ [1] `readShapefileArchive(file)`               │
             │     ├── carregar `.shp` / `.prj` / `.dbf`      │
             │     └── selecionar layer válido                │
             └────────────────────────────────────────────────┘
                                       |
                                       v
             ┌────────────────────────────────────────────────┐
             │ [2] `hasPolygonGeometry(features)`             │
             │     ├── Sim → normalizar ring                │
             │     └── Não → rejeição do arquivo           │
             └────────────────────────────────────────────────┘
                                       |
            ┌──────────────────────────────┴──────────────────────────────┐
            │                                                         │
            v                                                         v
   [3a] CRS explícito / fonte válida             [3b] CRS opcional / achado por heurística
   ├── aplica `shpCrsKey`                        ├── reprojecta ou usa CRS ativo
   └── produz `extractedCoordinates`            └── produz `extractedCoordinates`
            │                                                         │
            └──────────────────────────────┴──────────────────────────────┘
                                       |
                                       v
                     [4] `applyShapeGeoJsonResult` / resultado final
                                       |
                                       v
                      [5] revisão, GeoJSON e exportação
```

## ABB do motor assistivo local

```text
                        [Runtime assistivo local]
                                  |
                                  v
              ┌────────────────────────────────────────────┐
              │  `askLocalAssistivePdfTask(task, text)`    │
              │      (apenas quando habilitado)             │
              └────────────────────────────────────────────┘
                                  |
                  ┌───────────────────┴───────────────────┐
                  │                                       │
                  v                                       v
  `pdf-roi-ocr`                             `pdf-matricula-coordinates`
  ├── reforça OCR/texto                    ├── filtra linhas coordenáveis
  ├── valida contexto de parsing           ├── produz candidatos de apoio
  └── usa fallback determinístico          └── não substitui o parser determinístico
                                  |
                                  v
                     [POST /api/desktop/assist-inference]
```

## ABB do pipeline de foco operacional

```text
                               [Operação do usuário]
                                        |
                                        v
              [Selecionar arquivo PDF/SHP]
                                        |
                                        v
             [Coletar texto OCR / shapefile]
                                        |
                                        v
        [Selecionar branch de extração]
                    ├── PDF → OCR local + parser + reforço assistivo opcional
                    └── SHP → CRS/ring/geometry
                                        |
                                        v
              [Normalizar GeoJSON pela rota PDF ou SHP]
                                        |
                                        v
                [Validação / inspeção / export]
```

## Regras de persistência e arquitetura

O produto mantém o fluxo de persistência local e assistivo-local, com arquitetura local-first:

- OCR e parsing suportados localmente no frontend/backend desktop.
- Assistiva local por `desktop/app-server.cjs` em `/api/desktop/assist-inference`, apenas como reforço opcional quando habilitada.
- Persistência operacional local via IndexedDB e localStorage.
- Extração de geometria na forma de `GeoJSON Polygon` com anel fechado, como contrato de saída do núcleo determinístico do pipeline.
- Furos e todas as partes resultantes de recorte/diferença permanecem na saída
  operacional. União de manchas distantes exige ação manual explícita.
- Cobertura não preenche espaços entre edificações. Falha da correção final
  informa o operador e mantém as geometrias originais, sem aplicar lote parcial.
- Uso do Solo preserva a partição raster e verifica cobertura final da ROI;
  não passa pelos filtros de tamanho de edificações.

## Fechamento de qualidade

As amostras do ciclo tiveram aprovação visual e verificação topológica, não
aprovação integral do benchmark. O usuário aceita revisão de contornos/classes
e desenho complementar para trabalho em escritório nos dois presets.
Calibração estrita de Uso do Solo e referências reais de acurácia permanecem
pendentes. Evidências e limites estão no
[painel de métricas](engenharia-software/metricas-de-software.md).

## Conclusão

A árvore binária de busca completa do Vetorizador é a composição de três decisões centrais:

1. o arquivo de entrada é PDF ou SHP;
2. o texto ou o shapefile possui sinais coordenáveis suficientes para seguir a rota principal;
3. cada origem mantém sua rota determinística: WASM/raster para imagem,
   parsing para PDF e normalização para SHP; assistência local não autoriza
   substituir validação geométrica ou revisão profissional.

A lógica inteira permanece compatível com a abordagem local-first do projeto: usar OCR frontend, parsing local, reforço assistivo opcional e fallback geométrico determinístico para garantir continuidade de operação mesmo com ruído de entrada.
