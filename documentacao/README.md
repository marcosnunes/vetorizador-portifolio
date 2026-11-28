# Vetorizador | Plataforma Comercial de Vetorização Geoespacial e Documental

![Status](https://img.shields.io/badge/status-Em%20Produ%C3%A7%C3%A3o-green.svg)
![Plataforma](https://img.shields.io/badge/plataforma-Desktop%20Windows-blue.svg)
![Segmento](https://img.shields.io/badge/segmento-Geotecnologia%20%26%20Documentos-orange.svg)

O Vetorizador é uma plataforma para equipes que precisam transformar imagem, mapa, memorial e PDF técnico em resultado operacional com mais velocidade, padronização e controle.

## Na Microsoft Store

![Certificação](https://img.shields.io/badge/certifica%C3%A7%C3%A3o-Aguardando%20envio-yellow.svg)
![Versão de engenharia](https://img.shields.io/badge/engenharia-1.4.8-orange.svg)

<p><a href="https://apps.microsoft.com/detail/9N5XPHPBCLB4" target="_blank" rel="noopener noreferrer">Abrir a página do app na Microsoft Store</a></p>

**Estado do projeto:** versão de engenharia **1.4.8** e versão **1.4.8.0** declarada no manifesto Windows atual. O pacote MSIX **1.4.8** foi gerado para submissão; isso não indica envio ou certificação na Microsoft Store.

**Histórico de validação:** o pacote de teste **1.4.0.2** passou no resultado geral do WACK (duas pendências opcionais) e nos testes locais de inferência de visão, OCR e memorial com SAC enforced. Esses resultados não se estendem ao próximo pacote nem equivalem à certificação Microsoft Store. Evidências e limites em [Certificação e Compliance](docs/CERTIFICATION_AND_COMPLIANCE.md).

Em um único ambiente, a solução reúne:

- vetorização inteligente de áreas no mapa;
- revisão operacional com exportação geoespacial;
- processamento documental para PDFs técnicos e administrativos;
- operação desktop local para ambientes corporativos.

## Proposta de valor

O produto foi desenhado para reduzir esforço manual em fluxos de cadastro territorial, regularização fundiária, engenharia, geotecnologia e documentação técnica. Em vez de trabalhar com ferramentas isoladas, a equipe acessa uma plataforma integrada que acelera a produção e melhora a previsibilidade operacional.

O modelo de trabalho é **automação assistiva com revisão profissional**: a equipe
ajusta contornos, corrige classes e complementa feições por desenho manual, tanto
em Cobertura quanto em Uso do Solo. Não se promete detecção autônoma completa nem
classificação temática infalível.

## O que a plataforma entrega

### Vetorização determinística sobre ortofotos locais

- o mapa OpenStreetMap é referência de localização, não fonte de imagem para vetorização; as fontes de imagem são a ortofoto local ou um serviço de imagens explicitamente conectado pelo usuário;
- o usuário carrega a própria ortofoto a partir de uma pasta do Windows (GeoTIFF, ou JPEG/PNG com world file e `.prj`);
- seleção da área de interesse sobre a ortofoto exibida no mapa;
- identificação de feições por pipeline determinístico em Rust/WASM;
- revisão visual antes da entrega final;
- exportação para GeoJSON e Shapefile.
- no preset `uso_solo`, o pós-processamento força separação de `MultiPolygon` em polígonos independentes na saída operacional;
- a união entre polígonos é acionada apenas por ação explícita do usuário no recurso de unificação manual.

#### Contrato de qualidade geométrica (preset `uso_solo`)

- cobertura da ROI deve permanecer integral no resultado final (partição espacial completa);
- os contornos raster compartilham vértices e preservam anéis internos; a cobertura final e as sobreposições são verificadas geometricamente;
- no método por cor, os contornos são refinados por diferença de vizinhança de cor, preservando transições entre regiões adjacentes;
- por padrão, a geometria é gerada por segmentação espacial por cor (raster-partition);
- opcionalmente, a IA semântica local segmenta o raster antes da formação dos polígonos. As classes originais previstas são conservadas para revisão e não equivalem automaticamente às classes operacionais;
- classificação operacional pode ser ajustada manualmente depois da vetorização, sem alterar a rastreabilidade da geometria.

#### IA semântica local

No preset Uso do Solo, a opção desativada por padrão usa localmente o modelo [IGNF FLAIR-HUB LC-A RGB Swin-Base UPerNet](https://huggingface.co/IGNF/FLAIR-HUB_LC-A_RGB_swinbase-upernet), disponibilizado sob licença [Etalab 2.0](https://www.etalab.gouv.fr/licence-ouverte-open-licence/). O modelo foi treinado em ortofotos francesas; os resultados em outras regiões e resoluções exigem validação. Ele não possui classe específica para estradas, e vegetação herbácea ou coníferas não comprovam, respectivamente, pastagem ou silvicultura. Revise todas as previsões. O score exibido é geométrico, não uma probabilidade da classe.

A vetorização semântica aceita recortes de até 8 milhões de pixels e combina previsões em blocos sobrepostos para reduzir marcas retangulares nas junções. Depois, suaviza as fronteiras compartilhadas de forma conservadora, sem eliminar pequenas manchas nem alterar suas classes. O zoom, por si só, não determina o tamanho do recorte; áreas maiores podem precisar ser divididas. A sobreposição exige mais processamento, e o tempo depende do computador.

O instalador inclui o modelo convertido (aproximadamente 365 MiB). Para prepará-lo para empacotamento, obtenha o checkpoint `model.safetensors` da revisão `88190fc26a325509a78e4a7289e2ab6a8f5d58a4` da página do modelo e execute `scripts/export-flair-hub.py` com o checkpoint e `runtime-ai/models/flair-hub.pt` como argumentos. O conversor verifica o SHA-256 do checkpoint; requer as versões de `scripts/requirements-flair-export.txt` e o mesmo PyTorch usado no runtime a empacotar. O arquivo convertido é um artefato local e não é versionado.

### Fluxo SIGEF e SICAR (CAR) para confrontação e memorial

- consulta por ROI das parcelas SIGEF disponíveis no WFS público do Geoportal INCRA, com paginação e preservação dos atributos. A cobertura integral das parcelas e a presença de bases como SNCI, assentamentos, quilombolas e Terra Legal nessa camada não foram demonstradas; consulte as fontes oficiais separadamente;
- consulta e download integrado de imóveis rurais do SICAR (Cadastro Ambiental Rural) via WFS público;
- seleção visual de polígonos SIGEF/CAR no mapa para exportar todos ou somente os selecionados;
- geração de memorial descritivo híbrido (vértices herdados do SIGEF quando coincidentes e novos vértices com prefixo configurável);
- política operacional de 1 polígono de referência por vez para o confronto do memorial;
- exportação SHP do imóvel confrontado com atributos SIGEF e indicadores de novos vértices a certificar.

### Padrao operacional de selecao no mapa

- selecao visual padronizada para todas as fontes (SIGEF, vetorizados, desenhados e camada carregada): contorno cian para itens selecionados;
- clique simples em poligono seleciona e abre propriedades (popup);
- Shift+clique ativa multi-selecao sem abrir popup;
- em clique sobre area com sobreposicao, o modal de desambiguacao e aberto e o popup e exibido apenas para o poligono escolhido.

### Produtividade documental

- divisão, união e reorganização de PDFs;
- OCR local compartilhado com PaddleOCR para documentos, tabelas e páginas recortadas;
- exportação do PDF OCR para documento Word/DOCX;
- preparação de documentos para rotinas administrativas e técnicas;
- reaproveitamento de conteúdo técnico em fluxos geoespaciais.

### Espacializador Fundiário

- leitura de documentos técnicos para gerar saída geoespacial estruturada;
- OCR local executado no frontend por um runtime PaddleOCR compartilhado;
- parsing e normalização determinísticos no backend (sem OCR produtivo);
- método **Padrão** para extração restrita às coordenadas validadas e método
  **Alternativo** com o processamento antes oferecido no PDFtoArcGIS,
  incluindo interpretação assistiva local quando disponível;
- saída GeoJSON Polygon com anel fechado, SHP e CSV validado
	preparados para ArcGIS, QGIS e processos correlatos.

O menu oferece apenas o **Espacializador Fundiário** para extração de
polígonos de PDF. O aplicativo tenta o método alternativo se o padrão falhar,
retornar baixa confiança, ficar abaixo da quantidade esperada de vértices ou
apresentar cruzamentos. Na revisão, **Tentar outro método** permite comparar
os resultados sem reenviar o documento. A exportação usa o resultado exibido.

Um contorno cruzado pode ter os
vértices reordenados por proximidade antes da prévia e da exportação. A ordem
original é mantida se o contorno já for válido ou se não for possível encontrar
um contorno mais curto e sem cruzamentos. Confira qualquer ajuste com o memorial.

**Salvar na Pasta** grava os
shapefiles de limite e vértices e os CSVs, abrindo o seletor nativo no aplicativo
Windows. Em lotes, os nomes incluem a matrícula e sua posição para não
sobrescrever outros registros. O CRS pode ser
estimado e corrigido manualmente. Os avisos não impedem a exportação e não é
gerado relatório técnico. Se não houver definição `.prj` para o CRS, os dados
são exportados sem esse arquivo e o aplicativo exibe um aviso.

Os CSVs mantêm as coordenadas originais e incluem
`geometria_wkt` com um `POINT (longitude latitude)` em WGS 84 por vértice.
No Vetorizador, use **Carregar CSV como SIGEF** para reconstruir o polígono
na ordem exportada. Sem CRS conhecido ou com origem relativa não
georreferenciada, a coluna fica vazia e a importação não é permitida.

## Como funciona na prática

1. O usuário localiza a área no mapa de referência (OpenStreetMap) ou entra com coordenadas.
2. Carrega a ortofoto da área a partir de uma pasta local (botão "Carregar Ortofoto").
3. Seleciona um preset profissional adequado ao cenário.
4. Desenha a região de interesse sobre a ortofoto e inicia a vetorização.
5. O sistema processa a imagem, gera polígonos e apresenta métricas operacionais.
6. A equipe revisa o resultado, ajusta o que for necessário e exporta os dados.

#### Requisitos e limites das ortofotos

- formatos: GeoTIFF (8 ou 16 bits), ou JPEG/PNG acompanhado de world file (`.jgw`, `.pgw`, `.wld`, `.tfw`) e `.prj` (sem `.prj`, assume WGS 84 se as coordenadas forem graus);
- sistemas de coordenadas: WGS 84, SIRGAS 2000, Web Mercator e UTM WGS 84/SIRGAS 2000; outros exigem reprojeção prévia;
- ortofotos rotacionadas não são suportadas (reprojete para norte-acima);
- arquivo de até 1,5 GiB; JPEG/PNG de até 160 megapixels;
- resolução recomendada de até 0,5 m/pixel; a ROI é limitada a 4096 px por lado (reamostrada se maior);
- o usuário é responsável por possuir os direitos de uso das ortofotos que carrega; o aplicativo não distribui nem baixa imagens por conta própria.
- alternativa: em "Ou carregar de um servidor de imagens", informe a URL e clique em Conectar. Tipos suportados, todos sem login: WMS (1.1.1/1.3.0), ArcGIS ImageServer/MapServer, WMTS (`WMTSCapabilities.xml` ou KVP) e XYZ (`{z}/{x}/{y}`). Escolha a camada e a resolução em m/pixel; as imagens são solicitadas apenas para a área vetorizada (tiles baixados em paralelo, com retentativa e zoom limitado ao máximo do serviço). Serviços que exigem autenticação não são suportados.
- O carregamento genérico por servidor usa o endereço informado, sem lista de sugestões. Use **Remover ortofoto do servidor** para descarregar a imagem e selecionar outra fonte.
- **Bloqueio por licença:** servidores classificados como restritos ficam bloqueados para vetorização. Fontes genéricas de licença desconhecida exigem confirmação de uso; as abertas não. A classificação por domínio não é aconselhamento jurídico.

#### IAT / GeoPR

No aplicativo desktop, abra **Ortofoto IAT / GeoPR** para conectar ao
Mapeamento 10 ou ao mosaico Alto Iguaçu. A vetorização dessas fontes não
exige confirmação no aplicativo. Isso não certifica direitos de uso,
cobertura ou precisão posicional. Use **Remover ortofoto IAT** para
descarregar a imagem ativa.

Quando necessário, o modo manual permite registrar feedback operacional local com rastreabilidade e revisão controlada.

No desenho manual comum, classificação e confirmação da edição atualizam o
resultado no mapa antes da captura de feedback mais custosa. Exclusão limpa
camadas e seleção; edição mantém anéis internos e cancelamento restaura a
geometria. A validação interativa completa de desenhar/classificar/editar/
cancelar/excluir/redesenhar permanece no checklist de homologação.

No fluxo de desenho manual com atributos, a classificação selecionada é persistida no polígono, registrada no diagnóstico operacional e exportada no GeoJSON/SHP.

No desenho por snap com atributos, segurar Shift ativa captura automatica apenas em vertices reais da geometria-base (nao em pontos ao longo de arestas), evitando fabricacao de vertices excessivos.

## Benefícios para o cliente

- redução do tempo gasto em tarefas repetitivas;
- menor retrabalho na produção de insumos técnicos;
- padronização de saída para equipes e gestores;
- ganho de produtividade em fluxos territoriais e documentais;
- melhor rastreabilidade do processamento e da revisão.

## Para quem é indicado

- prefeituras e órgãos públicos;
- equipes de cadastro imobiliário e planejamento urbano;
- empresas de geotecnologia, engenharia e regularização fundiária;
- profissionais que trabalham com mapas, memoriais, laudos e PDFs técnicos.

## Diferenciais do produto

- plataforma integrada de mapa e documentos com núcleo determinístico;
- núcleo de vetorização determinístico em WASM, com foco em confiabilidade operacional;
- operação desktop local para ambientes com restrição de rede;
- arquitetura preparada para evolução incremental com rastreabilidade.

## Pipeline determinístico com governança

O Vetorizador opera em modo assistivo local. A extração geométrica base permanece determinística em WASM e o runtime local aplica inferência assistiva com fallback controlado.

No modelo atual do app:

1. a operação automática persiste localmente para continuidade e exportação;
2. o modo manual registra feedback operacional local e memória de rejeições;
3. a APP (Área de Preservação Permanente) é instanciada por usuário e persistida apenas na máquina instalada (localStorage), sem sincronização remota.

## Operação desktop

O Vetorizador opera em runtime desktop para Windows. A distribuição oficial prioriza Windows Store (AppX/MSIX), com empacotamento NSIS para fluxo técnico local. O pacote embarca frontend compilado, servidor HTTP local e endpoints auxiliares para manter funcionamento consistente em ambiente corporativo.

No estado atual, somente o MSIX da Microsoft Store é publicável. O canal EXE permanece reservado para um upgrade futuro de assinatura pública e entrega comercial controlada.

### Endpoints embarcados no desktop

- `POST /api/pdf-to-geojson`
- `POST /api/shp-to-geojson`
- `POST /api/sigef-imoveis`
- `GET /api/proxy/nominatim-reverse`
- `GET /api/proxy/nominatim-search`
- `GET /api/proxy/incra-wfs`
- `GET /api/proxy/sicar-wfs`
- `GET /api/proxy/elevation`
- `GET /api/desktop/health`
- `POST /api/desktop/assist-inference`

## Site oficial e portfólio

- Acesse: [https://vetorizador.app.br](https://vetorizador.app.br)

## Informações técnicas resumidas

- frontend com Vite e shell cartográfico em Leaflet;
- núcleo de vetorização em Rust/WASM;
- persistência local com IndexedDB;
- persistência da APP também local (por instalação desktop), sem dependência de nuvem;
- runtime desktop em Electron para Windows.

## Regras operacionais do memorial SIGEF

- O memorial exige base de referência carregada e camada SIGEF ativa.
- A base de referência usada no memorial pode conter múltiplos polígonos; o usuário seleciona explicitamente o polígono ativo no mapa quando necessário.
- Ao carregar um novo shapefile de referência, os polígonos mantidos podem ser selecionados individualmente conforme a política de carregamento da interface.
- O confronto de vértices usa a regra: vértice coincidente dentro da tolerância herda identificação SIGEF; quando há ambiguidade entre múltiplas camadas SIGEF carregadas, a prioridade de nomeação é para candidatos com QRCODE (quando presente), depois por menor distância.
- Vértice sem correspondência SIGEF é marcado como novo usando sequência derivada do número-base digitado no prefixo (ex.: `EFVG-V-3125` gera `EFVG-V-3126`, `EFVG-V-3127`, ...).
- A planilha XLSX do memorial exporta coordenadas em DMS (graus, minutos e segundos separados por espaço, sem símbolos, com vírgula e 3 casas nos segundos) e inclui a coluna `GEOMETRIA_WKT`.
- Quando a geometria possuir coordenada Z, a cota é preservada nos metadados do confronto e no texto do memorial.
- No memorial, cotas ausentes de vértices novos podem ser estimadas com SRTM 30 m do OpenTopoData e convertidas de EGM96 para altitude elipsoidal WGS84 aproximada (`h = H + N`), usando a grade EGM96 de domínio público do [PROJ/NGA](https://cdn.proj.org/us_nga_README.txt), incluída no aplicativo. A consulta envia as coordenadas dos vértices ao OpenTopoData, depende de internet e está sujeita a limites de disponibilidade e uso do serviço. As cotas existentes são preservadas; ausência ou falha não é convertida em zero. A opção pode ser desmarcada para exportar sem estimativa.
- Estimativas não são levantamento nem garantem certificação ou precisão: o responsável técnico deve verificar método, referencial, qualidade e aplicabilidade ao caso antes de usar no SIGEF. O DOCX identifica estimativas, o XLSX inclui a aba `Origem_Altitudes` e os pontos no SHP registram `ALT_FONTE` e `ALT_REF`. A grade EGM96 não é MAPGEO2015; não misture referenciais verticais.

## Desenvolvimento e operação local

### Comandos principais

```bash
npm install
npm run dev
npm run build
npm run lint
npm run desktop:start
npm run release:store
```

### Exportação do diagnóstico

Em **Exportar Dados**, use **Exportar Log Diagnóstico** após a vetorização. O JSON
preserva os logs da sessão e o contexto local de auditoria; a serialização é feita
em partes para evitar o limite de tamanho de uma única string. No desktop, uma
cópia também é gravada na pasta de logs da instalação. Durante a exportação, o
botão fica desabilitado; falhas são informadas na interface e no console.

Para validar esse fluxo: `node scripts/verify-diagnostic-export.mjs`.
O exportador não trunca o diagnóstico, mas ainda reúne o arquivo/contexto em
memória. A cópia para a área de transferência continua usando serialização
integral; exportar o arquivo é o caminho indicado para sessões grandes.

### QA do uso do solo

Exporte o diagnóstico e **Salvar GeoJSON** da mesma execução. A calibração usa
a qualidade dos polígonos exportados, interseções geométricas reais (incluindo
anéis internos) e a proporção de fragmentos de até 24 m², não o número de vértices.
O limite de 85% de alta qualidade permanece obrigatório. Métricas não comprovam
acurácia temática: o benchmark ainda requer referências manuais reais.

`npm run qa:phase2:core` executa a calibração em modo estrito: critérios
reprovados bloqueiam a aprovação. Para executá-la isoladamente:
`npm run qa:uso-solo:calibration -- --strict=1`.
Teste de regressão da partição e das métricas:
`npm run qa:uso-solo:topology` (também incluído na Fase 2).
O teste aceita `-- --geojson="CAMINHO"` para medir a redução de cantos retos nos
contornos existentes. Essa medição não substitui uma nova detecção na ortofoto
nem comprova a cobertura: exportações antigas não incluem a geometria da ROI.
Novos diagnósticos incluem a ROI para o QA medir as lacunas por diferença
geométrica, exigindo cobertura de pelo menos 99,9999%.

Na extração por mapa raster, os contornos preservam os clusters e seus anéis
internos. Fragmentos pequenos são reatribuídos no raster, não apagados; filtros
de tamanho de edificações não são aplicados à partição. A suavização move os
vértices compartilhados uma única vez para ambos os polígonos, mantendo junções
e a moldura fixas. Após o recorte, a cobertura da ROI é novamente verificada e
lacunas residuais são preenchidas sem fusão automática das classes.
O fallback por máscara continua disponível se a tesselação for vazia.
O recorte da partição raster preserva 12 casas decimais nas coordenadas para
reduzir micro-lacunas de arredondamento na borda da ROI. Operações geométricas
do fallback mantêm a grade anterior de 9 casas para estabilidade numérica.

### QA e topologia de Cobertura

O preset Cobertura recorta as edificações pela ROI e subtrai as áreas
sobrepostas dos polígonos com menor confiança, após os demais filtros.
Preserva os anéis internos e todas as partes resultantes como GeoJSON `Polygon`;
não preenche o terreno entre edificações nem modifica o preset Uso do Solo.
Falhas topológicas são informadas na interface e no diagnóstico.
Contornos degenerados criados pelo recorte recebem limpeza de vértices e,
quando necessário, reparo de distância zero, aceito apenas se a diferença
simétrica da área for de no máximo 0,000001 m². O resultado continua sujeito
à validação de anéis e auto-interseções.

Valide com `npm run qa:cobertura:topology`. Para repetir a correção em evidências
reais sem modificar os arquivos: acrescente
`-- --geojson="CAMINHO" --diag="CAMINHO"` usando exportações da mesma execução.
O teste verifica sobreposição, recorte e retenção da área detectada, mas não
substitui referências manuais para medir acurácia da detecção.
Ele utiliza a mesma biblioteca Turf distribuída com o aplicativo.

### Fechamento de validação — 31/10/2026

| Escopo | Evidência | Limite da conclusão |
|---|---|---|
| Cobertura | Execução `run_1793467145186_c2714a`: 132 candidatos → 134 partes; todos válidos, anéis fechados, sem auto-interseções; sobreposição residual ≈ 4,87 × 10⁻⁹ m² e área fora da ROI ≈ 1,68 × 10⁻¹¹ m² | Topologia verificada na execução exportada; não mede precisão de detecção contra referência |
| Uso do Solo | Execução `run_1793465688203_ai58f7`: 180 polígonos; cobertura de 99,9999999139%; sem geometrias inválidas ou auto-interseções | Resultado visual aprovado pelo usuário; calibração estrita ainda reprova 3 de 17 critérios heurísticos |
| Regressões | Topologia dos dois presets, NMS e exportação de diagnóstico validados no ciclo; lint e build passaram | Não substitui QA manual interativa nem testes do instalador final |
| Fase 2 | Critérios estritos preservados, sem relaxamento para produzir PASS | Benchmark com referências reais ainda pendente; sem aprovação integral de acurácia |

A segmentação visual aprovada fica estabilizada; evolução futura deve usar
referências reais e regressões antes de mudar limiares. Os arquivos fornecidos
para QA não são alterados. Builds locais não atualizam automaticamente uma
instalação existente nem publicam o portfólio.

### Fluxo local de extração de memoriais

1. Criar `api/local.settings.json` a partir de `api/local.settings.example.json`.
2. Subir a API local com `npm run dev:pdf-api`.
3. Validar com `npm run qa:pdftoarcgis:fallback` e `npm run qa:pdftoarcgis:handler-local`.

### OCR local

O OCR produtivo é compartilhado pelos módulos documentais por
`desktop/ocr-assist-real.py`, usando PaddleOCR local em `127.0.0.1:11437`.
O runtime é preparado por `npm run prepare:python:runtime` e não depende de
serviço OCR externo.

### Modo assistivo local

O processamento automático é local-first: a extração geométrica base usa WASM, o backend embarcado pode aplicar inferência assistiva local e existe fallback heurístico/determinístico quando não há modelo configurado. Busca cartográfica, WFS do INCRA e elevação dependem de serviços externos quando esses fluxos são usados.

Parâmetro em `api/local.settings.json`:

- `VETORIZADOR_PIPELINE_MODE=assistive-local`
- `VETORIZADOR_ALLOW_ASSISTIVE=true` (habilitado por padrão)

> Para desativar IA local e forçar caminho estritamente determinístico, use `VETORIZADOR_PIPELINE_MODE=wasm-only` ou `VETORIZADOR_ALLOW_ASSISTIVE=false`.

## Documentação de engenharia

- visão consolidada da documentação: `docs/README.md`
- documentação de engenharia de software: `docs/engenharia-software/README.md`
- padrao de escrita de codigo e estilo arquitetural atual: `docs/engenharia-software/padrao-de-escrita-de-codigo.md`
- arquitetura e padrões GoF: `docs/arquitetura/padroes-gof-vetorizador.md`
- SRS IEEE 830-1998: `docs/requisitos/srs-ieee-830-vetorizador.md`
- requisitos do cliente: `docs/requisitos/cliente-chave-e-requisitos-do-cliente.md`
- requisitos funcionais: `docs/requisitos/requisitos-funcionais.md`
- requisitos não funcionais: `docs/requisitos/requisitos-nao-funcionais.md`
- requisitos de projeto: `docs/requisitos/requisitos-de-projeto.md`
- requisitos alocados: `docs/requisitos/requisitos-alocados.md`
- contratos de APIs, WASM e persistência: [índice documental](docs/README.md#contratos)
- licenças e componentes de terceiros: `docs/licencas.md`

## Contato comercial

- Email: [marcos.nunes.lph@outlook.com](mailto:marcos.nunes.lph@outlook.com)
- LinkedIn: [Marcos Nunes](https://www.linkedin.com/in/marcos-nunes-lph)

## Licença

O código-fonte principal do Vetorizador é distribuído sob a **licença MIT**.

```text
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

O módulo `vetoriza/` (Rust/WASM) está disponível sob **dupla licença MIT e Apache-2.0** — consulte `vetoriza/LICENSE_MIT` e `vetoriza/LICENSE_APACHE`.

### Componentes principais de terceiros

| Biblioteca | Licença |
| --- | --- |
| Leaflet | BSD-2-Clause |
| geotiff.js | MIT |
| proj4js | MIT |
| OpenStreetMap (mapa de referência, dados) | ODbL — © OpenStreetMap contributors |
| Turf.js | MIT |
| PaddleOCR | Apache-2.0 |
| PDF.js | Apache-2.0 |
| Electron | MIT |
| Vite | MIT |
| wasm-bindgen | MIT / Apache-2.0 |

Para a lista completa de componentes e notas de redistribuição, consulte [`docs/licencas.md`](docs/licencas.md).

Desenvolvido por Marcos Roberto Nunes Lindolpho © 2026
