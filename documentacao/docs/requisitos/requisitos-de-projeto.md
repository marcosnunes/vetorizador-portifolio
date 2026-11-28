# Requisitos de Projeto

> Fechamento documental: 31/10/2026 — produto 1.3.9; versão declarada do pacote AppX: 1.3.9.0.

## 1. Objetivo

Este documento registra as restrições e decisões de projeto que moldam a solução atual. São requisitos impostos pela arquitetura, pelas tecnologias escolhidas e pelo contrato de evolução do produto.

## 2. Lista de requisitos

### RP-01 Arquitetura desktop unificada

O produto deve manter arquitetura desktop unificada com frontend compilado e runtime Electron para Windows.

### RP-02 Núcleo de vetorização em Rust/WASM

O produto deve manter o núcleo de extração de polígonos em Rust compilado para WebAssembly.

### RP-03 Shell cartográfico em Leaflet

A interação cartográfica principal deve permanecer baseada em Leaflet e Leaflet.Draw, salvo decisão arquitetural explícita de substituição.

### RP-04 Persistência local-first

O projeto deve manter IndexedDB `vetorizador_learning_db` para execuções e feedback e `localStorage` `vetorizador_app_boundary_v2` para a Área de Preservação Permanente (APP), sem Firebase ou dependência de persistência em nuvem no fluxo desktop.

### RP-05 Ajustes heurísticos locais subordinados ao núcleo determinístico

Camadas auxiliares locais podem ajustar parâmetros, recomendar estratégias ou corrigir geometria com prioridade, recorte e operações topológicas verificadas. Não devem substituir a extração determinística do WASM nos fluxos gerais nem introduzir descarte destrutivo em `uso_solo`. Nesse preset, a segmentação raster por cor é a fonte geométrica principal para qualquer ROI, com reclassificação de ruído e geometria preservada para complementação manual; não se aplicam filtros de edificações, inferência de geometria, fusão multiperfil ou pós-processamento destrutivo.

### RP-06 Pipeline fixo do PDFtoArcGIS

O fluxo PDFtoArcGIS deve preservar OCR orquestrado no frontend por runtime local PaddleOCR, envio do texto ao backend, normalização/parsing e inferência determinísticos de coordenadas e conversão para GeoJSON. O backend não recebe o PDF para executar OCR produtivo.

### RP-07 Backend sem OCR produtivo para PDFtoArcGIS

O backend do PDFtoArcGIS não deve executar OCR produtivo nem adotar IA generativa como mecanismo principal de extração.

### RP-08 Runtime desktop embarcado

A solução desktop deve embutir frontend compilado, servidor local e handlers necessários para execução autônoma.

### RP-09 Endpoints locais padronizados

Os endpoints locais ativos `/api/pdf-to-geojson`, `/api/shp-to-geojson`, `/api/sigef-imoveis`, `/api/desktop/assist-inference` e os proxies desktop `/api/proxy/nominatim-reverse`, `/api/proxy/nominatim-search`, `/api/proxy/incra-wfs`, `/api/proxy/sicar-wfs` e `/api/proxy/elevation` devem continuar acessíveis em rotas estáveis sob `/api`. Seus contratos são os implementados no servidor desktop e handlers, não schemas presumidos.

### RP-10 Ordem de carregamento crítica

O carregamento de scripts e assets críticos deve preservar a ordem necessária para inicialização do WASM e dos módulos auxiliares.

### RP-11 Compatibilidade de build

O processo de build deve continuar copiando assets estáticos necessários, incluindo WASM, módulos auxiliares e o aplicativo `pdfspliter` para `dist`.

### RP-12 Plataforma desktop alvo

O produto tem como plataforma desktop alvo o Windows. O pacote declara comandos de geração AppX/MSIX para distribuição e NSIS para fluxo técnico local. A versão atual é 1.3.9 e o manifesto AppX declara 1.3.9.0; esta declaração não atesta geração recente de instalador, submissão ou aprovação na Store.

### RP-13 Autenticação local e autonomia operacional

Os fluxos do desktop devem operar sem exigir autenticação remota obrigatória.

### RP-14 Observabilidade de engenharia

O projeto deve preservar logs técnicos e indicadores suficientes para diagnosticar falhas em carregamento de WASM, persistência local e runtime desktop.

## 3. Fechamento e rastreabilidade

Os IDs RF/RNF deste conjunto permanecem estáveis. A cobertura final é recortada à ROI e validada, sem preenchimento de ROI; o fluxo `uso_solo` verifica cobertura e pode preencher apenas lacunas residuais. O diagnóstico JSON usa serialização em chunks e IPC por array de partes sem truncamento, embora a geração ainda mantenha o conjunto completo em memória e o clipboard continue usando stringify integral.

Os scripts atualmente declarados no `package.json` incluem `qa:uso-solo:topology`, `qa:cobertura:topology`, `qa:geo-postprocess:nms`, `qa:benchmark:gates`, `qa:phase2:core`, `lint`, `build`, `dist:win` e `dist:win:store`. Os comandos de empacotamento são capacidades configuradas, não evidência de pacote criado ou aprovado. A validação interativa E2E de edição manual permanece pendente.