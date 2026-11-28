# Requisitos Funcionais

> Fechamento documental: 31/10/2026 — produto 1.3.9; versão declarada do pacote AppX: 1.3.9.0.

## 1. Visão geral

Os requisitos funcionais abaixo foram identificados por contrato reverso a partir da interface, do código e dos materiais operacionais do projeto. Descrevem o comportamento vigente nesta revisão, sem converter metas de qualidade em resultados já aprovados.

## 2. Lista de requisitos

### RF-01 Busca cartográfica

O sistema deve permitir busca por endereço ou coordenada para posicionamento do mapa.

### RF-02 Captura de coordenada

O sistema deve permitir que o usuário ative um modo de captura de coordenada e obtenha a posição clicada no mapa.

### RF-03 Delimitação da área de interesse

O sistema deve permitir o desenho de uma área de interesse no mapa para iniciar o processamento automático.

### RF-04 Alternância de modo operacional

O sistema deve permitir alternância entre modo automático e modo manual de vetorização.

### RF-05 Desenho manual de feicao topografica

No modo manual, o sistema deve permitir ao usuário desenhar polígonos diretamente no mapa para revisão e exportação. Classificação e confirmação de edição devem atualizar a interface antes da captura e persistência de feedback, que podem ser diferidas. A edição deve preservar anéis internos; o cancelamento deve restaurar a geometria original.

### RF-06 Seleção de preset profissional

O sistema deve permitir aplicacao de presets cartograficos profissionais adequados ao contexto topografico, com foco operacional em cobertura e uso do solo.

### RF-07 Ajuste avançado de parâmetros

O sistema deve permitir ajustar parâmetros avançados de sensibilidade de borda, suavização, clustering, área mínima, qualidade mínima, simplificação, contraste e fusão.

### RF-08 Captura da ROI

Ao iniciar o processamento automático, o sistema deve capturar a imagem da região desenhada no mapa e recortar a ROI correspondente.

### RF-09 Pré-processamento da imagem

O sistema deve aplicar pré-processamento configurável antes da vetorização, incluindo realce de contraste, detecção de bordas, limiarização e filtros auxiliares.

### RF-10 Agrupamento opcional

O sistema deve permitir uso opcional de clustering DBSCAN para redução de ruído e agrupamento de bordas relevantes.

### RF-11 Vetorização determinística

O fluxo geral deve manter a extração determinística em Rust/WASM. A exceção documentada é o preset `uso_solo`, cuja segmentação raster por cor é a fonte geométrica principal para qualquer tamanho de ROI; o resultado permanece em GeoJSON e pode ser complementado por revisão manual.

### RF-12 Pós-processamento geométrico

O sistema deve aplicar pós-processamento geométrico e guardrails explicitamente vinculados ao cenário. Em `uso_solo`, a limpeza de ruído reclassifica células, sem apagar áreas; contornos direcionados com conectividade 4 preservam furos e contatos diagonais, e a suavização compartilha vértices sem deslocar junções e bordas do quadro. A cobertura da ROI é verificada e eventuais lacunas residuais são preenchidas apenas nesse fluxo.

No preset `cobertura`, a etapa final recorta pela ROI, processa sobreposições por prioridade de confiança estável e diferença geométrica, preserva partes, furos, ordem e propriedades, e recalcula métricas. A normalização usa precisão de 12 casas decimais no recorte e fallback de 9 casas quando necessário. Limpeza degenerada usa grade 12 e `cleanCoords`; `buffer(0)` só é aceito quando a diferença simétrica de área é finita e no máximo `1e-6 m²`, seguida de validação e teste de kinks. Se uma correção não for segura, a execução notifica e mantém as feições originais. Essa etapa não preenche a ROI.

### RF-13 Operação assistivo local

O sistema deve oferecer assistência local com fallback determinístico, preservando a possibilidade de correções e complementos manuais nos fluxos automático e manual. O produto é assistivo: não promete autonomia total nem substitui a decisão do operador.

### RF-14 Exibição de resultados

O sistema deve exibir no mapa os polígonos gerados e apresentar estatísticas como quantidade de polígonos, área total e indicadores de qualidade.

### RF-15 Edição e rejeição operacional

O sistema deve permitir revisão operacional dos resultados, inclusive classificação, edição e exclusão de polígonos rejeitados da exportação atual. Após confirmação de exclusão assíncrona, deve localizar a feição pelo identificador atual, limpar seleção e remover recursivamente as camadas correspondentes, evitando que a exclusão dependa de índice obsoleto.

### RF-16 Exportação GeoJSON

O sistema deve permitir exportação do conjunto atual de feições em formato GeoJSON, incluindo metadados básicos da execução.

### RF-17 Exportação Shapefile

O sistema deve permitir exportação do conjunto atual de feições em Shapefile compactado em ZIP.

### RF-18 Relatorio de intersecao com camada de referencia

O sistema deve permitir gerar relatorio em PDF com base na camada de referencia topografica carregada e no contexto operacional.

### RF-19 Carregamento e limpeza de camada de referencia

O sistema deve permitir carregar, normalizar, exibir, persistir e limpar uma camada de referencia topografica compartilhavel.

### RF-20 Persistência local de execução automática

O sistema deve persistir localmente os dados operacionais de execuções automáticas em IndexedDB `vetorizador_learning_db` para continuidade, exportação e relatórios.

### RF-21 Persistência local de feedback operacional

O sistema deve registrar localmente feedback operacional e memória de rejeições para revisão e suporte à aprendizagem. A captura adiada de contexto visual não deve bloquear a atualização imediata da interface.

### RF-22 Persistencia local da camada de referencia

A solucao deve manter a camada de referencia topografica persistida localmente por instalacao desktop, com restauracao a partir do cache local.

### RF-23 Operação sem autenticação remota

O sistema não deve depender de autenticação remota para operar os fluxos geoespaciais e documentais do desktop.

### RF-24 Restauracao da camada de referencia no bootstrap

O sistema deve restaurar automaticamente a camada de referencia topografica do armazenamento local ao iniciar, quando houver dado valido.

### RF-25 Resiliência offline

O sistema deve manter funcionamento operacional em cenários sem conectividade para os fluxos locais suportados.

### RF-26 Operação do módulo PDF

O sistema deve disponibilizar acesso ao conjunto de ferramentas do PDFSpliter e ao fluxo PDFtoArcGIS dentro do ambiente da solução. No PDFtoArcGIS, o OCR é orquestrado no frontend com runtime local PaddleOCR; o backend recebe texto extraído e executa parsing/normalização determinísticos, sem OCR produtivo no backend.

### RF-27 Conversão documental geoespacial

O sistema deve permitir converter PDF com texto OCR fornecido pelo frontend para GeoJSON e shapefile ZIP para GeoJSON usando endpoints próprios. O endpoint SIGEF aceita a ROI GeoJSON e consulta a fonte WFS configurada localmente.

### RF-28 Runtime desktop

O sistema deve disponibilizar uma versão desktop para Windows com servidor local embarcado para UI e APIs. A versão do produto no fechamento é 1.3.9 e o manifesto AppX declara 1.3.9.0; este registro não afirma que um instalador novo foi gerado ou aprovado pela Microsoft Store.

### RF-29 Saúde operacional local

O runtime desktop deve expor endpoints de health check para verificação da disponibilidade do ambiente local.

### RF-30 Telemetria e auditoria operacional

O sistema deve registrar telemetria mínima de execução e auditoria de eventos operacionais relevantes. A exportação de diagnóstico serializa JSON em partes de até 256 Ki caracteres, sem truncar o conteúdo, gera Blob e transmite partes pelo IPC para gravação sequencial em disco. O diagnóstico completo ainda é carregado em memória; copiar para clipboard ainda usa `JSON.stringify` integral.

## 3. Evidências e limites desta revisão

- O fluxo manual interativo de ponta a ponta permanece pendente de validação E2E.
- Em `uso_solo`, o run `run_1793465688203_ai58f7` teve 180 polígonos, cobertura da ROI de `0.9999999991385117`, sobreposição total de `1.741706e-10 m²` e zero polígonos inválidos ou kinks.
- Em `cobertura`, o run `run_1793467145186_c2714a` corrigiu 132 feições para 134 após divisão de uma feição, removeu `109.15199579 m²` de sobreposição e levou `176.8 ms` na correção. A exportação observada continha 134 feições válidas, anéis fechados e zero kinks; sobreposição `4.8678757897e-9 m²` e área fora da ROI `1.67875284e-11 m²`; distribuição: 104 alta, 28 média e 2 baixa.
- A inspeção visual de `uso_solo` foi aprovada; isso não representa aprovação integral dos limiares heurísticos. A execução estrita mais recente teve 3 de 17 verificações abaixo dos alvos de confiança, fragmentação e proporção de qualidade alta. Não há benchmark real que autorize afirmar aprovação de precisão semântica.

