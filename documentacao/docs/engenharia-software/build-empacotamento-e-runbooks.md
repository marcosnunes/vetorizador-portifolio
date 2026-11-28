# Build, Empacotamento e Runbooks

## Objetivo

Consolidar os comandos e procedimentos necessarios para desenvolver, validar, empacotar e operar o Vetorizador com menos improviso.

## Comandos principais

```bash
npm install
npm run dev
npm run build
npm run lint
npm run preview
npm run desktop:start
npm run desktop:dev
npm run qa:uso-solo:topology
npm run qa:cobertura:topology
npm run qa:geo-postprocess:nms
npm run dist:win:store
npm run release:store
```

## Fluxo recomendado de desenvolvimento

1. instalar dependencias com `npm install`;
2. desenvolver com `npm run dev`;
3. validar com `npm run lint` e `npm run build`;
4. para fluxo desktop, testar com `npm run desktop:start` ou `npm run desktop:dev`.

## Rebuild do WASM

Sempre que houver mudanca em `vetoriza/src/lib.rs`:

```bash
cd vetoriza
wasm-pack build --target no-modules --release
```

Depois disso, validar novamente o build do frontend.

## Empacotamento Windows

### Canais e comandos

```bash
npm run dist:win
npm run dist:win:store
npm run release:store
```

O alvo oficial Windows usa AppX/MSIX para Store; `npm run dist:win` e o fluxo NSIS tecnico/local. `npm run dist:win:store` gera o pacote AppX/MSIX, enquanto `npm run release:store` executa esse fluxo e promove o pacote para `artifacts/msix/` com manifesto e SHA-256. `npm run dist:win:store:test` gera variante de teste; `npm run install:win:store` instala o pacote de teste e `npm run refresh:win:store` combina build e instalacao.

Versao declarada no ciclo documental 31/10/2026: `package.json` 1.3.9 e `Package.appxmanifest` 1.3.9.0. Nenhum novo instalador foi gerado ou submetido neste ciclo.

### Resultado esperado

Arquivos intermediarios em `release/`:

- pacote `.msix` (Windows Store);
- pasta `win-unpacked/`;
- configuracao efetiva do builder.

Artefatos finais em `artifacts/`:

- `artifacts/msix/VetorizadorInteligente_<versao>_x64.msix`;
- `artifacts/msix/VetorizadorInteligente_<versao>_x64.msix.sha256`;
- `artifacts/msix/manifest.json`;
- `artifacts/exe/README.md`, sem binarios enquanto o upgrade estiver inativo.

O fluxo de Store usa `scripts/build-store-package.cjs`, que primeiro gera `release/win-unpacked/` com `electron-builder --win --dir` e depois empacota com WinApp CLI a partir de `Package.appxmanifest`.

### O que acontece antes do pack

- build do frontend com Vite;
- copia dos artefatos estaticos necessarios (`vetoriza/pkg/`, `pdfspliter/` e modulos auxiliares do frontend);
- copia do runtime do Espacializador Fundiario para `dist/runtime-ai/` em um
  processo Node separado, apos o Vite. Usar `npm run build`, nao `vite build`
  diretamente, para gerar o conjunto completo de arquivos;
- verificacao dos contratos locais de empacotamento do desktop.

### O que acontece depois do pack

- o pacote MSIX e assinado pelo fluxo ja homologado;
- a promocao confirma que o pacote nao esta `NotSigned`;
- a copia promovida e comparada com a origem por SHA-256;
- manifesto e checksum sao gravados ao lado do artefato final.

## Separacao dos canais

`release/` permanece compartilhado internamente porque Electron Builder e WinApp CLI dependem dessa estrutura. A separacao ocorre na promocao final, evitando alterar o fluxo Store publicado:

```text
release/                 area interna e descartavel
artifacts/msix/          unico canal publicavel atual
artifacts/exe/           reservado; publicacao bloqueada por politica
```

Nao alterar `Package.appxmanifest`, `scripts/build-store-package.cjs` ou a identidade Publisher para implementar o futuro EXE.

## Runbooks operacionais

### Runbook: build falha

Verificar em ordem:

1. erros de lint;
2. warnings transformados em falhas do bundler;
3. artefatos WASM ausentes ou desatualizados;
4. scripts com `type="module"` e compatibilidade do Vite;
5. dependencias quebradas em `node_modules`.

Se o runner Windows sair com `0xC0000409` (`-1073740791`), usar os
checkpoints do job para verificar ate onde o build escreveu em `dist/`.
O codigo indica encerramento nativo, mas sozinho nao identifica a DLL
responsavel. A etapa de benchmark que roda apos uma falha nao substitui
esse diagnostico.

### Runbook: WASM nao carrega

Verificar:

- presenca de `vetoriza/pkg/vetoriza.js`;
- presenca de `vetoriza_bg.wasm` no caminho esperado;
- ordem de script em `index.html`;
- disponibilidade de `wasm_bindgen` e de `vetorizar_imagem`.

### Runbook: desktop sobe mas API local falha

Verificar:

- `desktop/app-server.cjs`;
- portas ocupadas;
- configuracoes em `api/local.settings.json`;
- endpoints locais de health.

### Runbook: PDFtoArcGIS falha

Verificar:

- `npm run qa:pdftoarcgis:fallback`;
- `npm run qa:pdftoarcgis:handler-local`;
- OCR local no fluxo frontend e disponibilidade do runtime/modelo, quando requerido;
- backend local limitado a parsing/normalizacao deterministas; OCR produtivo no backend nao faz parte do contrato;
- arquivos de modelo e dependencias documentais.

### Runbook: topologia de vetorizacao

Validar primeiro o preset e o contrato correspondente:

```bash
npm run qa:uso-solo:topology
npm run qa:cobertura:topology
npm run qa:geo-postprocess:nms
```

- `uso_solo`: inspecionar contornos raster, holes, diagonais, junctions, cobertura da ROI e geometria exportada. Nao tratar reclassificacao como remocao de celulas; nao reativar consolidacao de classes, mascara agregada de floresta ou pos-processamento destrutivo.
- `cobertura`: executar replay com GeoJSON e diagnostico da mesma run, se disponiveis. Medir interseccoes geometricas reais (nao bounding boxes), area fora da ROI, validade e kinks. Divisoes 132->134 representam partes resultantes de diferenca, nao novas deteccoes.
- Em erro da correcao `cobertura`, confirmar `relatorio.topologiaCobertura`, log GEO e notificacao; a aplicacao e atomica e preserva as features originais.
- As verificacoes de topology nao substituem benchmark com ground truth nem ensaio interativo manual.

### Runbook: camada de referencia local falha

Verificar:

- validade do arquivo `.zip` da camada de referencia carregada;
- chave local `vetorizador_app_boundary_v2` no localStorage;
- normalizacao no `app-boundary-manager.js`;
- renderizacao da camada de referencia no mapa apos restauracao local.

## Observabilidade e suporte tecnico

### Diagnostico

Usar o export de `diagnostic-logger.js` quando houver:

- falha sem reproducao simples;
- comportamento divergente entre renderer e runtime desktop;
- suspeita de erro de ordem de inicializacao;
- necessidade de suporte remoto.

Comportamento atual do logger:

- todos os modulos internos (`app.js`, `geo-postprocess.js`, `scene-classifier.js`, `preset-manager.js`, `app-boundary-manager.js`) emitem telemetria diretamente via `window.DIAG?.log/warn/error(categoria, mensagem, dados)`;
- interceptacao de `console.*` captura apenas libs de terceiros (Leaflet, Turf, shpwrite) como fallback — categoria `CONSOLE`;
- exportacao consolida archive + buffer da sessao atual;
- o caminho de download serializa em chunks JSON e a escrita IPC/disco recebe as partes sem construir uma string integral;
- os dados da sessao/archive ainda sao carregados em memoria, e copiar ao clipboard ainda faz stringify integral; portanto chunks nao significam memoria ilimitada nem clipboard sem limite;
- retencao local controlada (modo `session-only`) para evitar crescimento indefinido do cache.

Categorias relevantes no JSON exportado para filtrar durante investigacao:

| Categoria | Conteudo |
|-----------|----------|
| `APP`     | Pipeline de vetorizacao, UI, estado, busca no mapa |
| `GEO`     | Pos-processamento geometrico, guardrails |
| `SCENE`   | Classificacao de cena por ROI |
| `PRESET`  | Calibracao e troca de presets |
| `BOUNDARY`| Camada de referencia topografica (cache local) |
| `WASM`    | Chamadas ao modulo Rust/WASM |
| `CONSOLE` | Libs externas (fallback de interceptacao) |
| `GLOBAL`  | Erros nao capturados (`window.onerror`) |

### Artefatos uteis para investigacao

- JSON exportado pelo diagnostico (botao "📋 Exportar Log Diagnostico" no painel lateral);
- GeoJSON exportado e ROI/diagnostico da mesma execucao para replay de topologia;
- resultado do `npm run build`;
- `release/builder-effective-config.yaml`;
- status de endpoints locais.

## Boas praticas obrigatorias

- sempre rodar `npm run lint` e `npm run build` antes de considerar uma mudanca pronta;
- reempacotar o desktop quando houver mudanca em frontend, assets, WASM ou runtime local;
- tratar warnings recorrentes do bundler como passivo tecnico a ser eliminado;
- evitar alterar scripts de carregamento sem validar `npm run build` e `npm run desktop:dev`.

## Evidencia de validacao do ciclo 31/10/2026

Passaram `qa:uso-solo:topology`, `qa:cobertura:topology` usando Turf vendorizado real, `qa:geo-postprocess:nms`, lint e build. A correcao de cobertura tambem foi verificada em execucao real; dados e limites estao em [metricas-de-software.md](metricas-de-software.md). Os testes interativos E2E da edicao manual nao foram realizados. Dependencias raiz/API foram atualizadas e a auditoria pontual anterior reportou zero vulnerabilidades; esse resultado nao e garantia continua nem certificacao.
