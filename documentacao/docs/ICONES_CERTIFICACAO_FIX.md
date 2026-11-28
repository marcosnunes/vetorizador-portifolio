# Correção de Ícones do Windows Store - Certificação Microsoft

## Problema
A aplicação Vetorizador Inteligente não passou na certificação Microsoft (10.1.1.11 On Device Tiles) porque os ícones dos tiles estavam usando a imagem padrão (X) em vez do ícone customizado da aplicação.

## Solução Implementada

### 1. Gerador de Ícones (`scripts/generate-windows-tiles.mjs`)
- Novo script Node.js que redimensiona o logo do Vetorizador para os tamanhos necessários
- Usa a biblioteca `sharp` para manipulação de imagens
- Gera automaticamente todos os tiles necessários:
  - `AppList.png` (44x44) e escala 200 (88x88)
  - `MedTile.png` (150x150) e escala 200 (300x300)
  - `WideTile.png` (310x150) e escala 200 (620x300)
  - `StoreLogo.png` (50x50)

### 2. Atualização do `package.json`
- Adicionado comando: `"generate:tiles": "node ./scripts/generate-windows-tiles.mjs"`
- Atualizado comando `build` para executar `npm run generate:tiles` antes do Vite build
- Isso garante que os ícones sejam regenerados sempre que você fizer build

### 3. Atualização do `vite.config.js`
- Adicionada cópia automática do diretório `Assets/` para `dist/Assets/`
- Garante que os ícones estejam inclusos no pacote final para distribuição

### 4. Instalação de Dependência
- Adicionado `sharp` ao package.json como devDependency

## Fluxo Automático
Agora, quando você executar qualquer um dos comandos de build:
- `npm run build` → Regenera tiles + faz build
- `npm run dist:win` → Regenera tiles + build + cria instalador NSIS
- `npm run dist:win:store` → Regenera tiles + build + cria pacote MSIX para Store

## Próximos Passos para Recertificação
1. Executar `npm run dist:win:store` para gerar o pacote MSIX
2. Submeter novamente para certificação Microsoft
3. O pacote agora terá os ícones customizados do Vetorizador em todos os tiles

## Referências
- [Microsoft UWP Tile Icons Guidelines](https://docs.microsoft.com/en-us/windows/uwp/controls-and-patterns/tiles-and-notifications-app-assets)
- [Package.appxmanifest estrutura](https://docs.microsoft.com/en-us/uwp/schemas/appxpackage/uapmanifestschema/schema-root)
