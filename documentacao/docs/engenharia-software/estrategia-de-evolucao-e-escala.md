# Estrategia de Evolucao e Escala

## Estado do ciclo 31/10/2026 — v1.3.9

Este resumo descreve comportamento implementado e evidencia observada. Nao e plano interno de sprint, certificacao, benchmark aprovado ou anuncio de instalador.

### Uso do Solo: segmentacao congelada apos aprovacao visual

- `classMap` raster e o caminho principal para toda a ROI; contornos dirigidos 4-conectados preservam holes e componentes diagonais.
- Reclassificacao de ruido nao remove celulas; vertices compartilhados sao suavizados sem alterar junctions/borda da ROI.
- O caminho raster nao utiliza filtros de edificacoes, inferencia geometrica, fusao multi-perfil, consolidacao final automatica por classe, mascara agregada de floresta ou pos-processamento geometrico destrutivo.
- Cobertura final e verificada e residuos sao preenchidos dentro da ROI; nao se preenche terreno.
- A execucao `run_1793465688203_ai58f7` teve 180 poligonos, coverage `0.9999999991385117`, overlap `1.741706e-10 m²` e zero invalidos/kinks; o usuario aprovou visualmente o resultado.
- QA estrito falhou em 3/17 checks de confianca, fragmentacao e qualidade alta; nao ha benchmark real. A segmentacao permanece congelada enquanto a revisao/classificacao manual segue disponivel em ambos os presets.

### Cobertura: correcao topologica sem alterar deteccao

- A etapa exclusiva do preset recorta na ROI, prioriza maior confianca com desempate estavel, subtrai overlaps e preserva todas as partes/holes/propriedades.
- A execucao real mais recente `run_1793467145186_c2714a` mudou de 132 para 134 features por split, removeu `109.15199579 m²` de overlap, fez um reparo e exportou sem invalidos/kinks/rings abertas.
- A etapa nao gera novas deteccoes nem preenche terreno. Falhas sao atomicas, diagnosticadas e notificadas sem substituir os originais.
- Nao usar a execucao anterior de 132→135/148.46 m² como baseline atual.

### Revisao manual, diagnostico e risco residual

- Classificacao/confirmacao manual atualizam a UI antes da captura/persistencia de feedback; a captura e o registro sao diferidos.
- Exclusao usa lookup atualizado apos confirmacao, remove layers recursivamente e limpa selecao; holes sao mantidos e cancelamento restaura a geometria.
- Testes interativos de ponta a ponta da edicao manual nao foram realizados.
- Export diagnostico em arquivo usa chunks e escrita IPC em partes; a sessao ainda ocupa memoria e clipboard ainda usa stringify integral.
- Dependencias raiz/API foram atualizadas; auditoria pontual anterior reportou zero vulnerabilidades, sem garantia continua.
- Versao declarada `1.3.9` / AppX `1.3.9.0` preservada; sem novo instalador, submissao ou commit neste ciclo.

---

## O que precisa ser protegido

Antes de qualquer escala, estas verdades do produto devem permanecer intactas:

- o pipeline principal precisa continuar operavel e auditavel;
- a extracao deterministica e especifica por preset: WASM em Cobertura e raster `classMap` em Uso do Solo, com fallback WASM;
- o desktop continua sendo canal de distribuicao relevante;
- a persistencia local continua prioridade para operacao;
- APP (Area de Preservacao Permanente) permanece local por instalacao desktop em `localStorage`; runs/feedback/telemetria mantem continuidade local.

---

## Etapa 1: modularizacao de orquestracao

### Modulos extraidos de `app.js` (concluido)

| Modulo | Arquivo | Status |
|---|---|---|
| `AppBoundaryManager` | `app-boundary-manager.js` | Concluido |
| `FeatureFlagManager` | `feature-flag-manager.js` | Concluido |
| `PresetManager` | `preset-manager.js` | Concluido |
| `StateManager` | `state-manager.js` | Concluido (fase 1: estado central + compatibilidade por referencia) |
| `VectorizationPipeline` | `vectorization-pipeline.js` | Concluido (fase 1: fronteira de pipeline + delegacao de core) |

**`AppBoundaryManager`** encapsula todo o ciclo de vida da camada de referencia topografica: estado interno, exibicao no mapa e persistencia local por instalacao desktop. Recebe dependencias por factory (`createAppBoundaryManager`).

**`FeatureFlagManager`** centraliza: flags persistidas em localStorage, guardrails do modo assistivo local, auditoria operacional e benchmark de aprovacao por preset. Usa `initFeatureFlagManager({ syncConfigField })` para injetar a sincronizacao com `CONFIG`.

**`PresetManager`** centraliza: definicoes de valores por perfil (`PRESET_DEFINITIONS`), poly-quality flags por perfil, defaults de reset de CONFIG, e a logica de `aplicarPreset` / `resetarParametros` via factory `createPresetManager(deps)`. Recebe callbacks de leitura/escrita de CONFIG e funcoes hoistadas como dependencias.

**`StateManager`** centraliza o estado mutavel da sessao (`modoVetorizacao`, `geojsonFeatures`, `manualPolygonFeatures`, `activeRunId`, `activeRunStartedAt`, `currentSelectionMaskFeature`) mantendo compatibilidade com callsites existentes por referencias estaveis de arrays.

**`VectorizationPipeline`** define uma fronteira explicita para o fluxo `processarAreaDesenhada` via `createVectorizationPipeline({ executeCore })`, permitindo evoluir o desacoplamento interno sem quebrar a interface publica.

### Pendencias residuais da Etapa 1 (desacoplamento fino)

**`StateManager` (fase 2)** — migrar os callsites remanescentes que ainda escrevem estado direto em `app.js` para metodos de intencao (ex.: `registrarResultadoAuto`, `registrarFeatureManual`, `limparExecucaoAtual`) e consolidar aliases de estado.

**`VectorizationPipeline` (fase 2)** — extrair o corpo de `processarAreaDesenhadaCore` para o modulo dedicado por subetapas (captura ROI, preprocessamento, chamada WASM, pos-processamento e persistencia), reduzindo dependencias diretas de DOM.

**Criterio para concluir a fase 2:** concluir Etapa 3 (testes por fluxo de vetorizacao automatica), para que qualquer regressao seja detectada objetivamente durante o desacoplamento interno.

---

## Etapa 2: contratos tecnicos explicitos (concluido)

Documentos criados em `docs/contratos/`:

| Documento | Conteudo |
|---|---|
| `wasm-contract.md` | Assinatura de `vetorizar_imagem`, invariantes de saida, parametros CONFIG que influenciam o WASM |
| `storage-keys.md` | Todas as chaves localStorage e IndexedDB com modulo canonical e proposito |
| `api-schemas.md` | Request/response de `/api/pdf-to-geojson`, `/api/shp-to-geojson` e `/api/desktop/health` |
| `app-boundary-firestore.md` | Contrato vigente da camada de referencia topografica local por instalacao desktop |

---

## Etapa 3: observabilidade e testes por fluxo (em andamento)

Status atual:

- checks `qa:uso-solo:topology`, `qa:cobertura:topology` (Turf vendorizado real) e `qa:geo-postprocess:nms` passaram neste ciclo, junto com lint/build;
- exportacao diagnostica para arquivo usa serializacao em chunks e IPC por partes; ainda carrega sessao/archive em memoria e clipboard ainda usa stringify integral;
- nao houve teste interativo E2E de edicao manual, benchmark real com ground truth, novo instalador, submissao ou commit;
- a execucao de Uso do Solo foi aprovada visualmente, mas o modo estrito falhou 3/17 checks de confianca/fragmentacao/qualidade alta. Nao reduzir thresholds para declarar aprovacao;
- a correcao topologica de Cobertura foi exercitada em uma execucao real; nao muda deteccoes e os splits de parte nao sao novos objetos detectados.

Lacunas ainda relevantes:

- executar teste manual interativo de classificacao, confirmacao, cancelamento e exclusao;
- obter benchmark com amostras e ground truth revisados para ambos os presets;
- validar smokes de artefatos NSIS/AppX em instaladores reais quando um pacote for produzido;
- continuar desacoplamento de `StateManager` e `VectorizationPipeline` com cobertura de regressao.

**Objetivo:** detectar regressao cedo sem confundir verificacao topologica/visual com qualidade de deteccao, e concluir o desacoplamento interno de `StateManager` e `VectorizationPipeline` com seguranca.

---

## Etapa 4: escala de produto (pendente)

Depois de modularizar e formalizar contratos, o sistema estara mais apto para:

- separar pacotes por dominio;
- adicionar novos presets com menor risco (basta adicionar entrada em `PRESET_DEFINITIONS`);
- ampliar suite documental e operacional;
- evoluir dashboard, metricas e configurabilidade.

### Integração IAT / GeoPR

O catálogo e o painel integram o build desktop. A integração não é uma
dependência dos fluxos de ortofotos locais ou de servidores compatíveis.

Mapeamento 10 e Alto Iguaçu entregaram pixels em amostras dos serviços
oficiais. Pró-Atlântica permanece disponível só como referência de catálogo.

O usuário pode vetorizar quando já possui a autorização aplicável, mediante
confirmação na fonte ativa. A integração não certifica direitos, cobertura
integral nem precisão posicional. O
[registro interno da sprint](../interno/sprint-integracao-iat-geopr.md)
preserva o escopo e as evidências de teste.

---

## Invariantes que nao devem ser violados

- Nao reescrever a interface inteira antes de ter testes por fluxo.
- Nao alterar a segmentacao visualmente aprovada de `uso_solo` por perseguicao de metricas sem referencia.
- Nao confundir os caminhos por preset: WASM inicial em `cobertura`, raster `classMap` principal em `uso_solo`.
- Nao introduzir dependencias remotas obrigatorias para fluxos desktop locais.
- Nao introduzir mais globais e estados implicitos para acelerar entrega.

---

## Guia de decisao para novas features

Antes de adicionar qualquer funcionalidade relevante, responder:

1. ela mexe no contrato do WASM? (ver `docs/contratos/wasm-contract.md`)
2. ela muda o limite entre IndexedDB, localStorage e cache operacional? (ver `docs/contratos/storage-keys.md`)
3. ela exige novo preset ou altera guardrails existentes? (ver `preset-manager.js`)
4. ela cria nova dependencia obrigatoria para desktop?
5. ela aumenta ainda mais a responsabilidade de `app.js`?

Se a resposta for sim para itens 2, 3, 4 ou 5, a feature deve vir acompanhada de atualizacao documental e validacao mais forte.

---

## Meta de maturidade de engenharia

A maturidade desejada para o Vetorizador e:

- arquitetura documentada por subsistema; **[atingido: 6 modulos + 4 contratos formais]**
- build previsivel e reproduzivel; **[atingido: lint + build limpos a cada iteracao]**
- fluxo desktop tratado como produto estavel;
- contratos tecnicos centralizados; **[atingido: docs/contratos/]**
- refatoracao guiada por risco, nao por preferencia estetica. **[pratica adotada: extracao em fases, com wrapper/boundary antes da migracao completa do core]**
