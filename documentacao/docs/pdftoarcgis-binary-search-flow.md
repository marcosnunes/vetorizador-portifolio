# Fluxo PDFtoArcGIS — árvore binária de busca

Revisão: 31/10/2026 · baseline 1.3.9. “ABB” é uma representação histórica
de decisões, não uma estrutura de busca binária implementada.
O frontend orquestra o OCR no runtime local compartilhado; o backend
PDFtoArcGIS faz parsing/normalização e não executa OCR produtivo.
Esta rota não usa obrigatoriamente o WASM de vetorização de imagens.

Este documento descreve o fluxo de decisão do módulo PDFtoArcGIS do Vetorizador em sua forma assistive-local atual: OCR no frontend, normalização/parsing determinístico no backend local e recuperação por IA assistiva disponível via `/api/desktop/assist-inference` quando o texto OCR precisa ser reforçado.

## Objetivo

O fluxo busca transformar um PDF com texto ou OCR em um anel de coordenadas reconhecíveis e, a partir disso, preparar o `GeoJSON Polygon` fechado esperado pelo restante do app.

## Estrutura de decisão

O fluxo principal pode ser modelado como uma árvore binária de busca de decisões:

```mermaid
flowchart TD
    A[PDF carregado] --> B[Extrair texto local]
    B --> C{Confiança de coordenadas alta?}
    C -- Sim --> D[OCR de reforço dispensado]
    C -- Não --> E[OCR de reforço ativado]
    D --> F[Parser/layout + fallback]
    E --> F
    F --> G{Existe rota de extração backend?}
    G -- Sim --> H[callWorkspaceAiExtractor]
    H --> H1[pdf-roi-ocr]
    H --> H2[pdf-matricula-coordinates]
    H --> H3[POST /api/pdf-to-geojson]
    G -- Não --> I[Fallback local]
    F --> J{Resultado válido?}
    J -- Sim --> K[applyExtractionGeoJsonResult]
    J -- Não --> L[Erro final]
    K --> M[GeoJSON + vertices exportáveis]
```

## Árvore binária de busca do fluxo

```text
                                   [Fluxo PDFtoArcGIS]
                                                        |
                                                        v
                           [Recebe arquivo PDF + arquivo arrayBuffer]
                                                        |
                                                        v
                ┌───────────────────────────────────────────────────┐
                │  [1] Extract PDF local text]                    │
                └───────────────────────────────────────────────────┘
                                |
                                v
                ┌───────────────────────────────────────────────────┐
                │  [2] `shouldRunOcrEnhancement(localText)`          │
                │        ├── Sim: OCR reforço ativado              │
                │        └── Não: OCR reforço dispensado          │
                └───────────────────────────────────────────────────┘
                                |
                    ┌───────────┴───────────┐
                    │                       │
                    v                       v
   [3a] Parser/layout fallback           [3b] OCR deterministic branch
      ├── tenta `runParserLayoutFallbackBranch`   ├── `runOcrEtlBranch`
      ├── tenta IA backend via `callWorkspaceAiExtractor` ├── normaliza OCR
      ├── faz retry com texto focado em coordenadas   └── escolhe resposta preferida
      └── tenta fallback local se houver sinal


   [3a.1] `callWorkspaceAiExtractor`
           ├── `askLocalAssistivePdfTask('pdf-roi-ocr', ...)`
           ├── `askLocalAssistivePdfTask('pdf-matricula-coordinates', ...)`
           └── POST JSON para `/api/pdf-to-geojson`

                ┌───────────────────────────────────────┐
                │  [4] branch de seleção                │
                └───────────────────────────────────────┘
                                |
                                v
                    [5] `applyExtractionGeoJsonResult(...)`
                                |
                                v
                    ┌────────────────────────────────┐
                   │  GeoJSON + vertices válidos?   │
                    ├── Sim → exibe revisão/export   │
                    └── Não → lança erro final      │
```

## Regra de ramificação

A lógica principal é uma decisão binária simples:

1. Se o texto local tem sinais verdadeiros de coordenadas, o OCR reforço é dispensado e o parser tenta percorrer o backend determinístico com IA assistiva.
2. Se o texto não tem sinais previsíveis ou o layout corrói o reconhecimento, o OCR reforço é ativado e as duas rotas são simultaneamente avaliadas (`Promise.allSettled`).
3. A rota com melhor score (`choosePreferredExtractionResult`) vence e o resultado passa ao `applyExtractionGeoJsonResult`.

## Conclusão

A árvore binária de busca do fluxo PDFtoArcGIS, no estado implementado, é otimizada para o uso de duas entradas discriminantes:

- `shouldRunOcrEnhancement(localText)`
- `choosePreferredExtractionResult(parserResult, ocrResult)`

Essas duas decisões controlam a ramificação entre OCR enriquecido e parser linear com fallback, enquanto a inferência IA local de assistência (`pdf-roi-ocr` e `pdf-matricula-coordinates`) fornece o contexto necessário para enriquecer a rota final de extração.

## Fluxo de SHP carregado

O mesmo módulo também aceita a analogia de uma árvore binária de busca para o caso em que o documento de entrada é um shapefile `.zip` e o fluxo continua no modo `shp-to-geojson`. Nesse caso a decisão principal não passa pelo OCR do PDF, mas pelo check de semântica do shapefile e pela presença de `vertices` legíveis no arquivo de entrada.

```text
                                  [Fluxo SHP carregado]
                                                       |
                                                       v
                               [Recebe arquivo SHP em .zip]
                                                       |
                                                       v
              ┌────────────────────────────────────────────────┐
              │ [1] `readShapefileArchive(file)`              │
              │      ├── escolhe camada principal             │
              │      └── lê `.prj`, `.shp`, `.dbf`          │
              └────────────────────────────────────────────────┘
                                                       |
                                                       v
              ┌────────────────────────────────────────────────┐
              │ [2] `hasPolygonGeometry(features)`           │
              │      ├── Sim → tenta normalizar ring         │
              │      └── Não → rejeita como shapefile inválido
              └────────────────────────────────────────────────┘
                                                       |
                            ┌──────────────────────┴──────────────────────┐
                            │                                             │
                            v                                             v
          [3a] CRS / origem explícita                 [3b] CRS / origem não explícita
              ├── `shpCrsKey` detectado                 ├── `detectCrsFromPrjOrVertices`
              ├── ajuste de re-projeção                └── fallback via CRS ativo
              └── coerção para `extractedCoordinates`

                            |
                            v
                 [4] `applyShapeGeoJsonResult(...)`
                            |
                            v
                 ┌────────────────────────────────────┐
                 │ geometria válida + vertices >= 3? │
                 ├── Sim → render de resultado        │
                 └── Não → aviso / erro de shape     │
```

Esse é o fluxo de forma binária, com a decisão de forma principal sendo:

1. o shapefile tem geometria de polígono e origem/CRS legível;
2. ou o arquivo é descartado como entrada insuficiente para o processo.

No mesmo padrão do fluxo PDF, o diagnóstico do sistema deve confirmar a presença de `vertices` e `ring` antes de liberar o resultado para revisão e exportação.
