# Padrões de Design do Vetorizador segundo a Gang of Four

## 1. Objetivo

Este documento registra, por contrato reverso, os padrões de design identificados no Vetorizador e aponta onde a engenharia de software precisa evoluir. O foco não é descrever uma arquitetura idealizada, mas sim o desenho efetivamente observado no código do produto.

## 2. Escopo analisado

Foram usados como base principal os módulos abaixo:

- `app.js`: orquestração do fluxo principal, estado de tela, processamento, persistência local e integração com serviços.
- `geo-postprocess.js`: pós-processamento geométrico e guardrails por cenário.
- `scene-classifier.js`: classificação de cena e apoio à escolha de preset.
- `desktop/main.cjs`, `desktop/app-server.cjs`, `desktop/preload.cjs`: runtime desktop em Electron e servidor local embarcado.
- `vetoriza/src/lib.rs`: núcleo determinístico de vetorização em Rust/WASM.
- `index.html`: composição do shell principal e dos controles de uso.

## 3. Visão arquitetural resumida

O produto combina quatro blocos principais:

1. Interface web com Leaflet e painéis de operação.
2. Pipeline determinístico com pré-processamento JavaScript e estratégias específicas por preset: WASM em Cobertura e raster `classMap` em Uso do Solo.
3. Persistência híbrida: IndexedDB para continuidade operacional local e `localStorage` para cache, telemetria leve e camada de referencia por instalação desktop.
4. Runtime desktop em Electron com servidor HTTP local para expor a interface e endpoints embarcados.

Na prática, `app.js` atua como um grande orquestrador. Isso acelera entrega, mas aumenta acoplamento e reduz a clareza das fronteiras arquiteturais.

## 4. Padrões GoF identificados

### 4.1 Singleton

### Evidências do Singleton

- `app-context.js` centraliza o `CONFIG` de runtime, o registro explícito de dependências de bootstrap e o cache de módulos dinâmicos.
- `app.js` registra `appBoundaryManager` e `presetManager` no `AppContext`, reduzindo acoplamento direto no bootstrap.
- `app-boundary-manager.js` continua encapsulando estado por instância via factory `createAppBoundaryManager(...)`, em vez de expor estado global direto.

### Composição atual do Singleton

O ponto central de composição do runtime é `app-context.js`. Ele concentra a configuração de runtime, o registro explícito das dependências de bootstrap e o cache de módulos dinâmicos usados pela aplicação desktop.

### Fronteira atual do Singleton

O estado compartilhado crítico deixou de ficar espalhado em variáveis globais implícitas, mas `app.js` continua como orquestrador principal do fluxo de vetorização e ainda concentra parte relevante das mutações de `CONFIG` e da coordenação entre módulos. Na prática, o produto opera com um singleton explícito de composição e com um orquestrador central de alto acoplamento funcional.

### 4.2 Strategy

### Evidências de Strategy

- `app.js` seleciona caminhos por preset: Cobertura usa deteccao WASM e correcao topologica final; Uso do Solo usa segmentacao raster `classMap` de toda a ROI.
- `geo-postprocess.js` aplica guardrails por cenário, variando limites de filtragem e supressão, sem pos-processamento geometrico destrutivo no raster principal do Uso do Solo.
- `scene-classifier.js` pontua cenários distintos para escolher parâmetros de processamento determinístico.
- `manual` e perfil tecnico de compatibilidade, nao um terceiro preset visivel.

### Benefício atual de Strategy

Permite adaptar o pipeline a diferentes tipos de imagem e contexto operacional sem reescrever o fluxo principal.

### Limitação de Strategy

As estratégias estão espalhadas entre arquivos e, em vários pontos, ainda aparecem como `switch` e condicionais extensas dentro do orquestrador.

### Melhoria recomendada para Strategy

Extrair um `PresetManager` com contrato estável para carregar presets, benchmark, guardrails e heurísticas por cenário.

### 4.3 Template Method

### Evidências de Template Method

- A parte comum segue captura da ROI, pré-processamento e validações; a extração e os pós-processos variam por preset. WASM é o caminho de detecção de Cobertura; `classMap` raster é a segmentação principal de Uso do Solo.
- `scene-classifier.js` segue um roteiro estável de extração de atributos, pontuação por cenário e seleção do vencedor.
- `vetoriza/src/lib.rs` aplica uma sequência determinística de simplificação, limpeza e fechamento de anel antes de gerar GeoJSON.
- `corrigirTopologiaCobertura` opera só no resultado de Cobertura: clip da ROI, prioridade estável de confiança, subtração e split de partes; não gera detecções ou terreno.

### Benefício atual de Template Method

Garante previsibilidade operacional e facilita controle de qualidade em um produto que depende de geometria válida.

### Limitação de Template Method

O template do fluxo principal está embutido em uma função grande, o que reduz reuso e dificulta observabilidade por etapa.

### Melhoria recomendada para Template Method

Criar um `GeometryProcessor` ou `VectorizationPipeline` com etapas instrumentadas e pontos de extensão explícitos.

### 4.4 Observer

### Evidências de Observer

- `app.js` usa eventos de DOM e `CustomEvent` para atualização de interface e estado.
- Mudanças manuais confirmadas atualizam a UI antes do registro de feedback diferido; o diagnóstico observa falhas e decisões sem bloquear a resposta visual.

### Benefício atual de Observer

Permite reatividade em tempo real para interface, diagnóstico e interação do usuário.

### Limitação de Observer

Os observers estão espalhados e muitas vezes sem uma camada central de eventos, o que aumenta risco de efeitos colaterais e duplicação de comportamento.

### Melhoria recomendada para Observer

Adotar um barramento de eventos interno ou uma camada de estado observável para separar eventos de domínio de eventos de interface.

### 4.5 Facade

### Evidências de Facade

- `app-boundary-manager.js` encapsula normalização, persistência local e ciclo de vida da camada de referencia no mapa.
- `desktop/preload.cjs` simplifica o acesso ao clipboard em Electron.
- `desktop/preload.cjs` e `desktop/main.cjs` expõem escrita de diagnóstico em partes via IPC, sem concatenar o arquivo em uma string única.
- `desktop/app-server.cjs` encapsula o roteamento local para APIs embarcadas e arquivos estáticos.

### Benefício atual de Facade

Reduz a complexidade visível para o restante da aplicação e padroniza integrações com infraestrutura.

### Limitação de Facade

Em alguns casos a fachada ainda vaza detalhes de implementação e depende do contexto global do browser ou do runtime.

### Melhoria recomendada para Facade

Separar fachadas por dominio: persistencia operacional local, camada de referencia topografica local-only no desktop, plataforma desktop e integracoes documentais.

### 4.6 Adapter

### Evidências de Adapter

- `app.js` normaliza payloads de feedback e GeoJSON da camada de referencia.
- `desktop/app-server.cjs` adapta chamadas HTTP locais ao formato esperado pelos handlers da API embarcada.
- O fluxo de Shapefile adapta retorno Base64 ou `ArrayBuffer` para download consistente.
- O logger adapta seu documento serializado em chunks à escrita Blob/IPC; a montagem da sessão permanece limitada pela memória disponível, e clipboard continua com stringify integral.

### Benefício atual de Adapter

Protege o núcleo do sistema contra diferenças de formato entre bibliotecas e ambientes.

### Limitação de Adapter

Os adapters estão distribuídos de forma oportunista, sem convenção clara nem testes dedicados por contrato.

### Melhoria recomendada para Adapter

Padronizar adapters por integração externa, com testes de contrato para formatos de entrada e saída.

### 4.7 State

### Evidências de State

- `app.js` controla estados operacionais como `modoVetorizacao`, `modoCapturaCoordenada`, `FEATURE_FLAGS`, camada de referencia carregada, run ativa e coleções de features.
- O shell principal ajusta a interface conforme modo simples, avançado, automático e manual.
- A exclusao manual atualiza a referencia da feature por ID apos confirmacao, limpa selecao e remove layers aninhadas; a edicao mantem holes e cancelamento restaura o original.

### Benefício atual de State

O produto mantém comportamento distinto por contexto operacional, preservando uma UX adequada tanto para operação automática quanto manual.

### Limitação de State

O estado está altamente centralizado em variáveis mutáveis no mesmo arquivo do fluxo principal, com múltiplos pontos de escrita.

### Melhoria recomendada para State

Extrair um `StateManager` com API pública pequena, histórico de transições e responsabilidade separada da UI.

### 4.8 Proxy e Lazy Loading

### Evidências de Proxy e Lazy Loading

- `app.js` usa importação dinâmica para `geo-postprocess.js` e `scene-classifier.js`.
- dependências auxiliares permanecem isoladas para reduzir impacto no bootstrap principal.

### Benefício atual de Proxy e Lazy Loading

Reduz custo inicial de carregamento e posterga dependências que só são necessárias em determinados fluxos.

### Limitação de Proxy e Lazy Loading

Não há política clara de timeout, fallback e telemetria de carregamento por dependência lazily loaded.

### Melhoria recomendada para Proxy e Lazy Loading

Criar uma camada de bootstrap com rastreamento de readiness e falhas por módulo crítico.

## 5. Anti-padrões e passivos de engenharia

### 5.1 God Object / Large Class

`app.js` concentra UI, regras de negócio, estado, persistência local, telemetria, processamento de imagem e exportação. Isso reduz legibilidade, aumenta impacto de qualquer mudança e dificulta testes unitários.

### 5.2 Acoplamento via globais de janela

O sistema usa `window.*` como API transversal entre módulos. Isso cria dependências implícitas, amplia superfície de quebra e dificulta rastreamento de chamadas.

### 5.3 Lógica de domínio misturada com UI

Vários trechos combinam cálculo, persistência, notificação, alteração visual e tratamento de erro no mesmo bloco. Isso reduz a separação entre aplicação, domínio e apresentação.

### 5.4 Fronteiras de persistência parcialmente difusas

Há uma diretriz clara de produto para usar IndexedDB em execução automática e feedback operacional local, mantendo a camada de referencia também em persistência local por instalação desktop. A fronteira entre armazenamento operacional, camada de referencia e telemetria local está mais clara, mas ainda depende de contratos de domínio mais explícitos.

## 6. Plano de melhoria de engenharia

### Curto prazo

1. Extrair `PresetManager`, `FeatureFlagManager` e `StateManager` de `app.js`.
2. Formalizar contratos de persistência para `OperacaoLocalRepository` e `AppBoundaryLocalRepository`.
3. Centralizar eventos de domínio em uma camada observável única.
4. Criar testes de contrato para adapters de GeoJSON, Shapefile e endpoints desktop.

### Médio prazo

1. Quebrar o pipeline em serviços coesos: captura, pré-processamento, vetorização, pós-processamento, exportação e auditoria.
2. Mover decisões de política e guardrails para uma camada de domínio dedicada.
3. Criar um modelo explícito de `Run`, `Feature`, `Feedback`, `AppBoundary` e `InferenceDecision`.

### Longo prazo

1. Reduzir drasticamente o uso de `window.*`.
2. Adotar composição por módulos com injeção de dependência simples.
3. Instrumentar melhor as etapas do pipeline para suporte a observabilidade, benchmark e auditoria.

## 7. Decisões de engenharia a preservar

Algumas decisões atuais devem ser mantidas porque fazem sentido para o domínio:

- A extracao deterministica permanece especifica por preset: WASM para deteccao inicial de Cobertura e `classMap` raster para Uso do Solo, com fallback por mascara/WASM somente em contingencia.
- GeoJSON de saida permanece `Polygon` com rings fechados; holes e partes devem ser preservados em operacoes topologicas.
- Cobertura usa correcao final de overlap sem gerar deteccoes adicionais; falha de validacao e atomica e preserva o resultado original.
- A segmentacao aprovada visualmente de Uso do Solo permanece congelada; nao introduzir consolidacao automatica por classe, mascara agregada de floresta ou pos-processamento destrutivo no caminho raster.
- O pipeline do PDFtoArcGIS continua determinístico e sem IA generativa no backend.
- OCR PDFtoArcGIS e orquestrado no frontend; o backend limita-se a parsing/normalizacao deterministas e nao executa OCR produtivo.
- O runtime desktop preserva um servidor local próprio para garantir compatibilidade com rotas, assets e APIs embarcadas.

## 8. Evidencia e limites de validacao do ciclo 31/10/2026

`qa:uso-solo:topology`, `qa:cobertura:topology` (Turf vendorizado real), `qa:geo-postprocess:nms`, lint e build passaram. Uso do Solo foi aprovado visualmente, mas o modo estrito falhou em 3/17 verificacoes de confianca/fragmentacao/qualidade alta. Cobertura tem uma execucao real com overlap residual quase nulo, mas sem benchmark de deteccao contra ground truth. Testes interativos E2E manuais nao foram realizados; portanto, esses sinais nao equivalem a certificacao integral.

## 9. Conclusão

O Vetorizador já apresenta uso prático de vários padrões GoF, principalmente Strategy, Singleton, Observer, Facade, Adapter e Template Method. O principal problema não é ausência de padrão, e sim o excesso de concentração de responsabilidades no orquestrador principal. A prioridade de engenharia deve ser transformar padrões hoje implícitos em módulos explícitos, testáveis e com fronteiras mais previsíveis.
