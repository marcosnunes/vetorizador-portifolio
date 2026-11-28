# Avaliação de maturidade CMM e evidências de conformidade

**Produto avaliado:** Vetorizador Inteligente para Windows

**Data da avaliação documental:** 03/10/2026

**Versão declarada no `package.json`:** 1.3.7

**Revisão de fechamento:** 31/10/2026, baseline atual 1.3.9.
A versão e a rubrica acima pertencem à avaliação histórica. Neste ciclo,
documentação e portfólio foram alinhados à versão atual, e há regressões e
medições topológicas de amostras reais. Isso não estabelece maturity level
nem permite recalcular a rubrica como appraisal. Benchmark real, QA manual
interativa e homologação de distribuição continuam pendentes.

**Escopo:** evidências presentes neste repositório e nos documentos nele mantidos. A equipe adotou CMMI-DEV como referencial de melhoria futura; esta avaliação anterior não foi estruturada conforme o modelo CMMI.

O Vetorizador é tratado nesta avaliação como produto desktop **local-first e assistivo-local**, com extração-base determinística em Rust/WASM e fallback local. Persistência local reduz exposição remota, mas não elimina obrigações que dependam dos dados tratados ou da forma de distribuição.

## 1. Resultado executivo

Esta é uma avaliação documental preliminar, não uma appraisal CMM/CMMI, auditoria independente, certificação de produto ou parecer jurídico. Ela indica o que o repositório permite demonstrar; não confirma como a equipe executa os processos fora dele.

| Dimensão | Resultado indicativo | O que o resultado significa |
|---|---|---|
| Triagem documental anterior | **Não estabelece maturity level CMMI** | Há requisitos, runbooks, controles e scripts de QA repetíveis. A rubrica interna abaixo não foi mapeada às PAs/práticas de uma versão do CMMI-DEV e não é appraisal. |
| CMMI-DEV maturity level | **Ainda não avaliado** | A rubrica documental anterior não foi mapeada às Practice Areas e aos requisitos da versão oficial escolhida; nenhum maturity level CMMI foi estabelecido. |
| Conformidade legal | **Não atestada; evidência parcial por tema** | Há documentação de licenças e controles técnicos, mas não foi localizada uma matriz jurídica completa, evidência de avaliação por profissional habilitado ou prova de aprovação regulatória aplicável. |
| Microsoft Store | **Controles técnicos documentados; aprovação externa não confirmada nesta avaliação** | A existência de um pacote MSIX e de uma tabela de políticas não comprova, por si só, submissão aprovada ou certificação vigente. |

**Conclusão:** não há maturity level CMMI-DEV estabelecido para o Vetorizador ou para uma unidade organizacional. A rubrica e as interpretações de níveis abaixo são históricas e exploratórias; a prioridade é reconstruir a baseline com o CMMI-DEV oficial antes de qualquer afirmação de maturidade.

## 2. Método e limites

Esta avaliação antecede a escolha do CMMI-DEV e usa uma rubrica interna exploratória de dez áreas documentais. Embora os nomes dos níveis listados abaixo se pareçam com níveis de modelos de maturidade anteriores, esta análise **não** avalia o SW-CMM v1.1 nem o CMMI-DEV e não permite inferir maturity level, capability level ou readiness para appraisal. A nova baseline deve ser reconstruída contra a versão/visão oficial CMMI-DEV selecionada.

Para tornar a revisão rastreável, cada uma das dez áreas abaixo recebe uma pontuação de evidência:

- **0 — não localizada:** não foi encontrada evidência pertinente no escopo revisto;
- **1 — parcial:** há documento, requisito, controle ou script, mas a execução consistente ou seus resultados não estão demonstrados;
- **2 — demonstrada:** há processo definido, evidência de execução recorrente, responsável e resultado verificável.

A pontuação serve somente para priorizar a revisão desta documentação legada. **Não é percentual de conformidade, nota de qualidade do produto nem conversão para nível CMMI.** Uma área com 0 significa ausência de evidência revisada, não prova de que a prática inexista.

## 3. Diagnóstico por área de processo

| Área avaliada | Evidência observada | Pontos (0–2) | Lacuna principal |
|---|---|---:|---|
| Requisitos e rastreabilidade | SRS, requisitos funcionais e não funcionais, alocação e painel de métricas. O próprio painel informa que parte dos status foi inferida por análise reversa, não por cobertura de testes. | 1 | Vincular cada requisito crítico a teste executável, resultado, versão e responsável pela aprovação. |
| Planejamento e acompanhamento | Há runbooks, estratégia de evolução e scripts de prontidão. | 1 | Não se demonstrou, no escopo, baseline de plano, acompanhamento periódico de prazo/risco ou registro de desvios e ações. |
| Definição institucional do processo | Existem padrões técnicos e documentação de arquitetura, operação e dados. | 1 | Não foi evidenciada uma política organizacional versionada que defina o ciclo de vida, papéis, critérios de entrada/saída e exceções. |
| Gerência de configuração e mudanças | Git, versionamento do pacote, build e scripts de empacotamento estão presentes. | 1 | Falta evidência de revisão obrigatória, proteção de branch, rastreabilidade de mudanças e gate aplicado a todas as releases. |
| Verificação e validação | Existem verificações de vetorização, limites de benchmark, contrato de persistência, runtime assistivo, PDFtoArcGIS e saúde desktop. | 1 | Não se demonstrou uma suíte de regressão sistemática para todos os fluxos críticos nem resultados históricos por release. |
| Medição e análise | São definidos alvos como F1 ≥ 0,70, IoU ≥ 0,60 e até 60 segundos em cenários avaliados; há documentação de lacunas de observabilidade. | 1 | Os alvos não equivalem a medições contínuas: faltam baseline versionado, amostras representativas, séries temporais e tratamento de desvios. |
| Gestão de riscos e segurança | A superfície de ataque, controles do Electron, servidor local e verificações de dependências estão documentados. | 1 | As validações registradas precisam de artefatos reproduzíveis e execução recorrente vinculada às releases; risco residual precisa de dono e revisão periódica. |
| Fornecedores e licenças | Há documento de licenças e inventário de dependências diretas. | 1 | Não se demonstrou SBOM completo de dependências transitivas e runtimes distribuídos, nem verificação automática de avisos em cada pacote. |
| Privacidade e obrigações legais | Há descrição de persistência local-first, mas não foi localizada análise jurídica abrangente, inventário de dados pessoais ou procedimento documentado de direitos e incidentes. | 1 | Mapear aplicabilidade, dados, responsabilidades, retenção, transparência, atendimento e evidências de decisão jurídica. |
| Melhoria contínua | A documentação registra lacunas e scripts QA específicos; há metas técnicas para orientar análise. | 1 | Não se demonstraram ciclos fechados de melhoria com causa-raiz, experimento, medição antes/depois e validação da eficácia. |
| **Total da rubrica documental anterior** | **10 áreas avaliadas** | **10/20** | **Pontuação interna exploratória, sem relação matemática ou normativa com níveis CMMI.** |

### 3.1 Interpretação histórica da rubrica anterior — não usar para declarar CMMI-DEV

- A rubrica anterior havia descrito práticas documentais como “em transição para nível 2”, mas essa interpretação **não é uma conclusão CMMI-DEV** e não deve ser citada como maturity level.
- Os termos históricos “Inicial”, “Repetível”, “Definido”, “Gerenciado Quantitativamente” e “Otimização” não substituem as definições e os critérios da versão CMMI selecionada.
- Maturity level CMMI-DEV: **não determinado** até que uma unidade e versão do modelo sejam definidas e avaliadas contra seus requisitos.

## 4. Conformidade legal e regulatória

O caráter desktop e local-first reduz a exposição de dados em rede, mas **não cria isenção legal automática**. A aplicabilidade depende dos dados tratados, da forma de distribuição, do público, dos contratos e do papel de cada agente. As situações abaixo são triagem documental, não conclusão jurídica.

| Tema e referência | Aplicabilidade a confirmar | Evidência encontrada | Situação documental e próximo passo |
|---|---|---|---|
| **LGPD — Lei nº 13.709/2018** | Aplicável quando o produto ou seus operadores tratarem dados pessoais. Arquivos, logs, telemetria local e dados geográficos podem exigir avaliação conforme seu conteúdo e contexto. | A arquitetura documenta persistência local-first: IndexedDB para continuidade e relatórios locais, `localStorage` para APP (Área de Preservação Permanente), estado leve e telemetria. Não foi localizada uma análise de dados pessoais, bases legais, aviso de privacidade ou fluxo de direitos. | **Não atestada.** Inventariar dados e finalidades; identificar controlador/operadores e bases legais; definir minimização, retenção/exclusão, transparência, atendimento de titulares, segurança e resposta a incidentes; submeter as decisões à revisão jurídica. |
| **Marco Civil da Internet — Lei nº 12.965/2014** | A incidência deve ser avaliada conforme a oferta de serviços de conexão ou aplicações de Internet e os fluxos realmente operados. O servidor local em loopback não deve ser automaticamente tratado como serviço público de Internet. | A documentação descreve API local desktop e proxies; não foi localizada análise formal de aplicabilidade, registros ou obrigações associadas a serviços online. | **Aplicabilidade não determinada.** Mapear serviços externos, conexões e dados eventualmente coletados; obter avaliação jurídica para confirmar obrigações aplicáveis e respectivas evidências. |
| **Lei do Software — Lei nº 9.609/1998; Direitos Autorais — Lei nº 9.610/1998** | Relevantes para titularidade, licenças e redistribuição de código, bibliotecas e ativos incorporados. | `docs/licencas.md` declara licença MIT para o projeto, dupla licença do módulo Rust/WASM e relaciona dependências. A lista não é prova de inventário completo de componentes transitivos nem de que todos os avisos estejam no pacote final. | **Parcialmente documentada.** Gerar SBOM do produto e runtimes Python, conferir textos de licença e avisos exigidos, registrar origem/titularidade dos ativos e validar o conteúdo instalado em NSIS/MSIX antes de cada release. |
| **Código de Defesa do Consumidor — Lei nº 8.078/1990** | Relevante se houver oferta ou fornecimento em relação de consumo, inclusive conforme a forma de comercialização e comunicação do produto. | Há documentação de produto e de empacotamento, mas não foi localizada revisão de oferta, termos, suporte, limitações e comunicações ao consumidor. | **Não atestada.** Revisar descrições da loja, condições de suporte e comunicações para consistência, clareza e adequação jurídica; validar com assessoria jurídica antes de oferta comercial. |
| **Lei Brasileira de Inclusão — Lei nº 13.146/2015 e acessibilidade aplicável** | A obrigação concreta depende do serviço, público, contratos e canais de distribuição. Acessibilidade também é critério de qualidade de produto. | Não foi localizada auditoria de acessibilidade, declaração de critérios ou resultados por fluxo de teclado/leitor de tela/contraste. | **Não demonstrada.** Definir padrão de acessibilidade aplicável e auditar fluxos centrais, inclusive mapas e PDFSpliter, documentando barreiras e plano de correção. |
| **Regras Microsoft Store / Windows** | Aplicáveis ao pacote e à submissão na Store, caso essa distribuição seja usada. | `docs/CERTIFICATION_AND_COMPLIANCE.md` declara controles e status geral conforme; há scripts de build e documentação de MSIX. O índice `docs/README.md` também ressalta que MSIX não prova aprovação da Store. | **Controles documentados; aprovação não confirmada nesta avaliação.** Anexar resultado oficial de submissão/certificação, data, identidade do pacote e versão publicada. |
| **Regras técnicas INCRA/SIGEF e uso geoespacial oficial** | Condicionais: aplicam-se quando o usuário pretende usar os resultados como produto cadastral/certificável, não necessariamente a toda vetorização de imagem. | Há fluxo de integração SIGEF e exportação de dados geoespaciais descritos. Não foi localizada validação externa que declare os polígonos do Vetorizador aptos à certificação cadastral. | **Não atestada para uso cadastral oficial.** Delimitar no produto os usos suportados e validar qualquer alegação de compatibilidade com requisitos técnicos vigentes do INCRA/SIGEF. |

### 4.1 Inconsistências e ressalvas documentais

1. `docs/CERTIFICATION_AND_COMPLIANCE.md` declara “Em conformidade”, enquanto o índice `docs/README.md` orienta não inferir aprovação da Store apenas pela existência do MSIX. Até que o comprovante oficial de submissão seja anexado, o status deve ser entendido como **controles descritos**, não aprovação independente confirmada.
2. `docs/README.md` informa versão 1.2.5 na seção de contratos, diferente da versão 1.3.7 declarada no `package.json` consultado nesta avaliação. A divergência enfraquece a rastreabilidade de release e deve ser eliminada.
3. O documento de métricas registra que status de requisitos são inferidos por contrato reverso e que ainda existem lacunas de benchmark e cobertura. Portanto, seus rótulos “implementado” e metas numéricas não devem ser apresentados como resultados de teste ou certificação sem artefatos associados.

## 5. Plano quantificado anterior — substituir pela baseline CMMI-DEV

Os números a seguir são **critérios propostos pela rubrica documental anterior**, não requisitos do CMMI nem conclusão de suficiência legal. Devem ser reavaliados à luz da versão oficial CMMI-DEV escolhida e aprovados pelos responsáveis antes de virarem compromisso.

| Etapa | Entregáveis e critérios de saída propostos | Critério de conclusão |
|---|---|---|
| **A. Confirmar nível 2 / estabilizar repetibilidade** | (1) Nomear responsável e aprovador para cada processo crítico; (2) versionar critérios de release, exceções e rollback; (3) anexar log de execução de lint, build e QA a cada candidato de release; (4) rastrear requisitos críticos a verificações; (5) resolver a divergência de versão e o status de Store. | 100% das releases candidatas com checklist e artefatos datados; 100% dos requisitos classificados como críticos ligados a pelo menos um teste ou verificação manual registrada; nenhuma alegação de aprovação sem comprovante oficial. |
| **B. Institucionalizar nível 3 / Definido** | (1) Aprovar ciclo de vida e procedimentos comuns de requisitos, revisão, teste, release, incidentes e mudanças; (2) exigir CI para PRs e releases com lint, build, verificações QA e análise de dependências/licenças; (3) registrar dono, exceções e evidências; (4) definir protocolo de benchmark e dataset versionado por preset; (5) produzir SBOM e notices do pacote. | 100% dos PRs/releases protegidos pelos gates acordados ou com exceção aprovada e registrada; 100% dos fluxos críticos com procedimento e evidência de validação; 100% dos pacotes liberados com inventário de componentes/licenças revisado. |
| **C. Estabelecer nível 4 / controle quantitativo** | (1) Coletar dados por release sobre defeitos escapados, falhas de build/QA, duração de processamento, falhas de persistência e qualidade geométrica; (2) definir baseline por fluxo/preset; (3) analisar tendência e variação; (4) estabelecer limites de alerta e responsável por ação. | Pelo menos **3 releases consecutivas** com dados comparáveis e revisão registrada; **100% dos fluxos críticos** com baseline e limites de alerta aprovados; todo desvio fora do limite com análise e ação rastreáveis. Metas de qualidade existentes (F1 ≥ 0,70, IoU ≥ 0,60 e tempo ≤ 60 s) devem ser confirmadas por amostras representativas e resultados reproduzíveis antes de contar como atingidas. |
| **D. Demonstrar nível 5 / Otimização** | (1) Fazer análise de causa-raiz de defeitos relevantes e recorrentes; (2) selecionar melhorias preventivas com hipótese e métrica de sucesso; (3) medir antes/depois; (4) incorporar mudanças eficazes ao processo padrão; (5) revisar riscos, dependências e obrigações legais periodicamente. | No mínimo **2 ciclos de melhoria medidos por trimestre durante 2 trimestres consecutivos**; para cada ciclo, registrar baseline, causa, intervenção, resultado e decisão de incorporar/reverter; demonstrar redução ou controle de ao menos um indicador prioritário sem regressão nos demais gates. O critério deve ser ajustado ao volume real de releases e incidentes. |

### 5.1 Backlog mínimo de conformidade a fechar

Antes de declarar conformidade legal ou regulatória, concluir e manter evidência de **7 pacotes de trabalho**:

1. **Mapa jurídico e de aplicabilidade:** norma, obrigação, responsável, evidência, revisão e justificativa para requisitos não aplicáveis.
2. **LGPD e privacidade:** inventário de dados e finalidades, papéis, bases legais, transparência, retenção/exclusão, direitos e incidentes.
3. **Licenças e cadeia de fornecimento:** SBOM completo do desktop, backend e runtime local; textos/notices; processo de atualização e análise de vulnerabilidade.
4. **Consumidor e distribuição:** revisão jurídica de descrição, suporte, limitações, termos e eventual oferta comercial.
5. **Acessibilidade:** padrão-alvo, auditoria de fluxos prioritários, lista de barreiras e verificação das correções.
6. **Store e assinatura:** comprovantes oficiais de submissão/resultado e evidências reproduzíveis por versão e identidade de pacote.
7. **Uso geoespacial/SIGEF:** limites de uso declarados, requisitos técnicos aplicáveis e validação formal antes de qualquer alegação de aptidão para certificação cadastral.

**Critério de fechamento:** 7/7 pacotes com responsável, decisão de aplicabilidade, evidência datada e revisão definida. Isso mede cobertura da avaliação documental, **não significa que todas as leis se aplicam nem garante conformidade jurídica**.

## 6. Evidências a preservar por release

Para tornar as próximas avaliações auditáveis, arquivar junto à versão liberada:

- commit/tag, versão do produto, ambiente e dependências resolvidas;
- resultado de lint, build e scripts QA aplicáveis, com código de saída;
- resultados do dataset de benchmark e identificação/versionamento das amostras;
- SBOM, avisos de licença, assinatura/verificação do pacote e hashes dos artefatos;
- aprovação de release, exceções, riscos aceitos e comprovante da Store quando aplicável;
- revisão da matriz legal e registro de incidentes ou ações corretivas relevantes.

## 7. Referências

### Fontes internas revisadas

- [Métricas de software](engenharia-software/metricas-de-software.md) — rastreabilidade, metas e lacunas de observabilidade.
- [Requisitos não funcionais](requisitos/requisitos-nao-funcionais.md) — metas declaradas de qualidade e operação.
- [Segurança e superfície de ataque](engenharia-software/seguranca-superficie-de-ataque.md) — controles do runtime local e verificações registradas.
- [Certificação e compliance](CERTIFICATION_AND_COMPLIANCE.md) — controles e declarações sobre Store.
- [Licenças](licencas.md) — licenças declaradas para o produto e componentes.
- [Índice da documentação](README.md) — organização e ressalva sobre aprovação da Store.

### Legislação e modelo

- [Lei nº 13.709/2018 — Lei Geral de Proteção de Dados Pessoais](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm)
- [Lei nº 12.965/2014 — Marco Civil da Internet](https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm)
- [Lei nº 9.609/1998 — proteção da propriedade intelectual de programa de computador](https://www.planalto.gov.br/ccivil_03/leis/l9609.htm)
- [Lei nº 9.610/1998 — direitos autorais](https://www.planalto.gov.br/ccivil_03/leis/l9610.htm)
- [Lei nº 8.078/1990 — Código de Defesa do Consumidor](https://www.planalto.gov.br/ccivil_03/leis/l8078compilado.htm)
- [Lei nº 13.146/2015 — Lei Brasileira de Inclusão da Pessoa com Deficiência](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13146.htm)
- [CMMI Institute — visão geral do modelo CMMI](https://cmmiinstitute.com/)

**Nota:** links legais servem para consulta das fontes normativas. A interpretação de incidência, obrigações e suficiência das medidas deve ser confirmada por assessoria jurídica com acesso ao contexto real de operação e distribuição.
