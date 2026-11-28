# Licenças do Vetorizador

**Versão de engenharia declarada**: 1.4.8

**Revisão das referências de altitude**: 28/11/2026; a tabela histórica não substitui inventário por release.

## 1. Licença principal do projeto

O código-fonte principal do Vetorizador é distribuído sob a **licença MIT**.

```
MIT License

Copyright (c) 2026 Marcos Roberto Nunes Lindolpho

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

O texto completo está em `LICENSE` na raiz do repositório.

---

## 2. Núcleo de vetorização — `vetoriza/` (Rust/WASM)

O módulo `vetoriza/` está disponível sob **dupla licença MIT e Apache-2.0**, a critério do usuário.

- Texto da licença MIT: `vetoriza/LICENSE_MIT`
- Texto da licença Apache-2.0: `vetoriza/LICENSE_APACHE`

---

## 3. Componentes de terceiros

| Biblioteca | Versão utilizada | Licença | Uso no produto |
|---|---|---|---|
| [Leaflet](https://leafletjs.com/) | 1.x | BSD-2-Clause | Mapa interativo principal |
| [Leaflet.Draw](https://github.com/Leaflet/Leaflet.draw) | 1.x | MIT | Desenho de ROI no mapa |
| [geotiff.js](https://github.com/geotiffjs/geotiff.js) | 3.x | MIT | Leitura de ortofotos GeoTIFF locais |
| [proj4js](https://github.com/proj4js/proj4js) | 2.x | MIT | Reprojeção de coordenadas das ortofotos |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) (dados e tiles de referência) | — | ODbL (© OpenStreetMap contributors) | Mapa de referência, sem imagery; atribuição exibida no mapa. Os termos da política de uso de tiles devem ser conferidos na fonte antes de distribuição ampla. |
| [Grade EGM96 PROJ/NGA](https://cdn.proj.org/us_nga_README.txt) | EGM96 15 minutos | Domínio público, conforme documentação da fonte | Conversão aproximada para altitude elipsoidal; origem e limites devem acompanhar a distribuição. |
| [Turf.js](https://turfjs.org/) | 7.x | MIT | Operações geoespaciais (área, buffer, simplificação, união) |
| [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) | 2.10.0 | Apache-2.0 | OCR local compartilhado para Dividir, PDF_OCR e PDFtoArcGIS |
| [PDF.js](https://mozilla.github.io/pdf.js/) | 6.4.x (dependência npm) | Apache-2.0 | Renderização de PDF no browser |
| [shpjs](https://github.com/calvinmetcalf/shapefile-js) | 6.x | MIT | Leitura de Shapefile |
| [shp-write](https://github.com/mapbox/shp-write) | — | MIT | Exportação de Shapefile |
| [Electron](https://www.electronjs.org/) | 45.2.x | MIT | Runtime desktop para Windows |
| [electron-builder](https://www.electron.build/) | 26.x | MIT | Empacotamento Windows e distribuicao desempacotada para o fluxo MSIX |
| [Vite](https://vitejs.dev/) | 8.x | MIT | Bundler e servidor de desenvolvimento |
| [wasm-bindgen](https://github.com/rustwasm/wasm-bindgen) | — | MIT / Apache-2.0 | Bindings JavaScript ↔ WebAssembly |
| [wasm-pack](https://rustwasm.github.io/wasm-pack/) | — | MIT / Apache-2.0 | Build do módulo Rust para WASM |
| [pdf-lib](https://pdf-lib.js.org/) | — | MIT | Manipulação e geração de PDF (PDFSpliter) |
| [jsPDF](https://github.com/parallax/jsPDF) | — | MIT | Geracao de PDF (relatorio de intersecao com camada de referencia) |
| [pdf-merger-js](https://github.com/wojs/pdf-merger.js) | — | MIT | União de arquivos PDF (PDFSpliter) |
| [canvg](https://github.com/canvg/canvg) | 4.x | MIT | Renderização SVG em canvas |
| [ExcelJS](https://github.com/exceljs/exceljs) | 4.4.x | MIT | Planilhas de memorial e exportação |

---

## 4. Dependências de desenvolvimento

| Ferramenta | Licença | Uso |
|---|---|---|
| ESLint | MIT | Linting de código JavaScript |
| @eslint/js | MIT | Configuração ESLint |
| globals | MIT | Globals para configuração ESLint |
| png-to-ico | MIT | Geração de ícone para empacotamento desktop |
| PaddlePaddle | Apache-2.0 | Runtime CPU local do PaddleOCR |

---

## 5. Notas sobre redistribuição

Ao redistribuir o Vetorizador ou criar produtos derivados:

1. Mantenha o aviso de copyright e a licença MIT nas cópias do código-fonte principal.
2. Se redistributir o módulo `vetoriza/`, inclua os arquivos `LICENSE_MIT` e `LICENSE_APACHE` conforme a licença escolhida.
3. Respeite as licenças individuais de cada dependência de terceiros listadas acima.
4. O Vetorizador não fornece imagery. As ortofotos carregadas pelo usuário (de pastas locais ou de geoservers WMS informados por ele) são de sua responsabilidade: o usuário deve possuir os direitos de uso, processamento e eventual redistribuição dos vetores derivados.

## 6. Distribuição local de assets críticos

- O shell desktop publicado distribui localmente os assets críticos do frontend operacional.
- O runtime publicado não depende de CDN para carregar bibliotecas centrais do shell desktop.
- A obrigação de redistribuição de licenças permanece a mesma, mesmo quando os arquivos de terceiros são empacotados localmente no aplicativo.

---

*As faixas npm vêm de `package.json`; versões resolvidas estão em
`package-lock.json` e `api/package-lock.json`. Assets vendorizados e runtimes
Python têm inventário próprio e não são atualizados implicitamente por npm.
Consulte também `vetoriza/Cargo.toml`. Este inventário não constitui um SBOM
completo nem aprovação jurídica da redistribuição.*

## Servidores de imagem remotos (WMS, WMTS, ArcGIS, XYZ)

Ver as imagens no mapa é sempre permitido. A vetorização é controlada por `ortho-license.js`, que classifica o endereço do servidor:

- **Restrito** (vetorização bloqueada): Esri/ArcGIS Online/Wayback, Google, Bing, Mapbox, HERE, Apple, Maxar, Nearmap, Planet, EOX (CC BY-NC-SA) e tiles do OpenStreetMap.
- **Aberto** (liberado, mantendo a atribuição): USGS/USDA (domínio público), IGN França (Licence Ouverte 2.0) e PDOK Holanda (CC BY 4.0).

- **Desconhecido** (inclui servidores próprios): a vetorização exige que o usuário marque a confirmação de direito de uso comercial.

O painel genérico usa apenas a URL informada pelo usuário. Os dois mosaicos
do catálogo IAT / GeoPR são uma exceção no aplicativo: a vetorização não
exige confirmação, sem classificar a licença como aberta nem certificar
autorização de uso.

A lista é uma heurística por domínio, não substitui a leitura dos termos de cada provedor e não é aconselhamento jurídico.
