# Windows Store Submission com WinApp CLI

## Status Atual

**Versão declarada atual:** engenharia 1.4.8; manifesto 1.4.8.0. O MSIX 1.4.8 foi gerado para submissão, mas ainda não foi enviado à Store; os testes históricos abaixo não comprovam esta versão.
**Evidência histórica:** 07/11/2026 — pacote de teste 1.4.0.2, instalado por atualização, com WACK geral PASS
(duas pendências opcionais) e inferência local de visão, OCR e memorial
verificada com SAC enforced. Isso não equivale à certificação Store.
Consulte [evidências e limites do reteste final](CERTIFICATION_AND_COMPLIANCE.md#reteste-final-local-da-revisão-1402--07112026).

Para reconstruir a revisão atual com auditoria, em PowerShell:

```powershell
npm run dist:win:store:audit -- -Test
```

Para gerar o MSIX de submissão, basta `npm run dist:win:store`.
O build lê a revisão diretamente de `Package.appxmanifest` e exige que
os três primeiros números correspondam à versão de `package.json`.
`VETORIZADOR_APPX_REVISION` é opcional: quando definida, exige que a revisão
do manifesto seja exatamente igual ao valor informado; não altera o manifesto.
Nos próximos lançamentos, atualize as versões desses dois arquivos de forma
coerente e mantenha a versão MSIX superior à instalada para permitir atualização.

O build padrão nomeia o artefato pela versão de engenharia declarada no pacote.
O artefato final da homologação histórica de 1.4.0.2 foi nomeado
`VetorizadorInteligente_1.4.0.2_x64_test.msix`.
Para atualizar a mesma identidade sem desinstalar, use `Add-AppxPackage -Path`
com o pacote validado e revisão superior; o script `install:win:store`
possui um fluxo distinto de desinstalação/restauração de dados.

✅ **Configurado**: WinApp CLI ^0.7.1 declarado no projeto
✅ **Manifest Criado**: `Package.appxmanifest` com a identidade atual do Partner Center
✅ **SDKs Preparados**: Windows SDK 10.0.28000.1839 e Windows App SDK 2.2.0
✅ **NSIS Build**: Funciona normalmente com `npm run dist:win`
✅ **Store (MSIX)**: Gerado pelo script `scripts/build-store-package.cjs`; a aprovação da Store continua sendo um status separado

## Problema

O comando `winapp package` requer executáveis `.exe` na pasta de entrada, mas nosso build Vite produz apenas assets web. Para Electron apps, precisamos:

1. Incluir o Electron executable
2. Estruturar a distribuição corretamente
3. Apontar o manifest para o executable

## Solução: Fluxo de Build para Store

### Builds Windows
```bash
npm run dist:win        # Cria instalador NSIS, sujeito aos gates de build/assinatura
npm run dist:win:store      # Gera MSIX sem assinatura local, pronto para submissão
npm run dist:win:store:test # Gera MSIX assinado com certificado de desenvolvimento para teste local
npm run install:win:store   # Confia no certificado de teste e instala o MSIX de teste
npm run release:store       # Gera e promove cópia verificável do pacote de submissão
```

O manifesto usa a identidade atribuída no Partner Center:

| Campo | Valor |
|---|---|
| Package/Identity/Name | `9694MarcosNunes.VetorizadorInteligente` |
| Package/Identity/Publisher | `CN=73B8D02F-B8A7-4931-B83C-70AFB7116E85` |
| Package/Properties/DisplayName | `Vetorizador Inteligente` |
| PublisherDisplayName | `Marcos Nunes` |
| Store ID | `9N5XPHPBCLB4` |

O MSIX de submissao deve permanecer sem assinatura local: o Partner Center assina o pacote com certificado Microsoft depois da certificacao. Nao use certificado de desenvolvimento para submeter. O comando de teste gera um PFX dedicado em `release/store-test-cert.pfx`, valida se corresponde ao Publisher do manifesto e assina outro MSIX (`*_test.msix`). O certificado antigo `devcert.pfx` do instalador NSIS nao e reutilizado nem alterado.

Para testar a instalacao local, use `npm run refresh:win:store`; a primeira instalacao do certificado de desenvolvimento pode exigir elevacao. Para criar somente o pacote de homologacao, use `npm run dist:win:store:test`. Esses pacotes locais nao sao pacotes finais assinados pela Store.

### Smart App Control, IA e OCR

Um PFX autoassinado não oferece, por si só, garantia de aceitação pelo SAC.
Em tentativas anteriores, `llama-server` e uma DLL do Pillow foram recusados.
Na revisão 1.4.0.2, os componentes nativos assinados e o certificado de teste
previamente confiado permitiram inferência real neste dispositivo com SAC enforced.
Esse resultado local não valida reputação nem distribuição em outros computadores.
Não desative o Smart App Control como solução.

Quando `llama-server` nao puder iniciar, o desktop tenta usar um Ollama ja disponivel no
endereco local `http://127.0.0.1:11434`. O modelo pode ser escolhido com
`VETORIZADOR_OLLAMA_MEMORIAL_MODEL`; sem essa opcao, e usado o primeiro modelo anunciado pelo
endpoint local. Essa alternativa mantem a inferencia na maquina, mas depende de Ollama e de um
modelo compativel instalados no computador. Para OCR/visao, `VETORIZADOR_OCR_PYTHON_BIN` e
`VETORIZADOR_VISION_PYTHON_BIN` permitem selecionar um Python local com as dependencias
necessarias; o runtime Python empacotado continua sendo o padrao.

Para assinar os componentes nativos (`.exe`, `.dll` e `.pyd`) com um certificado confiavel,
injete `VETORIZADOR_RUNTIME_SIGNING_PFX` e `VETORIZADOR_RUNTIME_SIGNING_PFX_PASSWORD` pelo
cofre de segredos do ambiente de build. O script valida chave privada, uso de assinatura de
codigo, validade e assinatura resultante. Use um certificado emitido por uma CA confiavel pelo
Windows para testes em dispositivos com Smart App Control; o PFX autoassinado de teste nao
e suficiente. O certificado configurado assina os componentes nativos, nao altera o Publisher
do manifesto nem substitui a assinatura Microsoft do pacote de submissao.

Depois de obter o PFX, execute `npm run desktop:dev` para assinar/testar os runtimes do desktop,
ou `npm run dist:win:store:test` para assinar os runtimes e gerar o MSIX local de teste. Para
submissao, `npm run dist:win:store` preserva o MSIX sem assinatura local; o Partner Center
aplica a assinatura Microsoft. Valide o pacote efetivamente assinado pela Store em SAC enforced
antes de declarar IA, OCR e visao saudaveis para distribuicao.

### Migracao da identidade e dados locais

O `Name` e o `Publisher` novos alteram a Package Family Name em relacao ao manifesto antigo. Antes de publicar como atualizacao de uma instalacao existente, confirme no Partner Center o caminho de migracao e teste a atualizacao no Windows: uma identidade diferente pode ser tratada como outra aplicacao, e o container de dados local (incluindo IndexedDB e `localStorage`) pode nao ser herdado automaticamente. O fluxo de build nao apaga nem migra os dados da instalacao anterior.

## Próximos Passos

1. **[IMEDIATO]** Usar `npm run dist:win` para NSIS (já funciona)
2. **[IMPORTANTE]** Validar o MSIX e a certificacao no Partner Center; a assinatura Microsoft ocorre apos a aprovacao
3. **[MANUTENÇÃO]** Manter o manifesto sincronizado com a versão de `package.json`
4. **[MANUTENÇÃO]** Atualizar assets e evidências da Store quando houver nova versão

## Recursos

- [WinApp CLI Docs](https://learn.microsoft.com/windows/apps/dev-tools/winapp-cli/)
- [MSIX Packaging](https://learn.microsoft.com/windows/msix/)
- [Windows Store Submission](https://learn.microsoft.com/windows/apps/publish/publish-your-app)
- [Electron with Windows App SDK](https://github.com/electron/electron/blob/main/docs/tutorial/windows-app-sdk.md)

## Troubleshooting

### "No .exe files found in the input folder"
Causa: WinApp CLI não encontra o executável  
Solução: Use `--exe` ou estruture a distribuição com Electron antes

### "Package manifest not found"
Causa: `Package.appxmanifest` não existe  
Solução: Execute `npx winapp init` primeiro

### Certificado de desenvolvimento não corresponde ao Publisher
Causa: O PFX de teste existente foi criado para outra identidade.
Solução: Não reutilize o antigo `devcert.pfx`. Gere um certificado de teste dedicado para a nova identidade após mover ou remover somente `release/store-test-cert.pfx`.

### Pacote de submissão assinado localmente
Causa: O pacote foi assinado com certificado de desenvolvimento.
Solução: Gere novamente com `npm run dist:win:store`; o Partner Center assina o pacote após a certificação.
