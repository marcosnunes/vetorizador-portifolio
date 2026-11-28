# Documentacao do Vetorizador

## Objetivo

Este diretorio consolida a documentacao funcional, arquitetural, regulatoria e de engenharia de software do Vetorizador. O objetivo e manter um ponto unico de referencia para entender o produto, operar o ambiente, evoluir a arquitetura e reduzir risco tecnico durante refinamento e escala.

## Estado do projeto — 28/11/2026

Versão de engenharia **1.4.8** e versão **1.4.8.0** declarada no manifesto
Windows atual. O pacote MSIX **1.4.8** foi gerado para submissão, ainda sem
envio ou certificação Microsoft Store. Veja o [histórico de validação Windows](CERTIFICATION_AND_COMPLIANCE.md)
para distinguir os testes já executados da versão atual.

A integração IAT / GeoPR está no build desktop. A vetorização dos mosaicos
disponíveis não exige confirmação no aplicativo; os termos do IAT continuam aplicáveis.
Consulte a [sprint IAT / GeoPR](interno/sprint-integracao-iat-geopr.md)
para as evidências de teste e limitações.

## Baseline documental histórica — 31/10/2026

Versão de engenharia **1.3.9**, manifesto Windows **1.3.9.0**. Os documentos
descrevem automação assistiva com revisão e complementação manual; aprovação
visual e topológica não equivale a benchmark de acurácia aprovado, certificação
Store ou homologação do instalador. Consulte o
[fechamento de validação](../README.md#fechamento-de-validação--31102026)
e o [painel de métricas](engenharia-software/metricas-de-software.md).

## Estrutura

### Engenharia de software

A pasta `docs/engenharia-software/` concentra a documentacao tecnica transversal do aplicativo:

- `README.md`: indice da documentacao de engenharia.
- `seguranca-superficie-de-ataque.md`: controles ativos de seguranca, endurecimento do runtime desktop e riscos residuais.
- `visao-geral-da-arquitetura.md`: arquitetura logica, subsistemas e fronteiras.
- `catalogo-de-modulos.md`: inventario dos principais arquivos, modulos e responsabilidades.
- `padrao-de-escrita-de-codigo.md`: convencoes de escrita, organizacao de modulos, observabilidade e boas praticas praticadas no codigo atual.
- `persistencia-configuracao-e-dados.md`: persistencia, configuracoes, chaves e contratos de dados.
- `dados-processados-e-protocolos.md`: inventario ponta a ponta dos dados processados no pipeline de vetorizacao.
- `presets/README.md`: engenharia de cada preset com parametros e guardrails por perfil.
- `fluxos-operacionais-e-integracoes.md`: fluxos criticos do produto e integracoes principais, incluindo confrontacao SIGEF e memorial descritivo.
	Tambem consolida as regras de UX cartografica atuais: selecao padronizada com contorno cian, multi-selecao com Shift e desambiguacao de sobreposicoes com escolha explicita.
- `build-empacotamento-e-runbooks.md`: build, empacotamento, distribuicao e operacao local.
- `estrategia-de-evolucao-e-escala.md`: riscos, direcoes de refatoracao e caminhos de escala.

### Arquitetura e padroes

- `arquitetura/padroes-gof-vetorizador.md`: leitura arquitetural por padroes GoF e passivos de engenharia observados.

### Requisitos

- `requisitos/srs-ieee-830-vetorizador.md`: SRS consolidada.
- `requisitos/cliente-chave-e-requisitos-do-cliente.md`: visao dos requisitos do cliente.
- `requisitos/requisitos-funcionais.md`: requisitos funcionais.
- `requisitos/requisitos-nao-funcionais.md`: requisitos nao funcionais.
- `requisitos/requisitos-de-projeto.md`: restricoes e requisitos de projeto.
- `requisitos/requisitos-alocados.md`: atribuicao de requisitos por subsistema.

### Contratos

- [WASM](contratos/wasm-contract.md): entrada, pixel-space e saída do núcleo.
- [APIs locais](contratos/api-schemas.md): interfaces e fronteira de OCR/parsing.
- [Persistência](contratos/storage-keys.md): bancos, chaves e continuidade local.
- [APP local](contratos/app-boundary-firestore.md): Área de Preservação Permanente;
  o nome do arquivo é legado e não indica integração Firestore ativa.

### Licencas

- `licencas.md`: licencas do produto e componentes de terceiros.

### Avaliação e conformidade

- `avaliacao-maturidade-cmm-conformidade.md`: diagnóstico documental indicativo de maturidade CMM, triagem de evidências legais e plano quantificado rumo à otimização.
- [Modelo reutilizável de validação e compliance](MODELO_VALIDACAO_COMPLIANCE_VITE_REACT_ELECTRON.md): checklist e prompt de adaptação para outro app Vite/React/Node/Electron; não representa certificação ou resultado de auditoria do Vetorizador.

### Planejamento e histórico de melhoria

- `interno/plano-acao-maturidade-cmmi-dev.md`: planejamento e evidências históricas de melhoria; metas e atividades devem ser interpretadas conforme seu status registrado, sem alegação de appraisal.
- `interno/decisao-cmmi-dev-escopo-e-alvo.md` e `interno/processo-interno-planejamento-execucao-revisao.md`: decisão e processo de trabalho.
- [Sprint IAT / GeoPR](interno/sprint-integracao-iat-geopr.md): integração desktop, histórico de testes e direitos por fonte.

O responsável autorizou preparar esses documentos para publicação no portfólio após revisão. Sua disponibilização não transforma planos em resultados nem constitui avaliação formal.

## Como usar esta documentacao

1. Comece por `docs/engenharia-software/README.md` para a visao sistemica.
2. Consulte a SRS e os requisitos para alinhamento de escopo e contrato funcional.
3. Para Windows Store e certificacao, veja `CERTIFICATION_AND_COMPLIANCE.md` e `WINDOWS_STORE_GUIDE.md`.
4. Use os runbooks e a estrategia de evolucao para orientar mudancas, refatoracoes e empacotamento.
5. Atualize estes documentos sempre que houver alteracao em arquitetura, contratos ou fluxo operacional relevante.

O upgrade futuro do instalador EXE, incluindo certificado Authenticode tradicional, GitHub privado e entrega comercial, esta isolado em `ESTRATEGIA_INSTALADOR_LOCAL_CERTIFICADO.md`. Azure Artifact Signing esta fora do escopo do projeto. Ate sua aprovacao, somente o MSIX e publicavel.

## Documentacao Recente (Ciclo de Certificacao 2026)

- `CERTIFICATION_AND_COMPLIANCE.md` — Status de certificacao Microsoft Store, issues resolvidas, roadmap
- `avaliacao-maturidade-cmm-conformidade.md` — diagnóstico de maturidade CMM e lacunas de evidência legal
- `WINDOWS_STORE_GUIDE.md` — Pipeline completo de build NSIS + MSIX com WinApp CLI
- `WINUI_COMPARISON.md` — Comparativa Electron vs WinUI 3, justificativas arquiteturais
- `BUILD_AND_PACKAGING_AUDIT.md` — registro da auditoria documental e do estado do empacotamento
- `ESTRATEGIA_INSTALADOR_LOCAL_CERTIFICADO.md` — plano inativo para assinatura e distribuicao comercial futura do EXE

## Contratos operacionais recentes

- O runtime ativo e assistivo local com fallback determinístico WASM no fluxo de vetorizacao automatica.
- O servidor local do desktop e restrito a loopback, com validacao de origem/host para reduzir abuso cross-site contra localhost.
- O empacotamento técnico mantém NSIS e o fluxo de Store gera MSIX por WinApp CLI a partir de uma distribuição Electron desempacotada. O estado da versão e a evidência de empacotamento são registrados separadamente.
- O OCR produtivo é local e compartilhado: PaddleOCR no runtime Python, com
	cliente browser usado por `Dividir`, `PDF_OCR` e `PDFtoArcGIS`.
- A certificação da Microsoft Store não deve ser inferida apenas pela existência do MSIX; o status de submissão/aprovação permanece registrado separadamente em `CERTIFICATION_AND_COMPLIANCE.md`.
- Em `uso_solo`, a saida operacional separa `MultiPolygon` em poligonos independentes para preservar selecao/edicao por mancha.
- Uniao entre manchas e uma acao manual do usuario (botao de unificacao), nao um efeito automatico para manchas distantes.
- Classificacao de poligonos manuais com atributos e rastreada no diagnostico local e exportada no GeoJSON/SHP.
- Cobertura corrige sobreposição por prioridade de confiança e recorta pela ROI;
  não preenche o terreno entre edificações.
- Uso do Solo mantém a partição raster, seus furos e vértices compartilhados,
  com verificação final de cobertura. Não aplica filtros de edificações nem
  fusão automática final de classes ao caminho raster.
- Diagnóstico exportado por partes evita uma única string JSON gigante, sem
  truncar dados; não elimina o consumo de memória do arquivo/contexto completo.
