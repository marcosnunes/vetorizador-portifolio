# Certificação Microsoft Store & Compliance

## Status Atual

**Produto**: Vetorizador Inteligente (engenharia declarada 1.4.8; manifesto 1.4.8.0; MSIX 1.4.8 gerado para submissão)
**Evidência histórica abaixo**: pacote de teste 1.4.0.2, 7 de Novembro de 2026
**Plataforma**: Windows 10/11 (x64)
**Status geral**: ⚠️ O pacote histórico 1.4.0.2 foi instalado e passou no WACK geral e nas inferências locais com SAC enforced, com duas pendências opcionais. Esses resultados não comprovam empacotamento, instalação ou homologação da versão atual 1.4.8; o MSIX gerado ainda não foi submetido e a certificação de distribuição permanece separada.

O ciclo de 31/10 consolidou correções manuais, exportação de diagnóstico e
topologia de Cobertura/Uso do Solo, com lint/build e regressões aprovados.
Não gerou um novo instalador nem comprova submissão/aprovação Store, WACK,
Smart App Control ou acurácia por benchmark. O histórico abaixo mantém seu
escopo original; homologação do pacote final permanece separada.

---

## Sprint WACK — iniciada em 07/11/2026

### Reteste final local da revisão 1.4.0.2 — 07/11/2026

A revisão 1.4.0.1 foi instalada por atualização e obteve WACK geral PASS.
O teste funcional revelou limites incompatíveis com a primeira inferência:
7 segundos no frontend e 9 segundos no proxy desktop. Uma chamada fria
entrava em fallback; a chamada aquecida executava YOLO normalmente.
O frontend agora espera 125 segundos e o proxy de visão, 120 segundos,
mantendo cancelamento, erros e fallback. Um teste de regressão executa
frontend e proxy com upstream de 10 segundos, sem fallback.

O build completo seguinte falhou em `NtExecutable.generate` ao incorporar
a integridade ASAR: `Array buffer allocation failed`. A auditoria registrou
apenas 268 MB comprometíveis livres no final. O ASAR já continha as correções;
a retomada completou a integridade em processo isolado, copiou os recursos
offline, atualizou o renderer com o novo timeout e preservou o WASM unpacked.
Foram verificados 428 componentes nativos. Lint, build, dez testes Node e
quatro casos do preflight passaram. O executor auditado passou a reter o
handle do processo e rejeitar explicitamente código de saída indisponível.

O MSIX final tem **6.259.758.000 bytes**, assinatura local `Valid`,
versão **1.4.0.2** e SHA-256
`9CAF5D254680DFB9F11B4F56A6FE9715DF99FE67E4397282C0D2B51AD41083AE`.
Foi instalado por atualização da mesma família, sem desinstalação.
O novo WACK retornou `OVERALL_RESULT=PASS`, `PARTIAL_RUN=FALSE`, 22/24 testes:
as duas pendências opcionais continuam sendo uso de arquivo morto e
executáveis bloqueados. O executor estrito retorna 1; isso não significa
que todas as verificações estejam aprovadas.

No pacote instalado, a primeira inferência de cobertura respondeu como
`vision-real-yolo`, sem fallback, em 8.245 ms. Uso do solo respondeu como
`vision-real-yolo-landuse`, sem fallback, em 230 ms. Os polígonos mantiveram
anéis fechados e metadados do modelo. O OCR executou PaddleOCR e produziu
23 linhas/655 caracteres de uma captura local. O `llama-server` carregou o
modelo e gerou tokens; o smoke test não avalia qualidade ou obediência ao
prompt. A captura de mapa não é benchmark de acurácia de segmentação.

A consulta elevada ao CiTool confirmou `VerifiedAndReputableDesktop`
enforced e a política de avaliação não enforced. Entre 16:50 e 17:25:48,
não houve eventos CodeIntegrity correspondentes ao produto na consulta.
Essa evidência comprova execução local dos fluxos testados neste dispositivo,
com certificado de desenvolvimento previamente confiado; não comprova
reputação do certificado, compatibilidade universal ou aprovação Store.
Nenhuma política SAC foi desativada nesta retomada.

Evidências: `release/packaging-audit/resume-1402-20261107-1652/`
(`verified-msix.json`, `final-signing.log`, `wack-1402.xml`,
`installed-runtime-tests.json`, `ci-policies.json`, `ci-runtime-events.json`).
Os dois MSIX anteriores foram preservados, com hashes conferidos, em
`C:\Vetorizador-MSIX-Archive\2026-11-07`, liberando espaço no disco de trabalho.
A homologação local do runtime foi concluída; aprovação de todas as
verificações opcionais e certificação da distribuição não estão concluídas.
O histórico abaixo descreve tentativas anteriores, não o estado do pacote final.

### Reteste do MSIX 1.4.0 — 07/11/2026

O pacote intermediário foi reutilizado após conferir versão 1.4.0,
metadado de captura de teste e hashes dos arquivos desktop contra o fonte.
O payload não apresentou arquivos com caminhos projetados de 260 caracteres
ou mais. Os 390 componentes nativos passaram na verificação de assinatura
local após confiar no certificado de desenvolvimento autorizado pelo usuário.

O WinApp CLI foi executado diretamente, sem repetir o Electron builder.
O MSIX de teste gerado tem 6.232.118.322 bytes, assinatura `Valid` e SHA-256
`C8C7047F1C25BCEE2A81E7629FFBD9673C762CD9D693A80F6EEBFB7BCA70BD4F`.
Foi instalado por atualização, sem desinstalar a versão anterior.

O novo WACK retornou `OVERALL_RESULT=PASS`, `PARTIAL_RUN=FALSE`:
22 de 24 verificações aprovadas. Duas verificações opcionais continuam
reprovadas: uso de arquivo morto (três recursos produtivos preservados) e
executáveis bloqueados (65 mensagens de referências a APIs em binários).
O executor estrito do projeto retorna código 1 por essas pendências, mesmo
com aprovação geral da ferramenta. Não confundir esses dois resultados.

O app atualizado abriu (quatro processos Electron observados), mas as sondagens
de health de visão/OCR nas portas 11436/11437 não responderam após 35 segundos.
Isso não demonstra, isoladamente, bloqueio SAC ou falha definitiva de startup.
Teste funcional de IA/OCR sob SAC e análise das advertências opcionais permanecem
pendentes. O pacote é de desenvolvimento, não uma publicação aprovada pela Store.
As evidências estão em `release/packaging-audit/resume-20261107-144137/`
(`msix-summary.json`, `signing-recheck.log`, `wack-140.xml` e log do WACK).

### Diagnóstico e correções de runtime após o reteste

O log de startup confirmou o OCR saudável em 07/11 às 15:02:14 (horário local);
o endpoint `/health` em 11437 respondeu `provider=paddleocr-local`, `error=null`.
O endpoint 11436 respondeu como fallback Node, não como visão Python real.
Nenhum evento CodeIntegrity correspondente foi encontrado na janela de consulta;
essa ausência não comprova compatibilidade de todas as operações com SAC.

O memorial encerrou com `3221225781` (`0xC0000135`, DLL não encontrada).
O staging copiava somente `llama-server.exe`, embora a distribuição fonte
contenha DLLs irmãs, incluindo `llama-server-impl.dll`, `llama.dll` e GGML.
`copy-llama-runtime.cjs` agora preserva o launcher e todas as DLLs irmãs sem
adicionar os outros executáveis de CLI. O staging corrigido executou `--version`
com código zero; isso valida o carregamento de dependências, não a inferência.

A visão Python era encerrada pelo desktop após 15 segundos. No payload
descompactado equivalente, o startup isolado levou 40,3 segundos e respondeu
`yoloAvailable=true`. O timeout passou a 180 segundos, configurável por
`VETORIZADOR_VISION_STARTUP_TIMEOUT_MS` (mínimo 15 segundos; valor não finito
gera erro explícito). A inicialização continua assíncrona e mantém fallback
após falha. O processo auxiliar de medição foi encerrado ao terminar o teste.
Não foram modificados os scripts Python produtivos.

Os três arquivos compactados remanescentes são recursos lidos pelos runtimes;
não foram removidos ou renomeados para esconder a advertência. As mensagens
de executáveis incluem `CreateProcessW` no próprio Electron e na DLL Python,
além de `CreateProcessA` e `ShellExecuteW` em componentes distribuídos. Eliminar
essas referências exige substituir/recompilar componentes e rever a arquitetura,
não apenas retirar fixtures. O teste de APIs compatíveis já está aprovado:
as mensagens da verificação opcional não são uma falha desse teste obrigatório.

As correções acima estão no fonte e precisam de novo pacote e teste instalado.
O MSIX acima corresponde ao runtime corrigido; sua revisão de pacote é 1.4.0.0.
Para substituir essa instalação sem remover seus dados, a próxima homologação
usa a revisão 1.4.0.1, mantendo a versão de engenharia 1.4.0. A validação
funcional com inferência real, a assinatura de distribuição confiável e o
reteste final permanecem pendentes.

Baseline: instalação 1.3.9.0 assinada pela Store, testada em 06/11/2026 com
WACK 10.0.18362.1, Windows 10.0.26300.0. O XML indicou `OVERALL_RESULT=FAIL`,
com 17 verificações aprovadas e 7 reprovadas. Essa instalação não comprova
equivalência binária com a árvore fonte atual.

| Trabalho | Situação e evidência |
|----------|---------------------|
| Referência do ícone 44×44 | Corrigida no fonte para `Assets\AppList.png`; variante de 24×24 preservada. `qa:win:tiles` valida as seis imagens base referenciadas no manifesto, e o build Store executa essa validação antes do empacotamento. Ainda requer novo pacote e WACK. |
| Extração de APIs | Logs do WACK mostram `aitstatic.exe` falhando com `0x800700CE` (nome/caminho longo demais). Sem o inventário de dependências, quatro verificações foram reprovadas: manifesto, APIs compatíveis, configuração de depuração e executáveis bloqueados. Não são quatro incompatibilidades de API comprovadas. |
| Caminhos longos | O staging atual projeta 27 caminhos de arquivos com pelo menos 260 caracteres na instalação 1.3.9.0, incluindo headers de compilação Paddle/Torch e licenças. Pendente ajustar o payload e validar imports/inferência; licenças não devem ser apagadas para satisfazer o teste. |
| Arquivos compactados | Classificação iniciada. `dateutil-zoneinfo.tar.gz`, `networkx/generators/atlas.dat.gz` e `mmseg/utils/bpe_simple_vocab_16e6.txt.gz` têm consumidores no runtime. Não remover arquivos compactados indiscriminadamente; fixtures e dados produtivos exigem tratamento distinto. |
| Ambiente e empacotamento | WACK instalado permanece antigo. Os arquivos envolvidos nos erros `UNKNOWN` do electron-builder estão legíveis no diagnóstico atual; isso não demonstra resolução da causa. Memória livre baixa permanece um risco; nenhum novo MSIX aprovado foi produzido neste início de sprint. |
| Execução reproduzível | `scripts/run-wack.ps1` testa a instalação correspondente à versão fonte, registra identidade/ferramenta e valida o XML. Retorna falha para relatório parcial, vazio ou reprovado, mesmo quando `appcert.exe` retorna zero. Não reinstala o app nem substitui relatórios anteriores. |

### Retomada auditada do empacotamento 1.4.0

Na tentativa de 07/11, o Electron foi empacotado e o script informou 390
componentes nativos verificados, 330 assinados localmente. A criação do MSIX
parou ao iniciar o WinApp CLI (`spawn UNKNOWN`). Após reiniciar o VS Code,
a sondagem do Windows falhou com `0x800705AF` (recursos de memória comprometida/
arquivo de paginação insuficientes). Isso confirma esgotamento de recursos
na retomada, mas não prova isoladamente a causa do `spawn UNKNOWN` anterior.

Use `npm run dist:win:store:audit -- -Test -PreflightOnly` para verificar
pré-requisitos, e `npm run dist:win:store:audit -- -Test` para executar o build
com auditoria. Sem `-Test`, o alvo é o MSIX de submissão sem assinatura local.
Cada execução cria uma pasta exclusiva em `release/packaging-audit`, contendo
`summary.json`, amostras em `resources.jsonl` e, se o build iniciar, `stdout.log`
e `stderr.log`. O resumo é escrito antes do build e atualizado por fase; um
estado `running` sem término exige verificar o PID, não comprova sucesso ou
falha definitiva. Quando concluído, registra tamanho e SHA-256 do MSIX.

O preflight exige pelo menos 1 GiB de RAM disponível, 4 GiB de memória
comprometível disponível, espaço no volume de trabalho para duas vezes o
runtime mais 1 GiB e 1 GiB no volume do sistema. Esses limites são uma margem
preventiva, não garantia de capacidade para todo o build. Falha ao sondar os
recursos bloqueia o início. A execução não altera paginação, não encerra outros
programas, não reinstala o app e não ignora falhas. Para liberar recursos,
feche trabalhos desnecessários ou revise a paginação nas configurações do
Windows; não desative o SAC. Os logs permanecem locais e devem ser revisados
antes de compartilhamento. Este ciclo ainda não comprova aprovação WACK/SAC.

Em terminal de administrador na sessão interativa do usuário, execute
`npm run qa:win:wack -- -ReportPath "C:\QA\wack-139-novo.xml"`.
O caminho deve ser novo. Para avaliar um relatório existente sem executar testes,
use `npm run qa:win:wack -- -ReportPath "C:\QA\wack-139-novo.xml" -ValidateReportOnly`.
O comando testa o pacote já instalado, não o código fonte ainda não empacotado.

Condição de encerramento: gerar e identificar o pacote corrigido, executar
regressões pertinentes e obter relatório completo aprovado no WACK. A verificação
funcional sob Smart App Control permanece separada: a política enforced foi
confirmada em 06/11, mas a avaliação expirada da Store impediu a ativação do app
(`0x803F800A`). Acesso negado ao executar componentes diretamente não prova,
isoladamente, bloqueio pelo SAC.

---

## Conformidade Regulatória

### Microsoft Store Policies Relevantes

| Policy | Requisito | Status |
|--------|-----------|--------|
| **10.1.1.11** | Ícones únicos para tiles (pequeno, médio, largo, grande, lista de apps) | ✅ Conforme |
| **10.1.2** | Metadata completa | ✅ Conforme |
| **10.1.3** | Categorização correta | ✅ Conforme |
| **10.1.4** | Certificação segura | ⏳ Pendente de validação do runtime sob Smart App Control |
| **10.1.7** | Descrição precisa | ✅ Conforme |

### Windows App SDK Compliance

| Requisito | Status | Detalhes |
|-----------|--------|----------|
| **SDK Instalado** | ✅ | Windows App SDK 2.2.0 |
| **Package Identity** | ✅ | `9694MarcosNunes.VetorizadorInteligente` |
| **Publisher** | ✅ | `CN=73B8D02F-B8A7-4931-B83C-70AFB7116E85` |
| **Store ID** | ✅ | `9N5XPHPBCLB4` |
| **PublisherDisplayName** | ✅ | `Marcos Nunes` |
| **MSIX Suportado** | ✅ | WinApp CLI; submissao assinada pela Microsoft Store apos certificacao |
| **Capacidades** | ✅ | runFullTrust, rede, arquivo |

### Controles de Segurança do Runtime Publicado

| Controle | Status | Detalhes |
|----------|--------|----------|
| **Servidor local loopback-only** | ✅ | Endpoints locais publicados apenas em `127.0.0.1`, sem bind em interfaces de rede externas. |
| **Validação anti-abuso cross-site** | ✅ | Rotas ` /api/* ` validam `Host`, `Origin`, `Referer` e metadados de fetch compatíveis com o fluxo local do app. |
| **Renderer Electron isolado** | ✅ | `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`, `webview` bloqueado e permissões negadas por padrão. |
| **Navegação externa controlada** | ✅ | Janela principal restringe navegação à origem local e libera links externos apenas por allowlist explícita. |
| **DevTools controlado** | ✅ | Pacote publicado opera com DevTools desabilitado por padrão, com habilitação apenas por variável de ambiente controlada. |
| **Shell sem dependência remota em runtime** | ✅ | Assets críticos do frontend desktop são distribuídos localmente no pacote publicado, sem CDN no shell operacional. |
| **Headers de segurança locais** | ✅ | Shell local responde com CSP, `nosniff`, `Referrer-Policy`, `X-Frame-Options`, `COOP` e `CORP`. |

---

## Assets de Tile

Todos os tamanhos de tile exigidos pela Store possuem ícone próprio, gerado a partir do logo
oficial do Vetorizador (sem uso de imagem padrão em nenhum tamanho):

| Slot | Tamanho | Asset |
|------|---------|-------|
| Lista de apps | 44×44 / 88×88 / 24×24 (unplated) | `Assets/AppList*.png` |
| Tile pequeno | 71×71 / 142×142 | `Assets/SmallTile*.png` |
| Tile médio | 150×150 / 300×300 | `Assets/MedTile*.png` |
| Tile largo | 310×150 / 620×300 | `Assets/WideTile*.png` |
| Tile grande | 310×310 / 620×620 | `Assets/LargeTile*.png` |
| Loja | 50×50 | `Assets/StoreLogo.png` |

Gerados por `scripts/generate-windows-tiles.mjs` (invocado automaticamente em `npm run build`).

---

## Build e Empacotamento

```bash
npm run dist:win        # Instalador NSIS (distribuição técnica local)
npm run dist:win:store       # Pacote de submissao MSIX sem assinatura local
npm run dist:win:store:test  # Pacote MSIX assinado com certificado local de teste
```

- Instalador NSIS: instalação por usuário, sem exigir privilégios de administrador.
- Pacote MSIX para submissao: enviado sem assinatura local; o Partner Center aplica a assinatura Microsoft apos a certificacao.
- Pacote MSIX para teste local: assinado com PFX de desenvolvimento exclusivo, cujo Publisher e validado contra a identidade do Partner Center.
- O PFX de teste e autoassinado e nao torna DLLs, executaveis ou modulos Python confiaveis para o Smart App Control.

### Smart App Control e assinatura dos runtimes nativos

O teste local de 7 de outubro de 2026 confirmou o Smart App Control em modo enforced. No MSIX
autoassinado instalado, a inicializacao do `llama-server` falhou (`spawn UNKNOWN`), a DLL nativa
do Pillow foi bloqueada e a visao recorreu ao fallback heuristico. A assinatura Authenticode
autoassinada estava valida para instalacao, mas nao satisfez a politica de execucao do Windows.

Para validar em dispositivos protegidos, forneca `VETORIZADOR_RUNTIME_SIGNING_PFX` e
`VETORIZADOR_RUNTIME_SIGNING_PFX_PASSWORD` a partir do cofre de segredos do build antes de
executar `npm run desktop:dev` ou `npm run dist:win:store:test`. O script assina e verifica
`.exe`, `.dll` e `.pyd` do runtime empacotado. O PFX precisa ser um certificado de assinatura
de codigo emitido por uma CA confiavel pelo Windows; o certificado autoassinado de teste nao
atende a esse requisito. Nunca grave o PFX ou sua senha no repositorio.

O MSIX de submissao continua sem assinatura local para que o Partner Center aplique a
assinatura Microsoft. Antes de declarar a certificacao e a IA/OCR saudaveis, valide o pacote
assinado pela Store em SAC enforced. Para `npm run desktop:dev`, quando o `llama-server` for
bloqueado, o desktop pode usar o Ollama ja instalado em `127.0.0.1:11434`; isso e um fallback
local, nao uma substituicao para a assinatura confiavel exigida na distribuicao.

---

## Segurança Operacional para Homologação

- O aplicativo opera com persistência local-first e não envia arquivos operacionais ao fabricante.
- O shell desktop publicado não depende de bibliotecas remotas para sua operação principal em runtime.
- A exceção `wasm-unsafe-eval` existe apenas para a instanciação do módulo Rust/WebAssembly local.
- O escopo de risco assumido exclui malware já instalado com o mesmo privilégio do usuário.

---

## Documentação Relacionada

- [docs/WINDOWS_STORE_GUIDE.md](WINDOWS_STORE_GUIDE.md) — fluxo completo de build para a Windows Store.
- [docs/WINUI_COMPARISON.md](WINUI_COMPARISON.md) — comparativa arquitetural Electron vs WinUI 3.
- [docs/licencas.md](licencas.md) — licenças do produto e de dependências de terceiros.
- [docs/engenharia-software/seguranca-superficie-de-ataque.md](engenharia-software/seguranca-superficie-de-ataque.md) — superfície de ataque e controles ativos do runtime desktop.
- [Microsoft Store Policies](https://aka.ms/storepolicy)
- [WinApp CLI Documentation](https://learn.microsoft.com/windows/apps/dev-tools/winapp-cli/)
- [MSIX Packaging Guide](https://learn.microsoft.com/windows/msix/)

---

## Contato & Escalação

- **Certificação**: [reportapp@microsoft.com](mailto:reportapp@microsoft.com)
- **WinApp CLI**: [GitHub Issues](https://github.com/microsoft/WinAppCli)
- **Políticas Store**: [Microsoft Store Support](https://partner.microsoft.com/dashboard)

---

**Mantido por**: Desenvolvimento Vetorizador
**Última Atualização**: 07/10/2026
**Responsável**: Pipeline de Build & Store Submission
