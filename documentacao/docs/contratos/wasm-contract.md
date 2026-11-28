# Contrato WASM — vetorizar_imagem

> Fechamento documental: 31/10/2026 — produto 1.3.9; versão declarada do pacote AppX: 1.3.9.0.

Este documento descreve o contrato formal da função WASM exposta pelo módulo Rust (`vetoriza/src/lib.rs`).

---

## Função exportada

```
vetorizar_imagem(base64_img: string) -> string
```

### Entrada

| Campo | Tipo | Descrição |
|---|---|---|
| `base64_img` | `string` | Bytes da imagem em Base64 padrão, sem prefixo de data URL. O frontend normalmente envia PNG pré-processado, mas o Rust aceita formatos decodificáveis habilitados em `Cargo.toml` (PNG, JPEG, WebP, TIFF e GIF). `to_luma8()` converte a imagem para luminância e descarta alpha; escala de cinza prévia e ausência de alpha não são exigências rígidas de entrada. |

### Saída

String JSON. Em caso de sucesso, retorna uma `FeatureCollection` GeoJSON no formato:

```json
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[10, 20], [30, 20], [30, 40], [10, 40], [10, 20]]]
      },
      "properties": null
    }
  ]
}
```

**Invariantes garantidos pelo WASM:**
- Cada `Polygon` tem exatamente um anel externo (sem furos).
- O anel é fechado: o último ponto é igual ao primeiro.
- Coordenadas `[x, y]` em pixel-space absoluto da imagem, expressas como `f64`: `regularize_contour` converte diretamente `p.x` e `p.y`, sem dividir pela largura/altura. Não são coordenadas normalizadas nem longitude/latitude.
- `properties: None` no Rust é serializado como `properties: null`; propriedades operacionais são acrescentadas pelo JavaScript.

A conversão geográfica ocorre posteriormente em `app.js`, usando dimensões da imagem, offsets e bounds do mapa. O pipeline JavaScript mantém compatibilidade com coordenadas normalizadas legadas, mas isso não descreve a saída do Rust atual. A estrutura GeoJSON intermediária em pixels não deve ser confundida com a exportação GIS já georreferenciada.

Esses invariantes descrevem a saída direta de `vetorizar_imagem`, não todas as geometrias finais de cada preset. Pós-processamento e segmentação podem produzir partes ou anéis internos, que devem permanecer válidos e fechados na saída/exportação.

Em falhas de decodificação, o Rust atual retorna texto simples: `Erro ao decodificar base64` ou `Erro ao carregar imagem`, não um objeto JSON com chave `error`. O consumidor deve distinguir esses retornos da `FeatureCollection` JSON de sucesso.

---

## Inicialização

O binding WASM é carregado via `wasm-pack --target no-modules`. O bootstrap em `index.html`:

```html
<script src="vetoriza/pkg/vetoriza.js"></script>
```

Em `app.js`, `inicializarWasm()` chama `wasm_bindgen(wasmUrl)` e extrai `vetorizar_imagem`:

```js
await wasm_bindgen(wasmUrl);
vetorizar_imagem = wasm_bindgen.vetorizar_imagem;
```

---

## Parâmetros de controle (via CONFIG)

O WASM recebe apenas a imagem Base64, não o objeto `CONFIG`. Os controles JavaScript alteram a imagem de entrada ou o processamento ao redor da chamada:

| Parâmetro CONFIG | Responsabilidade no pipeline JavaScript |
|---|---|
| `edgeThreshold` | Piso do detector de borda Sobel/Otsu |
| `morphologySize` | Tamanho do kernel de morfologia (closing) |
| `minArea` | Guardrail de área no pipeline JS; não substitui o piso fixo de 9 pixels² em `regularize_contour` |
| `simplification` | Simplificação no pipeline JS; o Rust calcula sua tolerância internamente |
| `contrastBoost` | Fator de amplificação de contraste pré-processamento |
| `clusterEps`, `clusterMinPts`, `minClusterSize` | Parâmetros do DBSCAN opcional no pré-processamento JS |

Internamente, o Rust converte para luminância, aplica limiar binário fixo de 128 e extrai/regulariza contornos; estes parâmetros internos não são argumentos da função exportada.

---

## Invariante de integridade

O WASM é a **fonte base determinística de extração geométrica geral**. A arquitetura do produto é assistiva-local: o operador pode revisar, corrigir e complementar resultados manualmente; o sistema não promete autonomia total.

## Pipeline raster de `uso_solo`

Para `uso_solo`, a segmentação raster por cor é a fonte geométrica principal para qualquer tamanho de ROI; o resultado direto do WASM não é a base de segmentação temática desse preset. O mapa raster é convertido em contornos direcionados com conectividade de 4 vizinhos, preservando furos e separando contatos somente diagonais. O tratamento de ruído reclassifica células para classes vizinhas em vez de apagar geometrias. A suavização move vértices compartilhados uma única vez e mantém junções e limites do quadro.

Este fluxo não aplica filtros de edifícios, inferência assistiva de geometria, fusão multiperfil ou pós-processamento destrutivo. Não consolida a saída final por classe nem rasteriza novamente/funde as máscaras finais; a revisão de classe permanece possível sem perder os polígonos espaciais. A cobertura da ROI é medida e apenas lacunas residuais podem ser preenchidas neste fluxo. O resultado observado no run `run_1793465688203_ai58f7` teve 180 polígonos, cobertura `0.9999999991385117`, sobreposição `1.741706e-10 m²` e zero inválidos/kinks. Foi aprovado visualmente; os alvos heurísticos de confiança, fragmentação e proporção de qualidade alta não foram integralmente aprovados, e não há benchmark real que demonstre acurácia semântica.

## Correção topológica de `cobertura`

O estágio final de `cobertura` recorta à ROI e elimina sobreposição usando prioridade estável de confiança e diferenças geométricas; preserva furos, partes, ordem e propriedades e recalcula métricas. O recorte usa precisão de 12 casas decimais, com grade de 9 casas como fallback da operação geométrica quando aplicável. Geometrias degeneradas são limpas com grade 12 e `cleanCoords`; `buffer(0)` é uma recuperação condicionada a delta simétrico finito de área <= `1e-6 m²`, seguida por verificação de validade e kinks. Se a operação falhar ou exceder a tolerância, a UI é notificada e as feições originais são mantidas. A etapa não preenche a ROI.

No run `run_1793467145186_c2714a`, a correção passou de 132 para 134 feições por dividir uma geometria, removeu `109.15199579 m²` de sobreposição e levou `176.8 ms`. A exportação final observada contém 134 polígonos válidos, anéis fechados, zero kinks, sobreposição `4.8678757897e-9 m²`, área fora da ROI `1.67875284e-11 m²`, e 104 feições de qualidade alta, 28 média e 2 baixa. São medições daquela execução, não uma garantia geral de acurácia.

As fixtures de `npm run qa:cobertura:topology` exercitam o Turf distribuído em `vendor/turf`; `npm run qa:uso-solo:topology` e `npm run qa:geo-postprocess:nms` também foram registrados como aprovados. A validação E2E manual interativa permanece pendente.
