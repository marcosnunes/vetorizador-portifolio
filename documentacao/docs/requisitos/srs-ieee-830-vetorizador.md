# Especificação de Requisitos de Software (SRS)

> Fechamento documental: 31/10/2026 — produto 1.3.9; versão declarada do pacote AppX: 1.3.9.0.

## Conforme IEEE 830-1998

## 1. Introdução

### 1.1 Propósito

Este documento especifica, por contrato reverso, os requisitos do produto Vetorizador para apoiar planejamento de evolução arquitetural, priorização de backlog e melhoria de engenharia de software. A especificação segue a estrutura recomendada pela IEEE 830-1998, adaptada ao estágio atual do produto.

### 1.2 Escopo do produto

O Vetorizador é uma aplicação desktop para processamento geoespacial e documental. O produto permite ao usuário buscar áreas no mapa, desenhar regiões de interesse, vetorizar feições com pipeline determinístico em Rust/WASM, revisar resultados, exportar dados geoespaciais e executar rotinas documentais complementares como divisão e conversão de PDFs.

O sistema também inclui:

- fluxo de assistência automática, revisão, correção e complementação manual, sem objetivo de autonomia total;
- persistência local para continuidade operacional;
- persistência local da Área de Preservação Permanente (APP) por instalação desktop;
- runtime desktop Windows. A versão declarada do produto é 1.3.9 e o manifesto AppX declara 1.3.9.0; isso não afirma geração de novo instalador ou aprovação na Store.

### 1.3 Definições, siglas e abreviações

- DBSCAN: algoritmo de agrupamento usado como filtro opcional de bordas.
- GeoJSON: formato de intercâmbio geoespacial baseado em JSON.
- IEEE 830-1998: norma de referência para especificação de requisitos de software.
- OCR: reconhecimento óptico de caracteres.
- ROI: região de interesse capturada no mapa.
- SRS: Software Requirements Specification.
- WASM: WebAssembly.

### 1.4 Referências

- Código-fonte do produto.
- README do projeto.
- Histórico de validação e critérios de qualidade do projeto extraídos do worktree analisado.
- Configuração e instruções operacionais registradas em `.github/copilot-instructions.md`.

### 1.5 Visão geral do documento

As seções seguintes descrevem a visão geral do produto, seus requisitos específicos e os artefatos derivados que detalham requisitos do cliente, funcionais, não funcionais, de projeto e alocados.

## 2. Descrição geral

### 2.1 Perspectiva do produto

O Vetorizador é um sistema composto por um shell principal executado no runtime desktop, módulos documentais auxiliares, serviços locais para conversão e refinamento e um empacotamento em Electron. O núcleo geoespacial combina captura visual em Leaflet, pré-processamento em JavaScript e vetorização em Rust/WASM.

A saída direta do Rust usa coordenadas `[x, y]` absolutas em pixels da imagem e `properties: null`, não longitude/latitude nem coordenadas normalizadas. O JavaScript realiza a conversão geográfica para a saída GIS e mantém suporte a coordenadas normalizadas legadas; esse suporte não altera o contrato do Rust atual. A entrada Rust aceita imagens decodificáveis pelos formatos habilitados e as converte com `to_luma8()`, sem exigir previamente PNG em escala de cinza ou sem alpha.

### 2.2 Funções do produto

O produto deve prover, no mínimo, as seguintes capacidades:

- busca e navegação no mapa por endereço ou coordenada;
- captura de coordenadas no mapa;
- desenho de ROI para vetorização automática;
- desenho manual de feicoes topograficas;
- aplicação de presets profissionais e parâmetros avançados;
- execução do núcleo Rust/WASM determinístico e do ramo de segmentação raster específico de `uso_solo`;
- correção topológica final de `cobertura`, recortada à ROI e sem preenchimento de área fora do resultado detectado;
- revisão visual com métricas operacionais;
- exportacao para GeoJSON, Shapefile e relatorio de intersecao com camada de referencia;
- carregamento e restauração local da APP;
- persistência local de execuções e feedback operacional;
- acesso a ferramentas documentais de PDF;
- operação em ambiente desktop Windows.

### 2.3 Características dos usuários

Os principais perfis de usuário esperados são:

- analista técnico geoespacial;
- operador de cadastro territorial;
- profissional de regularização fundiária e documentação técnica;
- gestor ou supervisor operacional que necessita de rastreabilidade e padronização;
- equipe administrativa que usa os módulos documentais.

Os usuários podem ter conhecimento limitado de parâmetros computacionais, portanto a interface precisa suportar tanto fluxo simples quanto fluxo avançado.

### 2.4 Restrições gerais

- A geração primária geral deve permanecer determinística e baseada em WASM. `uso_solo` é uma exceção funcional: a segmentação raster por cor é a fonte geométrica principal para qualquer ROI.
- O fluxo ativo é assistivo-local e supervisionado pelo operador; o usuário pode corrigir e complementar manualmente os dois fluxos. O produto não promete autonomia total.
- No PDFtoArcGIS, o OCR é orquestrado no frontend por runtime local PaddleOCR. O backend executa parsing e normalização determinísticos, sem OCR produtivo no backend.
- O produto desktop deve operar em Windows e embutir interface e endpoints locais.
- A persistência automática operacional deve priorizar IndexedDB local.
- A APP deve permanecer em `localStorage` por instalação desktop, sem Firebase ou sincronização remota no fluxo oficial.

### 2.5 Premissas e dependências

- O sistema depende de runtime Electron compatível com ES modules, IndexedDB, Canvas e WebAssembly.
- A vetorização depende do carregamento do artefato `vetoriza_bg.wasm`.
- Exportação de Shapefile depende da biblioteca `shpwrite` carregada no frontend.
- Recursos documentais e de PDF dependem dos módulos do diretório `pdfspliter/` e dos endpoints locais do runtime desktop, incluindo proxies controlados quando necessário.

## 3. Requisitos específicos

### 3.1 Interfaces externas

#### 3.1.1 Interface do usuário

O sistema deve oferecer um shell com mapa, painel de controles, presets, parâmetros avançados, estatísticas, exportações e acesso ao módulo documental. A interface deve distinguir claramente os modos simples e avançado, bem como os modos automático e manual.

#### 3.1.2 Interface de hardware

Não há dependência de hardware especializado. O produto deve operar em computadores Windows com capacidade para renderização gráfica, processamento em memória e acesso local a arquivos.

#### 3.1.3 Interface de software

O sistema integra:

- Leaflet e Leaflet.Draw para interação cartográfica;
- módulos do frontend de PDF;
- runtime Electron para versão instalável;
- endpoints locais `/api/pdf-to-geojson`, `/api/shp-to-geojson`, `/api/sigef-imoveis`, `/api/desktop/assist-inference` e `/api/proxy/*`.

#### 3.1.4 Interface de comunicação

O shell desktop deve consumir endpoints HTTP locais ou proxied em `/api/*`.

### 3.2 Requisitos funcionais

Os requisitos funcionais detalhados encontram-se no documento derivado `docs/requisitos/requisitos-funcionais.md`. Em resumo, o sistema deve suportar captura, vetorização, revisão, exportação, persistência local e rotinas documentais.

### 3.3 Requisitos de desempenho

- O limite de até 60 segundos por imagem permanece objetivo de desempenho em cenários avaliados, não garantia universal.
- O produto deve calcular e exibir métricas operacionais como quantidade de polígonos e área total.
- O sistema deve registrar duração das etapas principais do pipeline para auditoria de execução.

Para benchmark com ground truth, os objetivos F1 >= 0,70 e IoU >= 0,60 não são resultados certificados. Os gates atualmente configurados em `feature-flag-manager.js` são distintos: `cobertura` exige F1 >= 0,55, IoU >= 0,50 e overhead assistivo <= 30%; `uso_solo` exige F1 >= 0,48, IoU >= 0,40 e overhead <= 35%. `scripts/verify-benchmark-gates.mjs` requer pelo menos cinco amostras distintas por preset, hashes e proveniência. Ainda não há benchmark real aprovado.

### 3.4 Restrições de projeto

Os requisitos de projeto detalhados encontram-se em `docs/requisitos/requisitos-de-projeto.md`. Eles incluem restrições de arquitetura, tecnologia, implantação e política de evolução do produto.

### 3.5 Atributos do sistema

Os requisitos não funcionais detalhados encontram-se em `docs/requisitos/requisitos-nao-funcionais.md`.

### 3.6 Outros requisitos

Os requisitos alocados por subsistema encontram-se em `docs/requisitos/requisitos-alocados.md`, onde cada capacidade foi atribuída aos módulos responsáveis.

## 4. Critérios de aceitação de alto nível

As verificações geométricas e de fluxo fornecem evidência operacional, mas não declaram aprovação integral de qualidade semântica. O critério de liberação de benchmark requer referência real por amostra e os gates configurados. Resultados observados no fechamento:

- `uso_solo`, run `run_1793465688203_ai58f7`: 180 polígonos; cobertura da ROI `0.9999999991385117`; sobreposição `1.741706e-10 m²`; zero polígonos inválidos e zero kinks. A inspeção visual foi aprovada.
- `cobertura`, run `run_1793467145186_c2714a`: a correção passou de 132 para 134 feições por divisão, removeu `109.15199579 m²` de sobreposição e levou `176.8 ms`. A exportação final observada contém 134 polígonos válidos e fechados, zero kinks, sobreposição `4.8678757897e-9 m²`, área fora da ROI `1.67875284e-11 m²`; 104 alta, 28 média e 2 baixa.
- O QA estrito de `uso_solo` ainda teve 3 falhas entre 17 verificações de heurísticas de confiança, fragmentação e proporção de feições de qualidade alta. Os limiares não foram reduzidos para obter PASS.
- O teste interativo E2E de desenho/classificação/edição/exclusão manual está pendente. Um teste automatizado de geometria ou a validade do GeoJSON não substitui esse teste.
- Os fluxos que não dependem de serviços externos opcionais mantêm operação local; WFS, geocodificação e elevação ainda dependem da conectividade.

## 5. Artefatos derivados por contrato reverso

Para apoiar planejamento de evolução, esta SRS é complementada pelos seguintes documentos:

- `docs/requisitos/cliente-chave-e-requisitos-do-cliente.md`
- `docs/requisitos/requisitos-funcionais.md`
- `docs/requisitos/requisitos-nao-funcionais.md`
- `docs/requisitos/requisitos-de-projeto.md`
- `docs/requisitos/requisitos-alocados.md`

## 6. Conclusão

Esta revisão consolida o comportamento observado do Vetorizador 1.3.9 em 31/10/2026. A solução é assistiva-local: combina extração e segmentação determinísticas, validação topológica, correção e complementação humana. Evidência visual/topológica por run não equivale a benchmark real nem a aprovação integral dos critérios heurísticos; essas pendências permanecem explícitas para governança e evolução.
