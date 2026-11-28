# Seguranca e Superficie de Ataque do Vetorizador

## Objetivo

Este documento registra os controles ativos de seguranca do Vetorizador desktop, as fronteiras que reduzem exposicao em rede e os riscos residuais que ainda precisam de acompanhamento. O foco aqui nao e marketing de seguranca; e descrever o que foi implementado de fato no runtime local.

## Escopo

O Vetorizador e um aplicativo desktop baseado em renderer web local dentro de Electron, com:

- shell HTML/JS servido localmente;
- servidor HTTP embarcado em Node.js;
- rotas locais para PDFtoGeoJSON, SHPtoGeoJSON, SIGEF e assistencia local;
- runtimes auxiliares locais para OCR e visao;
- persistencia local-first por IndexedDB e `localStorage`.

## Limites para homologacao corporativa — 28/11/2026

Os controles historicos abaixo nao constituem teste de penetracao, garantia de seguranca ou aprovacao da versao instalada. O bind em loopback e as verificacoes de origem reduzem exposicao, mas nao impedem acesso por processos maliciosos na propria maquina.

As rotas `/api/proxy/*` sao intermediarios locais do aplicativo; nao equivalem necessariamente a um proxy de rede corporativo. O uso de `electron.net` pode seguir configuracoes de proxy/PAC do Windows, mas cada ambiente deve ser testado. Alem das consultas aos servicos oficiais e aos tiles OpenStreetMap, o carregamento de imagens aceita URLs HTTP ou HTTPS escolhidas pelo usuario, inclusive destinos de rede interna. A TI deve avaliar e controlar destinos, transporte, politicas de saida, limites de uso e autorizacoes antes da homologacao.

Consultas enviam texto, coordenadas, bbox ou parametros de tiles aos provedores externos, conforme o fluxo. Consulte tambem as politicas dos respectivos servicos; nao se deve declarar que nenhuma informacao sai do dispositivo.

## Controles ativos verificados no ciclo de outubro de 2026

### 1) Servidor local restrito a loopback

- O servidor desktop sobe em `127.0.0.1`.
- Runtimes auxiliares de OCR e visao tambem usam loopback (`127.0.0.1`).
- Requisicoes recebidas pelo servidor local sao rejeitadas quando o endereco remoto nao e loopback.
- O `Host` header tambem precisa apontar para `127.0.0.1`, `localhost` ou `::1` na porta esperada.

Resultado: o aplicativo nao expoe servicos para outras maquinas da rede local por bind acidental em `0.0.0.0`.

### 2) Bloqueio de abuso cross-site contra localhost

- As rotas `/api/*` validam `Origin` e `Referer` quando presentes.
- As rotas `/api/*` rejeitam metadados de navegador tipicos de chamadas cross-site (`sec-fetch-site` fora de `same-origin`, `same-site` ou `none`).
- Os proxies locais nao retornam mais `Access-Control-Allow-Origin: *`.

Resultado: uma pagina externa aberta no navegador do usuario nao deve conseguir usar o Vetorizador como proxy localhost legivel nem acionar chamadas cross-site triviais contra a API local.

### 3) Headers de seguranca no shell e nas respostas locais

As respostas do servidor desktop agora incluem:

- `Content-Security-Policy` no HTML servido localmente;
- `X-Content-Type-Options: nosniff`;
- `Referrer-Policy: strict-origin-when-cross-origin`;
- `Permissions-Policy` com negacao de sensores e perifericos nao usados;
- `X-Frame-Options: SAMEORIGIN`;
- `Cross-Origin-Opener-Policy: same-origin`;
- `Cross-Origin-Resource-Policy: same-origin`;
- `Origin-Agent-Cluster: ?1`.

Observacao de implementacao: a CSP do desktop permite `wasm-unsafe-eval` apenas para viabilizar a instanciacao do modulo Rust/WASM local em `vetoriza/pkg/`. Essa excecao nao amplia a allowlist para origens remotas nem reintroduz CDNs no shell do app.

Resultado: reducao de embedding indevido, MIME confusion e abertura desnecessaria de capacidades do navegador.

### 3A) Assets frontend servidos localmente

- O shell principal deixou de depender de CDNs para Leaflet, Leaflet.Draw, Turf, JSZip, jsPDF e shp-write.
- Os modulos do PDFSpliter passaram a carregar `pdf-lib`, `jsPDF`, `pdf.js`, Bulma e Font Awesome a partir de assets locais em `vendor/`.
- O build desktop copia `vendor/` para `dist/vendor/`, preservando funcionamento em preview e empacotamento.

Resultado: o runtime desktop nao depende mais de bibliotecas de terceiros baixadas em tempo de uso para abrir a interface principal e os modulos PDF embarcados.

### 4) Hardening do Electron

- `contextIsolation: true`;
- `nodeIntegration: false`;
- `sandbox: true`;
- preload explicito e restrito;
- `webview` bloqueado no runtime;
- pedidos de permissao do navegador negados por padrao;
- navegacao da janela principal bloqueada fora da origem local do app;
- `window.open` limitado a allowlist explicita e a `https:` ou `mailto:`;
- `ipcMain` de abertura externa tambem respeita allowlist e protocolo.

Resultado: o renderer continua isolado do ambiente Node/Electron e nao pode navegar livremente para conteudo arbitrario.

### 5) DevTools desabilitado no app empacotado

- No runtime empacotado, atalhos como `F12`, `Ctrl+Shift+I`, `Ctrl+Shift+J` e `Ctrl+Shift+C` sao bloqueados.
- O BrowserWindow passa a desabilitar DevTools por padrao no pacote final.
- Ha escape controlado por ambiente: `VETORIZADOR_ENABLE_DEVTOOLS=true`.

Resultado: o app publicado nao expoe console de desenvolvimento por padrao para operadores finais, reduzindo abuso acidental e superficie de inspeção local do renderer.

### 6) Resistencia basica a abuso de entrada

- Limite de corpo HTTP no servidor local: `64 MB`.
- `requestTimeout`, `headersTimeout` e `keepAliveTimeout` foram explicitados.
- O parametro `locations` do proxy de elevacao permanece validado por allowlist de caracteres.
- Fluxos de retorno do PDFSpliter para o shell principal deixaram de usar `postMessage('*')` e agora usam `window.location.origin`.

Resultado: menor risco de abuso trivial por payload gigante, hanging request ou troca frouxa de mensagens entre frames do mesmo shell.

### 7) Renderizacao DOM endurecida em pontos de dados externos

- O fluxo de desambiguacao do renderer principal deixou de interpolar labels de feicoes diretamente em `innerHTML`.
- O painel de validacao topologica do PDFtoArcGIS deixou de concatenar mensagens e correcoes em `innerHTML`.
- A tabela de vertices extraidos no PDFtoArcGIS agora e montada com `textContent`, inclusive no fluxo vindo de SHP.

Resultado: menor risco de injecao de markup via texto extraido de documento, atributos operacionais ou nomes de feicoes carregadas no fluxo local.

## Verificacoes registradas

As dependencias dos manifests raiz e `api/` foram atualizadas neste ciclo. A auditoria pontual anterior registrou zero vulnerabilidades nos escopos verificados; isso e um retrato daquele momento, nao garantia continua, auditoria completa do produto, nem certificacao.

Comandos de validacao registrados:

- `npx eslint desktop/app-server.cjs desktop/main.cjs ...pdfspliter...`
- `npm run qa:desktop:health`
- `npm audit --omit=dev`
- `npm --prefix ./api audit --omit=dev`

Status pontual observado:

- health-check desktop: `PASS`;
- auditoria de dependencias produtivas no pacote raiz: `0 vulnerabilities`;
- auditoria de dependencias produtivas no pacote `api`: `0 vulnerabilities`.

Nao houve nova auditoria durante o fechamento documental de 31/10/2026. Repetir `npm audit` e `npm --prefix ./api audit` ao atualizar dependencias ou preparar uma distribuicao.

## Riscos residuais conhecidos

### Dependencias externas fora do runtime desktop principal

O runtime desktop principal e o PDFSpliter embarcado deixaram de depender de CDNs em tempo de uso. O risco residual de supply chain por assets remotos ficou concentrado fora desse caminho principal, como materiais web do portifolio e eventuais superficies nao embarcadas no desktop.

Direcao recomendada: manter qualquer nova dependencia visual do desktop sob `vendor/` ou via bundle local, em vez de reintroduzir `script src` ou `link href` remotos.

### Processo local malicioso com privilegio do usuario

O endurecimento reduz abuso vindo de paginas web remotas e erros de configuracao do desktop, mas nao transforma o app em fronteira contra malware ja instalado na maquina do usuario. Processo nativo local com privilegio equivalente continua fora do modelo de defesa razoavel deste produto.

## Resumo executivo

O Vetorizador desktop deve ser tratado como:

- aplicativo local-first;
- servidor local somente loopback;
- renderer Electron isolado e sandboxed;
- shell web com navegacao controlada;
- proxies locais restritos ao uso do proprio app, e nao como servico generico para o navegador do usuario.

Essa e a base minima de seguranca operacional esperada para distribuicao em redes corporativas sem expor servicos do produto para a LAN nem manter facilidades de desenvolvimento abertas em producao.