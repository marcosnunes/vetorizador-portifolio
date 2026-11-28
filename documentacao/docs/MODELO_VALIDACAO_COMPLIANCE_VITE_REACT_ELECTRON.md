# Modelo de validação e compliance — Vite + React + Node.js + Electron

> **Modelo reutilizável; não é relatório de auditoria nem certificado.**
> Todos os controles começam como **NÃO VERIFICADO**. A existência deste
> documento não comprova conformidade, segurança, aprovação de loja ou testes.

## 1. Como reutilizar

1. Copie este arquivo para a pasta de documentação do outro workspace.
2. Use o prompt da seção 2 para solicitar a adaptação ao Copilot.
3. Revise os campos `[PREENCHER]`, os comandos reais e a aplicabilidade.
4. Execute a validação em um ciclo separado, autorizado, e registre evidências.
5. Preserve o histórico: resultados antigos não aprovam automaticamente a versão atual.

### Origem e limites da adaptação

Este modelo foi inspirado nos documentos do Vetorizador:
[certificação e compliance](CERTIFICATION_AND_COMPLIANCE.md),
[auditoria de empacotamento](BUILD_AND_PACKAGING_AUDIT.md),
[guia Windows Store](WINDOWS_STORE_GUIDE.md) e na estrutura de seu manifesto Windows.
Esses links são referências de origem; remova-os ou substitua-os ao copiar
o modelo para um workspace onde os documentos não existam.

Foi reaproveitada a separação entre engenharia, pacote instalado, assinatura,
WACK e certificação de distribuição. **Não foram transferidos** identidades
Store, certificados, versões, resultados de testes, rotas, portas, licenças,
regras de persistência local ou funcionalidades de mapas, PDF, OCR, IA e WASM.
O projeto de origem não estabelece padrões React para o outro aplicativo;
os itens React abaixo são critérios a verificar, não controles herdados.

Windows é a referência de empacotamento deste modelo. Se o outro app também
distribuir para macOS/Linux, adapte os gates de assinatura, instalação e atualização
dessas plataformas. NSIS e MSIX são opcionais conforme o canal real.

## 2. Prompt para adaptar no outro workspace

Copie e cole no chat do Copilot, anexando este arquivo:

```text
Adapte o documento MODELO_VALIDACAO_COMPLIANCE_VITE_REACT_ELECTRON.md
ao aplicativo deste workspace.

Nesta primeira etapa, altere apenas a documentação. Não implemente correções,
não instale ferramentas, não execute builds/testes/audits de rede, não gere
pacotes, não instale certificados e não publique nada.

Leia as instruções do repositório e inspecione a arquitetura e os arquivos reais:
manifestos de dependências, lockfiles, scripts, configuração Vite/React,
Electron main/preload/renderer, backend Node, persistência, testes, CI,
empacotamento, manifesto Windows e documentação de privacidade/licenças.
Não abra nem reproduza conteúdo de chaves privadas, PFX, .env ou segredos.

Substitua os campos preenchíveis apenas com fatos verificados. Mapeie cada
controle aos arquivos/símbolos existentes. Descubra os comandos reais sem
presumir que os scripts do Vetorizador existem aqui. Inspecione efeitos colaterais
dos scripts antes de recomendar execução.

Não copie identidades Store, certificados, versões, portas, resultados,
regras de persistência nem módulos específicos do projeto de origem.
Não imponha arquitetura local-only se este aplicativo usa serviços remotos.

Classifique os controles como NÃO VERIFICADO, PARCIAL, APROVADO, REPROVADO,
BLOQUEADO ou NÃO APLICÁVEL. Código inspecionado não equivale a teste executado.
Justifique itens não aplicáveis. Não invente evidências, métricas, licenças
ou certificações. Diferencie resultado atual de registros históricos.

Separe validação de fonte, build, pacote gerado, pacote instalado, assinatura,
Smart App Control, WACK e aprovação da loja. Registre lacunas e riscos sem
declarar certificação legal, ISO, CMMI ou aprovação Microsoft.

Gere um documento adaptado com checklist, matriz requisito/teste/evidência,
comandos confirmados, gates de release e plano priorizado. Atualize o índice
de documentação se existir. Preserve documentos anteriores e alterações alheias.
Se uma decisão de produto, privacidade ou canal de distribuição não estiver
documentada, peça esclarecimento em vez de assumir.

Ao terminar, resuma o que foi identificado, as lacunas e os comandos que
poderão ser executados na etapa seguinte, com seus efeitos e autorizações.
```

## 3. Identificação do ciclo

| Campo | Valor |
|---|---|
| Produto e finalidade | [PREENCHER] |
| Escopo incluído / excluído | [PREENCHER] |
| Data, responsável e ambiente | [PREENCHER] |
| Commit e alterações locais incluídas | [PREENCHER] |
| Versão do app / versão do pacote | [PREENCHER] |
| Vite / React / Node.js / Electron / empacotador | [PREENCHER: versões efetivas e fonte] |
| Sistemas e arquiteturas suportados | [PREENCHER] |
| Canais: interno, site, loja, outros | [PREENCHER] |
| Artefato: caminho, tamanho e SHA-256 | [PREENCHER] |
| Situação da submissão e distribuição | NÃO VERIFICADO |

Registrar separadamente Node.js usado no build/backend e Node.js embutido
no Electron. Declarar uma faixa em `engines` não comprova teste em toda a faixa.

### Estados dos controles

| Estado | Significado |
|---|---|
| NÃO VERIFICADO | Sem evidência suficiente para concluir |
| PARCIAL | Parte do escopo possui evidência; listar o que falta |
| APROVADO | Critério atendido no ambiente/artefato identificado |
| REPROVADO | Critério não atendido; registrar resultado e impacto |
| BLOQUEADO | Verificação impedida; indicar dependência e responsável |
| NÃO APLICÁVEL | Fora do escopo real, com justificativa revisada |

Uma caixa marcada deve ter evidência vinculada. Não converter ausência de
erro, existência de configuração ou documentação de intenção em aprovação.

## 4. Arquitetura e fronteiras

- [ ] Mapear renderer React, processo main, preload, IPC e backend Node.
- [ ] Identificar como o renderer é carregado: HTTP local, protocolo próprio ou arquivo.
- [ ] Inventariar APIs, serviços auxiliares, processos nativos e recursos remotos.
- [ ] Documentar dados tratados, origem, destino, retenção, exportação e exclusão.
- [ ] Identificar IndexedDB, localStorage, arquivos, bancos e serviços remotos reais.
- [ ] Separar configurações de desenvolvimento, homologação e produção.
- [ ] Mapear fluxo de autenticação, permissões, atualização e recuperação.
- [ ] Definir contratos de entrada/saída e comportamentos de erro/cancelamento.

**Não presumir:** dados locais não significam ausência de risco de privacidade;
variáveis `VITE_*` e valores incorporados ao renderer não são segredos.

## 5. Validação de engenharia e experiência

### Dependências e build

- [ ] Lockfile coerente, gerenciador correto e instalação reproduzível documentada.
- [ ] Versões de runtime suportadas, compatibilidade e dependências nativas verificadas.
- [ ] Lint aprovado; type-check aprovado quando houver TypeScript.
- [ ] Build de produção aprovado, sem mascarar códigos de saída ou erros.
- [ ] Testes unitários, de integração e regressão cobrem fluxos críticos.
- [ ] Avaliar dependências de produção e de build; registrar alcance e mitigação.
- [ ] Não executar atualização ampla ou `audit fix --force` como atalho de validação.

### React / Vite

- [ ] Rotas, recarregamento, base URL, assets e imports dinâmicos funcionam no pacote.
- [ ] Effects limpam listeners, timers e requisições; unmount não deixa trabalho órfão.
- [ ] StrictMode, quando usado em desenvolvimento, não causa ações irreversíveis duplicadas.
- [ ] Estados de carregamento, erro, vazio e sucesso são distinguíveis.
- [ ] Operações assíncronas evitam duplicidade, permitem cancelamento quando previsto
      e restauram controles ao terminar.
- [ ] Entradas e conteúdo HTML não confiável são tratados de forma segura.
- [ ] Teclado, foco, rótulos, contraste e zoom verificados; automação não substitui teste manual.
- [ ] Limites de desempenho/memória definidos antes de medir, com cenário reproduzível.

### Fluxos ponta a ponta

- [ ] Inicialização fria/quente, encerramento, reabertura e múltiplas instâncias.
- [ ] Criar, editar, salvar, importar e exportar dados conforme as funcionalidades reais.
- [ ] Arquivos grandes, inválidos, Unicode, caminhos longos e permissões negadas.
- [ ] Falha de rede, serviço indisponível, timeout, cancelamento e falta de espaço.
- [ ] Persistência após reinício, migração de esquema e restauração de backup.
- [ ] Fallbacks identificados explicitamente; sucesso do fallback não aprova o fluxo primário.

## 6. Controles de segurança a verificar

Checklist de adaptação, **não achados de vulnerabilidade deste workspace**.
Exceções arquiteturais devem ter justificativa, risco residual e aprovação.

- [ ] Renderer com `contextIsolation: true`, `nodeIntegration: false` e sandbox
      quando compatível; conferir a configuração efetiva de cada janela.
- [ ] Preload expõe APIs mínimas via `contextBridge`, sem acesso genérico ao Node/IPC.
- [ ] IPC valida canal, remetente, argumentos, autorização e limites de operação.
- [ ] Navegação, novas janelas, links externos e protocolos têm política explícita.
- [ ] Permissões são negadas por padrão e concedidas somente quando necessárias.
- [ ] CSP compatível com produção; sem exceções amplas adicionadas para esconder erros.
- [ ] Código remoto, CDN, webviews e atualizações têm fronteiras e integridade avaliadas.
- [ ] Serviço exclusivamente local faz bind em loopback; Host/origem/autorização
      são verificados conforme o protocolo. CORS isoladamente não é autenticação.
- [ ] APIs remotas, se existirem, usam TLS, autenticação, autorização e limites adequados.
- [ ] Leitura/escrita de arquivos valida caminhos, tamanho, extensão/conteúdo e destino.
- [ ] Processos filhos não interpolam entradas em shell e são encerrados corretamente.
- [ ] Downloads, arquivos compactados e URLs são tratados como entrada não confiável.
- [ ] Tokens/chaves não aparecem no bundle, logs, evidências ou instalador.
- [ ] DevTools, endpoints de diagnóstico e sourcemaps seguem política de distribuição.
- [ ] Logs são úteis, limitados e sanitizados; não registram conteúdo sensível por padrão.
- [ ] Riscos residuais e limites do modelo de ameaça são documentados.

## 7. Privacidade, licenças e conformidade

Esta seção é uma triagem técnica/documental. Conclusões jurídicas e alegações
formais de conformidade exigem avaliação competente e evidências próprias.

- [ ] Inventário de dados pessoais, finalidades e papéis de tratamento documentado.
- [ ] Aplicabilidade de LGPD/GDPR e outras regras avaliada conforme operação real.
- [ ] Base legal, avisos e consentimento quando exigido avaliados; não presumir
      que consentimento é a base de todo tratamento.
- [ ] Política de privacidade corresponde a telemetria, serviços e retenção implementados.
- [ ] Direitos de acesso, correção, exclusão e exportação têm processo definido.
- [ ] Backups, logs, suporte, transferências e terceiros incluídos no mapa de dados.
- [ ] Procedimento para incidentes e contato de suporte definido.
- [ ] Licenças de dependências diretas/transitivas, binários, fontes, ícones,
      datasets/modelos e demais assets verificadas quando aplicáveis.
- [ ] Obrigações de atribuição, redistribuição e oferta de fonte atendidas.
- [ ] Inventário/SBOM do conteúdo distribuído e avisos de terceiros registrados.
- [ ] Termos, propriedade dos assets e permissões de uso comercial documentados.
- [ ] Acessibilidade e políticas do canal de distribuição avaliadas no escopo definido.
- [ ] Não declarar certificação ISO, CMMI, segurança universal ou aprovação de loja
      apenas por ter checklist, testes ou badges.

## 8. Empacotamento e teste instalado

### Conteúdo e reprodutibilidade

- [ ] Confirmar empacotador e targets realmente suportados pela versão instalada.
- [ ] Conferir executável Electron, renderer compilado, preload, backend e assets.
- [ ] Conferir `files`, `extraResources`, ASAR/unpack ou equivalentes do empacotador.
- [ ] Binários e módulos nativos compatíveis com arquitetura/ABI, incluindo DLLs necessárias.
- [ ] Nenhum segredo, certificado privado, fixture ou ferramenta de desenvolvimento
      indevida no payload.
- [ ] Funciona sem depender do workspace fonte, cache de desenvolvimento ou Vite dev server.
- [ ] Offline funciona apenas nos fluxos prometidos como offline.
- [ ] Registrar commit, alterações locais, versões efetivas, logs, tamanho e SHA-256.
- [ ] Pipeline propaga falhas e detecta pacote ausente, antigo ou incompleto.

### Instalação e atualização

- [ ] Instalar o artefato identificado em ambiente de teste autorizado.
- [ ] Testar início e fluxos críticos no app instalado, não apenas em `npm run dev`.
- [ ] Testar usuário padrão, privilégios exigidos, atalhos e desinstalação.
- [ ] Atualizar a instalação anterior preservando dados e identidade quando esperado.
- [ ] Mudança de identidade/canal possui estratégia de migração explícita.
- [ ] Recuperação e rollback avaliados sem presumir downgrade MSIX automático.
- [ ] Capturar falhas de startup, serviços auxiliares e logs do sistema quando pertinentes.

### Windows / Store — somente se aplicável

- [ ] Identidade, Publisher e Store ID pertencem ao outro produto, sem copiar os da origem.
- [ ] Versões do app/pacote seguem a regra do pipeline e permitem atualização.
- [ ] Executable, EntryPoint, capacidades, idiomas e versões de Windows são coerentes.
- [ ] Ícones/tiles existem, têm dimensões corretas e não usam placeholders.
- [ ] Capacidades restritas são justificadas e aceitas no canal pretendido.
- [ ] Separar assinatura de componentes nativos, instalador e pacote.
- [ ] Certificados/senhas vêm de armazenamento seguro; confiança local requer autorização.
- [ ] Certificado de desenvolvimento não comprova reputação para distribuição.
- [ ] Validar requisitos atuais de assinatura/submissão do canal, sem universalizar
      o procedimento de um projeto ou tipo de pacote.
- [ ] Executar WACK quando pertinente; registrar relatório completo, execução parcial,
      resultado geral e falhas/advertências individuais.
- [ ] Não reclassificar falhas para fazer o gate passar; exceções precisam de decisão explícita.
- [ ] Testar Smart App Control/SmartScreen quando pertinente, registrando dispositivo,
      política, certificado e escopo; não desativar proteções para aprovar o teste.
- [ ] Ausência de eventos CodeIntegrity não prova compatibilidade universal.
- [ ] Submissão, aprovação, publicação e teste do pacote distribuído são evidências distintas.

## 9. Comandos e autorizações

Preencher após inspecionar scripts, CI e documentação. Os nomes abaixo são
**exemplos**, não instruções para executar comandos inexistentes.

| Etapa | Exemplo a substituir | Comando real / diretório | Efeito e autorização |
|---|---|---|---|
| Lint | `npm run lint` | [PREENCHER] | Confirmar que não usa correção automática |
| Tipos | `npm run typecheck` | [PREENCHER ou NÃO APLICÁVEL] | Verificação sem emissão, se disponível |
| Build | `npm run build` | [PREENCHER] | Gera arquivos; inspecionar hooks |
| Testes | `npm test` | [PREENCHER] | Verificar uso de dados, processos e rede |
| Dependências | `npm audit` | [PREENCHER] | Consulta remota; requer autorização de rede |
| Pacote desktop | `npm run dist:win` | [PREENCHER] | Pode baixar, executar hooks e assinar |
| Pacote Store | `npm run dist:win:store` | [PREENCHER ou NÃO APLICÁVEL] | Identificar ferramentas e credenciais |
| Assinaturas / WACK | Ferramentas do pipeline | [PREENCHER] | Separar inspeção de alteração de confiança |
| Instalação / atualização | Procedimento do projeto | [PREENCHER] | Altera o sistema e pode afetar dados |

Não executar instalação de certificado, elevação, remoção de app/dados,
submissão ou publicação sem autorização explícita. Não transmitir código,
segredos ou dados pessoais a serviços externos como parte da validação.
Descobrir um comando não significa que ele foi executado ou aprovado.

## 10. Matriz requisito → teste → evidência

Duplicar as linhas para os controles aplicáveis:

| ID | Requisito / critério de aceitação | Verificação e ambiente | Evidência | Estado |
|---|---|---|---|---|
| ENG-01 | Lint/build/tipos sem erros no escopo definido | [PREENCHER] | [PREENCHER] | NÃO VERIFICADO |
| FUN-01 | Fluxo crítico produz saída válida e persiste conforme contrato | [PREENCHER] | [PREENCHER] | NÃO VERIFICADO |
| SEC-01 | Fronteira renderer/preload/IPC atende à política definida | [PREENCHER] | [PREENCHER] | NÃO VERIFICADO |
| PRIV-01 | Tratamento de dados corresponde ao aviso e processo definidos | [PREENCHER] | [PREENCHER] | NÃO VERIFICADO |
| LIC-01 | Conteúdo distribuído atende às obrigações de licença | [PREENCHER] | [PREENCHER] | NÃO VERIFICADO |
| PKG-01 | Artefato identificado executa em máquina sem o workspace | [PREENCHER] | [PREENCHER] | NÃO VERIFICADO |
| UPD-01 | Atualização preserva dados conforme contrato | [PREENCHER] | [PREENCHER] | NÃO VERIFICADO |
| STORE-01 | Requisitos do canal de distribuição comprovados | [PREENCHER] | [PREENCHER] | NÃO VERIFICADO |

Cada evidência deve informar data/fuso, comando e diretório, código de saída,
ambiente, versão/commit, alterações locais, artefato/hash quando pertinente,
resultado esperado/observado e limitações. Sanitizar logs e capturas antes
de compartilhar. Manter resultados atuais separados dos históricos.

## 11. Gates de release

| Gate | Condição para aprovação | Estado |
|---|---|---|
| G1 — Engenharia | Lint/build/tipos e testes aplicáveis aprovados | NÃO VERIFICADO |
| G2 — Funcional | Fluxos críticos e cenários negativos aprovados | NÃO VERIFICADO |
| G3 — Riscos e conformidade | Bloqueadores resolvidos; exceções documentadas e autorizadas | NÃO VERIFICADO |
| G4 — Pacote | Conteúdo, integridade, assinatura e instalação verificados | NÃO VERIFICADO |
| G5 — Atualização | Continuidade e migração verificadas | NÃO VERIFICADO |
| G6 — Canal | Requisitos e evidências do canal confirmados | NÃO VERIFICADO |

Um gate só pode ficar NÃO APLICÁVEL com justificativa. G1 não aprova G4;
gerar um MSIX não aprova G6; WACK PASS não significa aprovação Store.
Mudança de payload exige novo pacote e reteste proporcional. Mudança de
documentação isolada não exige reempacotamento, salvo se ela integra o payload.

## 12. Pendências e fechamento

| ID | Problema / lacuna | Impacto | Prioridade | Ação e responsável | Evidência de resolução |
|---|---|---|---|---|---|
| [PREENCHER] | [PREENCHER] | [PREENCHER] | [PREENCHER] | [PREENCHER] | NÃO VERIFICADO |

**Prioridades:** P0 bloqueia release por risco crítico/perda de dados;
P1 bloqueia requisito essencial ou do canal; P2/P3 somente podem ser adiadas
com avaliação de risco e decisão registrada. Ausência de evidência não reduz risco.

### Resumo final do ciclo

- **Validado:** [PREENCHER com escopo e evidência].
- **Reprovado ou bloqueado:** [PREENCHER].
- **Não testado / não aplicável:** [PREENCHER e justificar].
- **Riscos aceitos:** [PREENCHER com responsável e prazo].
- **Artefato liberado e canal:** [PREENCHER ou NÃO LIBERADO].
- **Certificação/submissão/publicação:** [PREENCHER com evidência ou NÃO VERIFICADO].
- **Próxima ação:** [PREENCHER].

## 13. Referências oficiais para confirmar na adaptação

Consultar a documentação correspondente às versões instaladas e as políticas
vigentes do canal; estes links não constituem evidência de conformidade:

- [Electron — Security](https://www.electronjs.org/docs/latest/tutorial/security)
- [Electron — Distribution](https://www.electronjs.org/docs/latest/tutorial/application-distribution)
- [Vite — Build](https://vite.dev/guide/build.html)
- [React — StrictMode](https://react.dev/reference/react/StrictMode)
- [Node.js — Security](https://nodejs.org/en/learn/getting-started/security-best-practices)
- [Microsoft Store Policies](https://aka.ms/storepolicy)
- [Windows App Certification Kit](https://learn.microsoft.com/windows/uwp/debug-test-perf/windows-app-certification-kit)
- [MSIX](https://learn.microsoft.com/windows/msix/)
- [ANPD](https://www.gov.br/anpd/pt-br)
- [W3C — WCAG](https://www.w3.org/WAI/standards-guidelines/wcag/)
