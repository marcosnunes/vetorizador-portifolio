# Instalação via .exe (NSIS) — Windows

Este documento descreve o instalador técnico local (`Vetorizador Inteligente Setup <versao>.exe`),
usado para homologação de TI e distribuição fora da Microsoft Store. O produto continua
tendo dois canais de distribuição Windows: AppX/MSIX (Store) e NSIS (fluxo técnico local).
Ambos instalam o mesmo aplicativo assistivo-local, com a mesma funcionalidade após instalados.

## Por que o instalador vem em dois artefatos

O modelo de IA local usado no assistente de memorial descritivo
(`claude2-alpaca-7b.Q6_K.gguf`, ~5,3 GB) excede o limite técnico de ~4 GB por arquivo
embutido do formato NSIS (`makensis`, campo de tamanho de 32 bits). Por isso, o build
(`npm run dist:win`) gera dois artefatos que precisam ser distribuídos juntos, na mesma pasta:

1. `Vetorizador Inteligente Setup <versao>.exe`
2. `vetorizador-ai-model/claude2-alpaca-7b.Q6_K.gguf`

Durante a instalação, um passo customizado do NSIS (`build/installer.nsh`, macro
`customInstall`) copia o modelo do diretório do instalador (`$EXEDIR`) para
`resources/runtime-ai/models/` dentro da instalação. O resultado final é idêntico ao
pacote MSIX — não há regressão de funcionalidade.

O fluxo MSIX (`npm run dist:win:store`) não é afetado: ele empacota o modelo normalmente,
sem essa separação, pois o formato MSIX/AppX não tem essa limitação de 4 GB.

## Como distribuir

- Copie o `.exe` e a pasta `vetorizador-ai-model/` inteira juntos (pendrive, rede, etc.).
- Se o modelo não estiver presente ao lado do instalador, a instalação prossegue
  normalmente e o assistente local de IA opera em modo de fallback determinístico até o
  arquivo ser copiado manualmente para
  `%LOCALAPPDATA%\Programs\Vetorizador Inteligente\resources\runtime-ai\models\`.

## Build local (máquina de empacotamento)

- Antes de rodar `npm run dist:win`, adicione exclusões do Windows Defender na máquina de
  build (não afeta usuários finais):
  `Add-MpPreference -ExclusionPath "<caminho do repositório>"`
  `Add-MpPreference -ExclusionPath "$env:LOCALAPPDATA\electron-builder\Cache"`
- Sem essa exclusão, o build pode falhar silenciosamente com `spawn UNKNOWN` durante a
  assinatura do desinstalador (antivírus interceptando um executável recém-criado).

## Certificado público para o EXE

O certificado `devcert.pfx` usado na homologação do MSIX é autoassinado. Ele não remove
avisos do SmartScreen em outros computadores. Para distribuição pública do instalador
NSIS, solicite a uma autoridade certificadora reconhecida um certificado **Code Signing
OV ou EV**, com EKU `1.3.6.1.5.5.7.3.3`, em nome do publicador legal.

Certificados públicos podem ser entregues como PFX ou por token/HSM. O projeto aceita os
dois formatos.

### Certificado entregue como PFX

No mesmo PowerShell que executará o build:

```powershell
.\scripts\configure-windows-signing.ps1 `
  -CertificatePath "C:\caminho-real\vetorizador-code-signing.pfx"

npm run dist:win
```

O configurador solicita a senha sem gravá-la no repositório e valida chave privada,
vigência, finalidade de assinatura e cadeia não autoassinada.

### Certificado em token USB, HSM ou Windows Certificate Store

Liste os certificados disponíveis e copie o thumbprint do certificado de assinatura:

```powershell
Get-ChildItem Cert:\CurrentUser\My -CodeSigningCert |
  Format-List Subject,Issuer,Thumbprint,NotAfter,HasPrivateKey

.\scripts\configure-windows-signing-store.ps1 `
  -Thumbprint "THUMBPRINT_DO_CERTIFICADO"

npm run dist:win
```

O provedor do token pode solicitar PIN durante a assinatura. O build verifica o
thumbprint do PFX/certificado contra todos os executáveis e contra o instalador final.

### Homologação local

Para testes internos com `devcert.pfx`, sem confiança pública:

```powershell
npm run dist:win:dev
```

Este comando não deve ser usado para publicar o EXE fora das máquinas que confiam
explicitamente no certificado de desenvolvimento.

## Estado de publicação

O canal EXE está inativo e não deve ser publicado no GitHub nem oferecido no portfólio. O único canal publicável é o MSIX da Microsoft Store, promovido por `npm run release:store`.

Para ativar assinatura Azure, entrega privada e e-commerce, siga somente após aprovação o runbook `docs/UPGRADE_EXE_AZURE_ARTIFACT_SIGNING.md`.
