# Plano interno de ação — evolução da maturidade CMMI-DEV

> **Classificação:** planejamento e histórico de melhoria da equipe. Em 28/11/2026, o responsável autorizou preparar sua disponibilização no portfólio após revisão; o conteúdo não constitui appraisal ou nível CMMI alcançado.
>
> **Estado:** Sprint 1 encerrada em 08/10/2026 com carry-over aceito pelo patrocinador; critérios pendentes permanecem abertos no backlog. Nenhuma Sprint 2 foi planejada.
>
> **Última atualização de evidências:** 07/10/2026.
>
> **Última revisão do plano:** 08/10/2026; encerramento da Sprint 1 com pendências explícitas, aprovação do processo interno v1.0 e verificação técnica sintética do NMS. Sem aprovação de baseline ou appraisal.
>
> **Data de elaboração:** 03/10/2026.
>
> **Escopo do produto:** Vetorizador desktop Windows, pipeline local, APIs embarcadas, runtime de OCR/visão, distribuição e processos diretamente relacionados.

## 1. Objetivo e compromisso de honestidade

Este plano organiza a evolução dos processos de engenharia do Vetorizador com referência no **CMMI Development (CMMI-DEV)**. O alvo estratégico é preparar uma unidade organizacional de desenvolvimento para buscar o **Maturity Level 5 — Optimizing**, sem declarar antecipadamente que o produto ou a organização já o atingiu.

“Atender todas as exigências” significa identificar e avaliar todas as Practice Areas (PAs), práticas, grupos e requisitos de appraisal aplicáveis à versão, visão, domínio e maturity level pretendidos, preservar evidências e fechar as lacunas dos níveis predecessores. Uma lista interna de controles técnicos, sozinha, não constitui conformidade nem appraisal.

O referencial escolhido é o modelo vigente do CMMI Model Viewer para Development, não SW-CMM v1.1. Em 08/10/2026 o patrocinador escolheu esse referencial atual, mas não conseguiu confirmar se o release exibido é V2.0 ou V3.0. Foi fornecida uma lista candidata atribuída ao “CMMI v2.0 (Quick Reference Guide – 2026)”; como o Quick Reference Guide público não identifica nele essa versão e a página oficial de suporte referencia notas de release para V3.0, a associação dos IDs à versão selecionada permanece por validar. CMMI-DEV v1.3 e os IDs fornecidos para ele permanecem históricos e não serão usados como baseline atual. CMMI distingue maturity levels organizacionais de capability levels avaliados para PAs; essas escalas não são intercambiáveis. O guia público do CMMI Institute, publicado em 25/08/2026, é somente ponto de partida; conteúdo e IDs aplicáveis devem ser confirmados no Model Viewer para a versão escolhida.

O CMMI não é “certificação do produto”. Alegações formais de maturity level requerem appraisal adequado, realizado segundo as políticas e o método vigentes, para uma unidade organizacional com escopo definido. Este plano interno não substitui appraisal.

## 2. Baseline inicial

Usar os artefatos atuais apenas como fontes candidatas de evidência:

- [Avaliação documental CMM e conformidade](../avaliacao-maturidade-cmm-conformidade.md): rubrica exploratória de evidências do repositório; não é avaliação CMMI nem appraisal;
- [Métricas de software](../engenharia-software/metricas-de-software.md): requisitos, métricas e lacunas que o próprio documento identifica como inferidas;
- [Estratégia de evolução e escala](../engenharia-software/estrategia-de-evolucao-e-escala.md): observabilidade, QA por fluxo e dívida técnica;
- [Segurança e superfície de ataque](../engenharia-software/seguranca-superficie-de-ataque.md): controles e verificações documentados;
- workflows, scripts QA, requisitos, contratos, políticas, histórico de release e evidências executadas, a inventariar.

**Estado:** nenhuma PA, prática, capability level ou maturity level foi aprovada como satisfeita. O status inicial é **a avaliar** até comparação com o modelo oficial e evidências identificáveis. Documento ou script existente não prova execução recorrente.

**Importante:** a pontuação 10/20 da avaliação exploratória anterior não é pontuação CMMI, não estima maturity level e não deve ser usada em appraisal ou comunicação pública.

## 3. Controle interno de evidências

Manter um registro por requisito aplicável do modelo, contendo:

- domínio, release/versão, visão, maturity level pretendido e unidade de avaliação;
- ID oficial de PA, grupo/prática e referência à fonte autorizada;
- intenção de trabalho resumida pela equipe, sem reproduzir conteúdo detalhado restrito;
- decisão de aplicabilidade e justificativa aprovada;
- responsável, processo/artefato, evidência de implementação e evidência de execução;
- commit/release, data, ambiente, resultado e revisor da evidência;
- lacuna, risco, ação, prioridade, responsável, prazo proposto e critério de fechamento;
- capability level da PA, caso medido, separado do maturity level organizacional;
- decisão de appraisal e limite do escopo.

Estados internos permitidos: `a avaliar`, `lacuna`, `planejada`, `implementada sem evidência recorrente`, `verificada internamente`, `validada por appraisal` e `não aplicável com justificativa`.

### Regras de evidência

1. Documento descrevendo uma prática prova documentação, não execução.
2. Uma execução prova somente aquele evento; recorrência requer evidência comparável em mais de uma execução.
3. Script prova capacidade de automação; o relatório identificado prova o resultado daquela execução.
4. “Não aplicável” exige racional, aprovador e gatilho de reavaliação.
5. Não guardar segredos, dados pessoais, arquivos de clientes ou amostras cartográficas identificáveis em evidências. Preferir fixtures sintéticas ou sanitizadas.
6. Cobertura de inventário, capability level ou rubrica exploratória não pode ser convertida em maturity level.
7. Separar resultados internos, apreciação formal e certificação externa; não comunicar um como se fosse o outro.

### Pacote de evidência por release

Armazenar em `docs/interno/evidencias/` ou em artefatos de CI com retenção aprovada:

- versão, commit, workflow, ambiente e dependências;
- resultados e códigos de saída dos gates;
- rastreabilidade de requisitos/alterações até revisão e verificação;
- desvios, exceções, aprovações e ações corretivas;
- inventário de componentes/licenças quando aplicável;
- checksum e referência ao artefato de release;
- classificação, controle de acesso e retenção, sem dados pessoais ou segredos.

Não manter evidência operacional volumosa no Git sem avaliar minimização, acesso e retenção.

## 4. Mapa CMMI-DEV

Não reaproveitar a lista das 18 KPAs do SW-CMM v1.1: a estrutura e os requisitos do CMMI são diferentes. O inventário definitivo de PAs e requisitos por nível deve ser construído pela versão oficial escolhida, para a visão Development, e revisado por pessoa que tenha acesso autorizado ao conteúdo completo.

O guia oficial de referência é resumido. Na Sprint 1, reconciliar o inventário com o Model Viewer para a versão/release aprovada, registrar todos os IDs e requisitos aplicáveis ao alvo e aos níveis predecessores. Não fixar quantidade de PAs com base em resumos secundários e não copiar declarações detalhadas do modelo controlado para este documento.

| Maturity level | Intenção geral | Evidências internas a desenvolver |
|---|---|---|
| **0 — Incomplete** | Trabalho/práticas incompletos ou inconsistentes. | Delimitar a unidade e identificar lacunas; não apresentar este nível como meta de melhoria. |
| **1 — Initial** | Desempenho imprevisível e reativo. | Identificar variação, riscos, dependência de indivíduos e causas de falhas. |
| **2 — Managed** | Projetos planejados, executados, medidos e controlados no nível de projeto. | Evidenciar execução e controle das PAs/práticas exigidas na visão oficial para o nível e predecessores. |
| **3 — Defined** | Padrões organizacionais proativos orientam projetos, programas e portfólios. | Demonstrar processos organizacionais, adaptação, ativos e coordenação conforme requisitos oficiais. |
| **4 — Quantitatively Managed** | Desempenho medido e controlado quantitativamente, alinhado a objetivos dos interessados. | Demonstrar dados confiáveis, baselines, limites, análise quantitativa e decisões para PAs/processos selecionados. |
| **5 — Optimizing** | Organização estável e flexível, com melhoria contínua e adaptação a mudanças/oportunidades. | Demonstrar melhoria sistêmica, baseada em desempenho, de acordo com PAs e critérios oficiais do appraisal-alvo. |

Os maturity levels são staged e cumulativos. Um capability level individual de PA não se converte automaticamente em maturity level da unidade. A cobertura do inventário mede completude da análise, não maturidade atingida.

## 5. Roteiro e gates internos

As durações são hipóteses de planejamento, não compromisso de atingimento de nível.

| Fase | Foco | Gate interno |
|---|---|---|
| **0. Confirmar modelo e appraisal** | Confirmar CMMI-DEV, release/versão, visão, requisito do cliente/contrato, unidade, patrocinador e método de appraisal desejado. | Decisão de escopo e fonte oficial registrada; pendências com dono; sem isso, permanecer em diagnóstico interno. |
| **1. Baseline** | Avaliar nível atual sem converter evidência de código/documento em conformidade; decompor PAs e requisitos aplicáveis. | Inventário reconciliado ao Model Viewer, gaps, riscos e plano aprovado. |
| **2. Maturity Level 2 — Managed** | Institucionalizar planejamento, execução, medição e controle dos projetos dentro do escopo, conforme modelo. | Todos os requisitos aplicáveis do ML2 e predecessores revisados; evidência recorrente em entregas reais e gaps formalmente tratados. |
| **3. Maturity Level 3 — Defined** | Definir processos comuns, ativos organizacionais, adaptações e competências exigidos no modelo escolhido. | Uso/adaptação demonstrados em projetos do escopo, com revisões e tratamento de exceções. |
| **4. Maturity Level 4 — Quantitatively Managed** | Selecionar processos adequados e estabelecer objetivos quantitativos, dados confiáveis e análise. | Baselines e decisões quantitativas reproduzíveis; metas sem dados não contam como evidência. |
| **5. Maturity Level 5 — Optimizing** | Melhorar continuamente a capacidade/desempenho com mudanças avaliadas por dados e efeito observado. | Ciclos de melhoria repetidos, eficazes e alinhados aos objetivos; appraisal apropriado para alegação formal externa. |

Antes de declarar avanço de fase, revisar os requisitos oficiais aplicáveis, a qualidade da evidência e a definição de escopo. Não pular níveis com base em calendário ou percentual de checklist.

## 6. Sprint 1 — encerrada com carry-over

### Objetivo e limites

- **Nome:** Sprint 1 — Referencial CMMI-DEV, baseline e primeira trilha de evidência.
- **Estado:** encerrada em 08/10/2026 a pedido do patrocinador, com critérios incompletos e carry-over explícito. O encerramento administrativo não representa conformidade CMMI, aprovação do processo v1.0, baseline aprovada ou conclusão integral dos itens.
- **Duração planejada:** 10 dias úteis.
- **Capacidade estimada:** 20 pontos como estimativa inicial para uma pessoa; recalibrar no planejamento real.
- **Objetivo:** registrar a versão/visão/escopo CMMI-DEV, construir inventário de requisitos aplicáveis com fonte autorizada, estabelecer rastreabilidade piloto e validar um gate reproduzível de CI.
- **Fora de escopo:** alegar maturity/capability level; appraisal externo; declaração de conformidade legal; alteração de contratos; publicação de estratégia interna no portfólio; uso de dados de clientes.
- **Mudança de escopo registrada em 08/10/2026:** o patrocinador autorizou evolução técnica do aplicativo, incluindo otimizações localizadas no pipeline, desde que preservados os contratos e acompanhadas de verificação focada. A autorização não encerra a Sprint 1, não aprova baseline real e não altera os demais critérios de aceite.

### Governança e papéis atribuídos

Todos os papéis abaixo ficam atribuídos a **Marcos Roberto Nunes Lindolpho**. Essa concentração é uma decisão explícita de governança para a fase inicial; não representa revisão independente, qualificação CMMI, acesso autorizado a conteúdo controlado nem parecer jurídico.

| Papel | Responsável e limites |
|---|---|
| Patrocinador/dono do produto | Marcos Roberto Nunes Lindolpho — aprovar modelo, unidade, capacidade, escopo e decisões de governança. |
| Responsável de processo | Marcos Roberto Nunes Lindolpho — conduzir baseline, processo de trabalho, riscos e registro de decisões. |
| Engenharia/release | Marcos Roberto Nunes Lindolpho — inventariar QA/build e configurar CI reprodutível sem alterar contratos funcionais. |
| QA/revisor | Marcos Roberto Nunes Lindolpho — revisar critérios, gates, evidências e não conformidades. A autorrevisão não conta como verificação independente; usar revisor externo quando a decisão exigir independência. |
| Especialista CMMI/acesso autorizado | Marcos Roberto Nunes Lindolpho — coordenar consulta à fonte oficial e registrar lacunas. Qualificação e acesso autorizado ao conteúdo aplicável ainda precisam ser confirmados; não declarar validação especializada antes disso. |
| Jurídico/privacidade/licenças | Marcos Roberto Nunes Lindolpho — identificar e encaminhar questões aplicáveis. A atribuição não equivale a habilitação nem substitui parecer jurídico quando necessário. |

### Backlog e critérios de aceite

| ID | História | Estimativa | Critérios de aceite |
|---|---|---:|---|
| CMMI-S1-01 | Confirmar domínio, versão/release, visão, escopo da unidade e appraisal desejado | 2 pts | Decisão versionada indica CMMI Development, identificação da fonte/versão, contrato/critério do cliente, unidade e fronteiras, patrocinador, responsáveis e tipo de appraisal pretendido. Pendência bloqueia alegação formal. |
| CMMI-S1-02 | Baseline de PAs/requisitos CMMI-DEV aplicáveis | 8 pts | Inventário reconciliado com Model Viewer autorizado: todos os requisitos necessários ao alvo e predecessores, IDs, referências, aplicabilidade aprovada, status inicial `a avaliar`, evidências localizadas, gaps, responsáveis e ações. Não reproduz texto controlado nem marca item satisfeito sem evidência validada. |
| CMMI-S1-03 | Definir processo interno de planejamento, execução e revisão | 3 pts | Procedimento define papéis, planejamento, revisão da sprint, aceite, riscos/impedimentos, mudanças, QA, exceções e encerramento; equipe piloto revisa e registra aprovação ou pendências. |
| CMMI-S1-04 | Implementar gate inicial de CI | 4 pts | Workflow determinístico executa instalação pelo lockfile, lint, build e QA selecionado; logs identificam commit/job sem expor segredos; o autoteste verifica os caminhos de aprovação, reprovação e amostra insuficiente, sem ser tratado como medição. A execução remota aprovada e o teste negativo controlado estão registrados nesta seção; a execução remota que falha deliberadamente foi executada em 07/10/2026 (ver evidências). O gate de métricas reais permanece bloqueado até existir uma baseline rastreável. Não assina/publica MSIX nem usa certificados/segredos sem decisão separada. |
| CMMI-S1-05 | Piloto de rastreabilidade requisito → mudança → verificação | 3 pts | Matriz cobre vetorização automática/GeoJSON, persistência local/contrato de APP e PDFtoArcGIS; registra fonte, requisito CMMI relacionado quando aplicável, método/verificação, responsável, resultado ou lacuna, versão e limites da evidência. Execução não realizada não pode ser marcada aprovada. O piloto permanece parcial enquanto houver lacunas e validações funcionais pendentes. |
|  | **Total planejado** | **20 pts** | Estimativa sujeita à capacidade confirmada, descoberta de gaps e primeira execução no runner. |

### Evidências observadas e rastreabilidade piloto — 07/10/2026

#### Gate de CI (CMMI-S1-04)

- Execução remota `CI / Build and QA`, Windows `windows-latest`, no commit `2925275cf036e5660e1ce44a8429d27438b9a8a5`: [run 37572276061](https://github.com/marcosnunes/Vetorizador_Win_Desktop/actions/runs/37572276061) concluído com sucesso. Instalação pelo lockfile, lint, build, autoteste do validador, contrato de dados locais e guardrails assistivos passaram.
- O autoteste reportou casos sintéticos de aprovação, reprovação e amostra insuficiente. Um teste local adicional confirmou que a ausência de medições retorna `exit 1` e estado `BLOCKED`. Isso verifica rejeição fail-closed, não constitui evidência de benchmark nem uma execução remota deliberadamente falha.
- O passo de avaliação de benchmark do workflow terminou sem falha do job, mas registrou **BLOCKED**: não havia baseline real versionada.
- Em 07/10/2026, no commit `5fc2400`, foi disparada manualmente a [run 37714063639](https://github.com/marcosnunes/Vetorizador_Win_Desktop/actions/runs/37714063639) com `inject_controlled_failure=true`: o passo "Controlled failure" falhou como previsto, lint/build/QA seguintes foram ignorados e o job terminou em `failure`; nenhum defeito real, artefato publicado ou segredo estava envolvido. A recuperação foi a [run 37714292279](https://github.com/marcosnunes/Vetorizador_Win_Desktop/actions/runs/37714292279), mesmo commit, sem o input: `success`. Isso fecha o critério de execução remota deliberadamente falha; o passo de benchmark continua registrando BLOCKED (falha da run controlada não é evidência de métricas).
- Em 07/10/2026 foi adicionado `npm run qa:benchmark:draft` (`scripts/build-benchmark-draft.mjs`), que gera `qa-results/benchmark/measurements.draft.json` (local, ignorado pelo Git) a partir das capturas com ground truth, usando somente métricas gravadas pelo app e hashes conferidos. Resultado: 5 amostras elegíveis por preset; campos de proveniência (fonte, licença, versão do dataset, protocolo, método) permanecem `null` até revisão humana e o gate rejeita o rascunho. Os F1 gravados estão bem abaixo dos limites do gate; não há baseline aprovada.
- Em 07/10/2026, o índice local de capturas passou a listar 10 execuções de `cobertura` e 10 de `uso_solo`; cinco amostras distintas por preset têm ground truth, com 11 e 7 feições de referência no total, respectivamente. É avanço de coleta no mínimo técnico definido para iniciar revisão, não aprovação de baseline: as capturas permanecem locais, com `provenanceStatus` indicando revisão pendente de fonte, licença e ground truth, e `qa-results/benchmark/measurements.json` ainda não existe. Não foram copiados para este plano IDs, imagens, geometrias, coordenadas ou conteúdo das amostras.
- Em 07/10/2026, `npm run qa:vectorization:e2e -- --strict=true` foi executado com caminhos explícitos para um diagnóstico exportado e um GeoJSON de `uso_solo`: `PASS`, 35.930 entradas de diagnóstico, chamada WASM observada (máximo reportado de 28 ms), sem erros `GLOBAL` e 142 polígonos com anéis fechados. O validador não confirma vínculo de identidade entre a sessão do diagnóstico e o `runId` da captura; como essa correspondência não foi estabelecida, registrar como verificação E2E técnica aprovada para o par fornecido, mas não como prova de que ambos vieram da mesma execução.

#### Matriz piloto de rastreabilidade (CMMI-S1-05)

Responsável pelas verificações desta revisão: Marcos Roberto Nunes Lindolpho. Versão do aplicativo avaliada: `1.3.7`; para a evidência local PDFtoArcGIS, a árvore de trabalho não corresponde a um commit imutável. A execução remota de CI está identificada pelo commit e run acima.

| Requisito e fonte | Verificação / evidência | Resultado observado | Estado e lacunas |
|---|---|---|---|
| RF-11 e RP-02 — núcleo WASM e polígonos GeoJSON; [requisitos funcionais](../requisitos/requisitos-funcionais.md), [requisitos de projeto](../requisitos/requisitos-de-projeto.md) | `npm run qa:vectorization:e2e -- --strict=true` com `--diag` e `--geojson` explícitos apontando para artefatos locais. | `PASS`; 35.930 entradas, 19 eventos WASM, latência máxima reportada de 28 ms, 0 erros `GLOBAL`, 142 features `Polygon` com anéis fechados. O índice do benchmark contém 10 capturas por preset e cinco amostras distintas com ground truth por preset; o restante não tem referência. | **Verificação técnica do par fornecido aprovada, vínculo entre artefatos não demonstrado.** O validador não correlaciona a sessão do diagnóstico com o `runId` do GeoJSON. Para fechar a rastreabilidade da execução, confirmar e registrar essa associação; a revisão de fonte/licença/ground truth e a baseline `measurements.json` continuam pendentes. |
| RF-20 e RP-04 — continuidade local; [requisitos funcionais](../requisitos/requisitos-funcionais.md), [requisitos de projeto](../requisitos/requisitos-de-projeto.md) | `npm run qa:app-boundary:contract`; executado localmente e no CI remoto. | `PASS`; round-trip sintético de 6.000 feições e limites dos chunks aprovados. | **Verificado somente o contrato de serialização/chunks**; não demonstra persistência real no IndexedDB/localStorage, recuperação após reinício nem recorrência. |
| RF-27 e RP-06/RP-07 — conversão documental; [requisitos funcionais](../requisitos/requisitos-funcionais.md), [requisitos de projeto](../requisitos/requisitos-de-projeto.md), [contratos de API](../contratos/api-schemas.md) | Um PDF fornecido para teste foi renderizado localmente; PaddleOCR local produziu texto; o texto foi enviado ao parser determinístico de `/api/pdf-to-geojson`. Não guardar PDF, caminho, texto OCR nem coordenadas como evidência versionada. | Neste caso único: 4 páginas, 227 linhas OCR, confiança média 0,941; parser HTTP 200, 44 vértices e um `Polygon` com anel fechado. A tentativa separada sem OCR utilizável retornou HTTP 422 por não localizar UTM. | **Evidência parcial de um caso, não aprovação do fluxo.** A chamada testada não exercitou a integração completa do OCR no frontend/PDFtoArcGIS. O usuário informou que o fluxo conhecido ainda não está 100% correto; registrar defeitos reproduzíveis, ampliar amostras/casos e repetir o fluxo completo antes de aprovar. |
| RF-13 e contrato local assistivo; [requisitos funcionais](../requisitos/requisitos-funcionais.md) | `npm run qa:assistive:guardrail`, localmente e no CI remoto. | `PASS` para flags, configuração e presença da chamada assistiva no pipeline. | **Verificação estrutural, não inferência funcional**; falta validar runtime/modelo em execução e resultados em casos representativos. |

Os resultados desta matriz são evidências de eventos específicos, não demonstração de execução recorrente ou satisfação de requisito CMMI. A evidência do PDF descreve apenas métricas agregadas do teste; não arquivar o documento nem dados pessoais/operacionais.

### Sequência e dependências

1. **Dia 1:** CMMI-S1-01; decisões sobre versão, visão e escopo precedem baseline e appraisal.
2. **Dias 1–3:** CMMI-S1-02 e inventário de scripts, requisitos, build, workflows e políticas disponíveis.
3. **Dias 2–5:** CMMI-S1-03, usando gaps encontrados para definir processo proporcional.
4. **Dias 4–8:** CMMI-S1-04 após confirmar runner, Node, lockfile, build e condições ambientais.
5. **Dias 5–8:** CMMI-S1-05, dependente do escopo e estrutura de evidências.
6. **Dias 9–10:** revisão, execução de gates, resolução/registro de falhas, carry-over e retrospectiva.

### Definição de pronto

- Artefatos aceitos têm versão, data, autor e revisor identificáveis; quando autor e revisor forem a mesma pessoa, a limitação fica registrada e não se declara independência.
- Inventário cobre requisitos aplicáveis da fonte oficial para visão/alvo e níveis predecessores; desconhecidos permanecem gaps.
- Uma execução remota de CI reproduzível passa ([run 37572276061](https://github.com/marcosnunes/Vetorizador_Win_Desktop/actions/runs/37572276061)); a execução remota deliberadamente falha foi executada ([run 37714063639](https://github.com/marcosnunes/Vetorizador_Win_Desktop/actions/runs/37714063639), `failure` controlada) e a recuperação passou ([run 37714292279](https://github.com/marcosnunes/Vetorizador_Win_Desktop/actions/runs/37714292279)), via input `inject_controlled_failure` (somente `workflow_dispatch`). O autoteste e a rejeição local do validador não substituem esse critério.
- Rastreabilidade piloto aponta a requisito, verificação executada ou lacuna, versão e responsável.
- Logs/artefatos são verificados para não conter segredos, dados pessoais nem dados de clientes.
- Cada critério termina como `pass`, `fail`, `não executado` ou `bloqueado`.
- Nenhuma estratégia interna ou alegação de maturidade é publicada no portfólio.

### Dependências e riscos

- Confirmar permissões e branch protection; há execuções remotas aprovadas e a falha deliberada isolada foi comprovada no GitHub Actions; branch protection continua sem verificação.
- Testar compatibilidade do runner com Node suportado, lockfile, `sharp`, geração de tiles e build atual.
- Revisar as cinco capturas locais elegíveis por preset (`cobertura` e `uso_solo`): fonte/licença, sanitização, ground truth, hashes e vínculo entre artefatos. As capturas existem, mas a revisão está pendente; o gate de qualidade continua bloqueado e ainda não há baseline aprovada.
- Manter CI sem segredo separado de assinatura, MSIX e publicação, sujeitos a autorização e credenciais protegidas.
- O build escreve em `dist/`; executar em runner isolado para não sobrescrever mudanças locais.
- Confirmar acesso autorizado ao Model Viewer e disponibilidade de especialista; se indisponível, registrar bloqueio e não alegar baseline completa.
- Não tratar os limites atualmente configurados como metas validadas antes de definir e medir dados, denominadores, amostra e método.
- PDFtoArcGIS/OCR ainda não está validado ponta a ponta: a evidência atual cobre somente um documento e uma chamada local OCR→parser, e há defeitos funcionais conhecidos ainda sem caracterização e fechamento. Reproduzir os defeitos com amostras sanitizadas, cobrir entrada digitalizada e digital, renderização/OCR no frontend, normalização, extração, validação geométrica e exportação, e repetir em execuções independentes; não arquivar documentos nem texto ou coordenadas extraídos.

### Documentos produzidos em 07/10/2026

- CMMI-S1-01: [decisão de modelo, escopo e alvo](./decisao-cmmi-dev-escopo-e-alvo.md) — uso interno, alvo ML2, sem appraisal. Versão exata do modelo e acesso ao Model Viewer seguem **não confirmados** (bloqueiam alegação formal).
- CMMI-S1-03: [processo interno de planejamento, execução e revisão](./processo-interno-planejamento-execucao-revisao.md) — v1.0 aprovado pelo patrocinador em 08/10/2026; autor e revisor são o mesmo responsável, sem independência.
- CMMI-S1-02 continua **bloqueado**: há listas candidatas fornecidas pelo patrocinador, mas a versão exata e sua associação ao Model Viewer não foram confirmadas; nenhum requisito foi inventariado nem marcado como satisfeito.

### Encerramento e carry-over — 08/10/2026

O patrocinador solicitou o encerramento da Sprint 1 nesta interação. O aceite é do encerramento com pendências abaixo, não da aprovação do processo interno v1.0 nem de qualquer alegação de maturidade. A revisão foi feita pelo mesmo responsável que executou as mudanças; não houve revisão independente.

| Item | Estado no encerramento | Próxima ação |
|---|---|---|
| CMMI-S1-01 — modelo e escopo | **Parcial** — o patrocinador escolheu o modelo vigente do Model Viewer e confirmou ter acesso, mas não conseguiu confirmar se a versão selecionada é V2.0 ou V3.0. O [Quick Reference Guide público](https://www.isaca.org/resources/reference-guide/cmmi-model-quick-reference-guide), publicado em 25/08/2026, não identifica nele a versão/release completa; a página oficial de suporte do [ISACA](https://support.isaca.org/s/article/How-to-get-detailed-release-notes-about-V3-0-of-the-CMMI-Model-from-the-Model-Viewer) referencia notas de release V3.0 no Model Viewer. | Confirmar a versão/release exibida no Model Viewer e registrar a referência autorizada aplicável à visão Development, ML2 e predecessores. |
| CMMI-S1-02 — baseline de requisitos | **Bloqueado** — o patrocinador forneceu IDs de CMMI-DEV v1.3 (históricos) e uma lista candidata atribuída ao Quick Reference Guide de 2026; a versão/associação dos candidatos ainda não foi confirmada contra o Model Viewer. Nenhum requisito foi inventariado ou marcado como satisfeito. | Validar versão/release e todos os IDs/requisitos aplicáveis no Model Viewer; iniciar o inventário no estado `a avaliar`, sem reutilizar automaticamente a lista legada. |
| CMMI-S1-03 — processo interno | **Aprovado pelo patrocinador em 08/10/2026** na versão 1.0, com a ressalva explícita de que autor e revisor são a mesma pessoa. | Aplicar o procedimento nas próximas iterações; a aprovação não equivale a revisão independente ou validação CMMI. |
| CMMI-S1-04 — gate de CI | **Gate inicial verificado** no commit base `a4bcd1d` pela [run 37817565645](https://github.com/marcosnunes/Vetorizador_Win_Desktop/actions/runs/37817565645); lint e build locais passaram para as alterações atuais. O delta local ainda não tem execução remota de CI; esta sessão não criou commit nem executou push. | Após revisão/aprovação do patrocinador e criação autorizada de commit, executar CI remoto para o delta; manter o gate de benchmark real separado e bloqueado. |
| CMMI-S1-05 — rastreabilidade piloto | **Parcial** — contrato APP/local, health do desktop e teste técnico histórico de vetorização têm evidências, mas a identidade dos artefatos de vetorização não foi correlacionada. A E2E estrita atual não pôde executar: nenhum arquivo de diagnóstico foi encontrado no workspace. PDFtoArcGIS/OCR segue incompleto, sem fixture documental sanitizada disponível para esta execução. | Disponibilizar/gerar artefatos pareados de diagnóstico e GeoJSON para E2E; fornecer fixture PDF sanitizada aprovada para exercitar o fluxo completo de frontend/OCR/parser/exportação. |
| Baseline de desempenho | **Bloqueada para aceite** — existem cinco amostras locais com referência por preset, mas fonte/licença, ground truth, hashes e proveniência ainda aguardam revisão; os F1 registrados estão abaixo dos limites atuais. | Revisar amostras e proveniência, executar o gate e registrar o resultado real, inclusive `FAIL` ou `BLOCKED`; não ajustar limites para forçar aprovação. |
| Otimização NMS — cache de bounding boxes | **Implementada e verificada em fixture sintética** — a saída coincide com a implementação anterior; em 144 polígonos, chamadas `turf.bbox` caíram de 8.328 para 144. | Acompanhar o efeito em execuções reais somente após a revisão/aprovação da baseline; a contagem sintética não é alegação de melhoria de latência do aplicativo. |

#### Retrospectiva e decisão de encerramento

- **Concluído nesta iteração:** gate inicial de CI comprovado em execução remota; falha controlada e recuperação anteriormente registradas; contrato sintético APP/local, guardrails assistivos, health local do desktop, autoteste do gate de benchmark e regressão diferencial do NMS executados localmente. A otimização NMS preservou a saída no fixture e reduziu os cálculos de bbox nele.
- **Não concluído:** baseline de desempenho; inventário oficial CMMI (release V2.0/V3.0 por confirmar e lista candidata sem validação no Viewer); rastreabilidade completa da vetorização e do PDFtoArcGIS/OCR; CI remoto para o delta local ainda não commitado.
- **Decisão:** encerrar a Sprint 1 com esses itens como carry-over, conforme pedido do patrocinador. Nenhuma tarefa bloqueada é marcada como `pass`; não foi criada uma Sprint 2 porque capacidade, escopo e dependências ainda não foram planejados.
- **Limite da retrospectiva:** não houve análise de desempenho real antes/depois nem revisão independente. O resultado sintético do NMS é evidência de redução de operações no fixture, não de redução de latência do app.

#### Evidência técnica — otimização NMS

Em 08/10/2026, `npm run qa:geo-postprocess:nms` comparou a saída do NMS otimizado com uma referência da implementação anterior, usando polígonos GeoJSON sintéticos com casos isolados e sobrepostos. As saídas foram idênticas; cada uma das 144 geometrias teve seu bounding box calculado uma vez, reduzindo as chamadas de 8.328 para 144 (98,3%) neste caso. Isso mede somente a quantidade de cálculos de bounding box no fixture; não mede latência total, qualidade cartográfica ou desempenho em dados reais. Também passaram `npm run qa:app-boundary:contract` (6.000 feições sintéticas), `npm run qa:assistive:guardrail`, `npm run qa:desktop:health` (ambos endpoints HTTP 200), o autoteste sintético do gate benchmark, `npm run lint`, `npm run build` e `git diff --check`. `npm run qa:benchmark:gates` foi executado e ficou **BLOCKED** pela ausência de `qa-results/benchmark/measurements.json`, como esperado. A retomada em 08/10 mostrou que `qa-results/benchmark/measurements.draft.json` existe localmente, mas os metadados de commit, protocolo, ID/versão/fonte/licença do dataset e método continuam pendentes de decisão humana; os F1 médios registrados no rascunho estão muito abaixo dos limites atuais e não são baseline validada. `npm run qa:vectorization:e2e -- --strict=true` também foi tentado nesta retomada e falhou por ausência de arquivo de diagnóstico no workspace. O Vite reportou aviso de chunk acima de 500 kB, mas o build foi concluído.

### Evidências restantes (saídas futuras)

- confirmação da versão/release exibida no Model Viewer e validação da lista candidata fornecida pelo patrocinador;
- inventário CMMI-DEV para a versão vigente, com IDs/requisitos e gaps reconciliados com a fonte autorizada;
- revisão de fonte/licença, ground truth, sanitização, hashes e proveniência das amostras locais; depois, execução e revisão do gate de benchmark, sem presumir aprovação;
- matriz de rastreabilidade piloto completa, incluindo correlação entre diagnóstico e GeoJSON e fechamento dos gaps com evidência funcional repetida do fluxo PDFtoArcGIS/OCR;
- execução remota de CI para o delta local depois de commit autorizado;
- revisão de logs/retenção conforme política aprovada. A retrospectiva e o carry-over da Sprint 1 estão registrados acima.

Este plano não cria nem simula resultados, aprovações, treinamentos ou appraisal.

## 6A. Sprint 2 — planejada (rascunho, 08/10/2026)

- **Estado:** planejada, não iniciada; depende de aprovação do patrocinador. Autor e revisor continuam sendo a mesma pessoa (sem independência).
- **Nome:** Sprint 2 — Baseline de desempenho, rastreabilidade e controle de projeto (ML2).
- **Duração/capacidade:** 10 dias úteis; 18 pts comprometidos + 5 pts condicionais (estimativa para uma pessoa; recalibrar com a velocidade da Sprint 1, que não foi medida).
- **Objetivo:** transformar o carry-over da Sprint 1 em evidência verificável e iniciar práticas de ML2 (planejamento, monitoramento, configuração, qualidade) com métricas reais, sem alegar nível.
- **Fora de escopo:** alegar nível ou conformidade; appraisal; ajustar limites de gate para forçar PASS; processar dados de clientes.
- **Ponto de partida verificado em 08/10/2026:** CI remota passou no commit `0fc55c2` (run 37862763476). O patrocinador informou ter concluído a revisão das amostras de benchmark, mas o workspace ainda contém só `qa-results/benchmark/measurements.draft.json` (de 07/10) e `npm run qa:benchmark:gates` segue `BLOCKED`; `qa-results/` está no `.gitignore`. Portanto a baseline ainda não tem artefato rastreável.

### Backlog

| ID | História | Pts | Dependência | Critérios de aceite |
|---|---|---:|---|---|
| CMMI-S2-01 | Registrar a baseline de desempenho revisada | 2 | — | `measurements.json` (ou cópia versionada fora de `qa-results/`) com commit, protocolo, dataset (ID/versão/fonte/licença), método e hashes; `qa:benchmark:gates` executado e resultado real registrado (PASS, FAIL ou BLOCKED), sem alterar limites. |
| CMMI-S2-02 | Análise de causa do resultado do benchmark | 3 | S2-01 | Se houver FAIL: causas candidatas por preset (pré-processamento, limiares, DBSCAN, NMS, ground truth), uma hipótese priorizada e experimento controlado antes/depois no mesmo protocolo; se PASS, registrar margem e riscos. Base para ML4/ML5. |
| CMMI-S2-03 | Referencial CMMI: versão/release e IDs (timebox: meio da sprint) | 2 | Acesso ao Model Viewer | Versão/release exibida no Viewer registrada; lista candidata validada ou descartada. Se não confirmado no prazo, registrar o bloqueio, manter S2-08 fora e não inventariar. |
| CMMI-S2-04 | E2E estrita da vetorização com artefatos pareados | 3 | — | Diagnóstico e GeoJSON gerados na mesma execução, com identidade correlacionada; `qa:vectorization:e2e -- --strict=true` executado e resultado registrado. |
| CMMI-S2-05 | Fluxo PDFtoArcGIS/OCR com fixture sanitizada | 3 | Fixture aprovada pelo patrocinador | Fixture sem dados pessoais/de clientes, com origem e autorização registradas; fluxo OCR → parser → exportação executado; resultado e limites na matriz. |
| CMMI-S2-06 | Gestão de configuração e pacote de evidência por release | 3 | — | Convenção de versão/tag, changelog, itens sob controle, e pacote de evidência por release (CI, QA, benchmark, mudanças) gerado para a próxima release; local de armazenamento definido para artefatos hoje ignorados pelo Git. |
| CMMI-S2-07 | Planejamento e monitoramento da sprint | 2 | — | Métricas coletadas por sprint: pontos entregues vs. planejados, taxa de sucesso da CI, defeitos/regressões, itens bloqueados, lead time; riscos revisados no meio e no fim; relatório e retrospectiva. |
|  | **Comprometido** | **18** | | |
| CMMI-S2-08 | (condicional) Inventário de requisitos CMMI-DEV | 5 | S2-03 | Inventário reconciliado com o Viewer, status `a avaliar`, gaps e responsáveis; sem texto controlado e sem marcar requisitos como satisfeitos sem evidência. |

### Riscos

- Acesso ao Model Viewer indisponível mantém S2-03 e S2-08 bloqueados; a sprint continua útil sem eles.
- F1 muito abaixo dos limites pode exigir trabalho técnico maior que S2-02; nesse caso, replanejar na sprint seguinte em vez de relaxar limites.
- Autorrevisão: decisões que exigirem independência devem ser sinalizadas.
- Artefatos em `qa-results/` não são versionados; sem S2-06 a evidência se perde.

### Mudança de estratégia de imagery (08/10/2026)

- **Motivo:** a camada de satélite usava tiles de terceiros sem licença confirmada para uso comercial (risco de licença identificado e tratado como urgente). Alternativas avaliadas (EOX Sentinel-2, Esri, MapTiler, Mapbox, Google) tinham restrição de licença, custo ou resolução; os termos e preços citados nessa avaliação vieram de pesquisa web e **não foram verificados nas fontes oficiais**.
- **Decisão do patrocinador:** o mapa exibe o OpenStreetMap apenas como referência; a vetorização roda somente sobre ortofotos que o usuário carrega de pastas locais do Windows. O aplicativo deixa de baixar, capturar ou redistribuir imagery de terceiros. A responsabilidade pelos direitos de uso das ortofotos é do usuário.
- **Implementação:** módulo `ortho-loader.js` (GeoTIFF e JPEG/PNG + world file/`.prj`, reprojeção WGS 84 via proj4), IPC `ortho-select` em `desktop/main.cjs`, botão "Carregar Ortofoto", e `processarAreaDesenhadaCore` passando a extrair a ROI da ortofoto. Teste de unidade sintético: `node scripts/verify-ortho-loader.mjs` (UTM SIRGAS 2000, WGS 84 e SIRGAS 2000 geográficos, ROI fora, teto de resolução, world file rotacionado).
- **Riscos novos:** resolução (GSD) variável entre ortofotos, enquanto presets e guardrails foram calibrados para ~0,1–0,3 m/pixel e **não** foram normalizados por GSD; arquivos grandes (limites 1,5 GiB / 160 MP); CRS suportado limitado; sem ortofotos rotacionadas; o modo de benchmark ainda registra `roi.zoom` do mapa e precisa ser adaptado.
- **Impacto no benchmark:** o dataset anterior (capturas de mapa online) perde validade como baseline. É necessário recapturar o dataset com ortofotos fornecidas pelo patrocinador (com fonte e licença registradas) antes de preencher `datasetSource`/`datasetLicense` e rodar `qa:benchmark:gates`. S2-01 permanece bloqueado até lá. **Não validado:** o fluxo completo em uso real com uma ortofoto real no aplicativo desktop (somente testes sintéticos, lint e build).

### Evolução do carregamento de ortofotos (09/10/2026)

- **Escopo entregue:** servidores remotos WMS, ArcGIS ImageServer/MapServer (sem login), WMTS (Capabilities e KVP) e XYZ; tiles sob demanda em zoom até 24, loader com progresso, runtime `.pyrt` assinado e guia da ROI.
- **Licença:** `ortho-license.js` classifica o servidor por domínio e bloqueia a vetorização em fontes de uso não comercial; para as demais exige confirmação do usuário (heurística, não aconselhamento jurídico). Política em `docs/licencas.md`.
- **Fontes recomendadas:** `ortho-sources.json` (USGS, IGN, PDOK), verificadas em 09/10/2026 e checadas por `npm run qa:ortho-sources -- --online`. Cada fonte tem `zoomMax` e `centro`. **Não existe fonte brasileira aberta verificada**; nenhuma foi inventada.
- **Decisão revertida:** login por token ArcGIS (Copel) foi implementado, falhou por falta de permissão do serviço e foi removido.
- **Defeitos corrigidos:** zoom nativo acima do máximo do serviço (USGS z16), tiles sem retentativa e captura de ROI WMTS serial que podia travar em "Capturando imagem…" (agora 6 em paralelo, 3 tentativas, erro explícito se nada chegar).
- **Verificado:** lint, `qa:ortho-loader`, `qa:ortho-sources --online`, build e teste manual do patrocinador com as 3 fontes. **Não verificado:** benchmark (S2-01 segue bloqueado), resolução dos tiles em zoom 18–22, polígonos em zoom 21 e guia da ROI.

### Definição de pronto

Cada item tem verificação executada e registrada (inclusive resultado negativo), diff revisado, `npm run lint` e `npm run build` passando, CI remota verde e documentação atualizada. Itens bloqueados não são marcados como concluídos.

## 7. Backlog posterior por maturidade

### ML2 — Managed

- Completar mapeamento e execução de todos os requisitos aplicáveis no escopo oficial escolhido.
- Demonstrar projetos planejados, executados, medidos e controlados, com baseline, riscos, mudanças, configuração, qualidade e requisitos rastreáveis conforme as PAs do modelo.
- Demonstrar recorrência em releases reais e revisar exceções/não conformidades.
- Mapear fornecedores quando aplicável e usar somente práticas/nomenclatura da versão selecionada.

### ML3 — Defined

- Instituir processo organizacional e ativos comuns exigidos pela versão CMMI-DEV.
- Definir adaptação/tailoring, competências e treinamento.
- Demonstrar engenharia integrada, peer review e coordenação conforme o modelo aplicável.
- Registrar uso/adaptação por projetos no escopo, sem presumir estrutura de departamentos inexistente.

### ML4 — Quantitatively Managed

- Escolher processos estáveis e indicadores válidos para análise quantitativa.
- Definir unidades, denominadores, coleta, baseline, qualidade dos dados, contexto, limites e responsabilidades.
- Produzir dados comparáveis entre releases e registrar decisões quantitativas.
- Validar metas existentes de F1, IoU e tempo com protocolo/amostras reproduzíveis antes de comunicá-las como resultados.

### ML5 — Optimizing

- Identificar causas sistêmicas e priorizar ações preventivas usando evidência de desempenho.
- Avaliar mudanças de tecnologia por pilotos controlados, compatibilidade e rollback.
- Medir melhorias de processo antes/depois, avaliar efeitos colaterais e incorporar somente mudanças eficazes.
- Sustentar ciclos recorrentes alinhados a objetivos organizacionais, com appraisal apropriado se houver alegação formal.
- Reavaliar segurança, privacidade, acessibilidade, dependências e obrigações conforme o produto evolui.

## 8. Publicação futura de evidências

O portfólio é material de comunicação, não o repositório oficial de evidência. Não atualizar a página pública com estratégia, pontuação interna, baseline, estimativas ou gaps de processo sem decisão expressa.

Só publicar evidência quando:

1. identificar unidade, escopo, versão do modelo, versão do produto e data;
2. houver artefato de origem rastreável e aprovador;
3. houver revisão por pessoa diferente do executor, quando viável;
4. dados pessoais, clientes, segredos e detalhes de risco forem removidos;
5. implementação, execução interna, appraisal e publicação oficial forem distinguidos;
6. método e limitações relevantes forem divulgados sem omissão enganosa;
7. publicação for aprovada pelo dono do produto; alegações formais também pelo responsável CMMI/appraiser e jurídico conforme necessário.

Usar linguagem precisa: “processo documentado”, “gate executado no commit X”, “resultado observado em N releases” ou “appraisal CMMI para unidade/escopo X em data Y”, conforme evidência real. Não usar “certificado CMMI nível N” nem “maturidade CMMI do produto”.

## 9. Governança

- Revisar este plano no início e fim de cada sprint de maturidade.
- Rever PAs/requisitos trimestralmente e quando mudar versão do modelo, unidade, appraisal, arquitetura, dados ou distribuição.
- Atribuir prazos e donos reais somente no planejamento aprovado.
- Registrar decisões, riscos aceitos, exceções e razões com histórico.
- Escalar riscos legais, de privacidade ou segurança imediatamente.
- Fechar requisito apenas após confronto à fonte oficial e evidência no escopo.

## 10. Referências oficiais

- CMMI Institute/ISACA. [CMMI Model Quick Reference Guide](https://cmmiinstitute.com/resource-files/public/cmmi-model-quick-reference-guide), publicado em 25/08/2026.
- CMMI Institute/ISACA. [CMMI Model Viewer](https://cmmiinstitute.com/products/cmmi/cmmi-model-viewer).
- CMMI Institute/ISACA. [CMMI Levels of Capability and Performance](https://cmmiinstitute.com/learning/appraisals/levels).
- CMMI Institute/ISACA. [Published Appraisal Results System (PARS)](https://cmmiinstitute.com/learning/appraisals/results).
- [Avaliação documental CMM e conformidade do Vetorizador](../avaliacao-maturidade-cmm-conformidade.md).
- [Métricas de software](../engenharia-software/metricas-de-software.md).
- [Estratégia de evolução e escala](../engenharia-software/estrategia-de-evolucao-e-escala.md).
