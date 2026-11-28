# Fluxos Operacionais e Integracoes

## Objetivo

Descrever os fluxos criticos do aplicativo, suas dependencias e os contratos que mais impactam operacao, depuracao e evolucao.

## Fluxo 1: Vetorizacao automatica no mapa

### Sequencia da vetorizacao no mapa

1. usuario localiza o ponto no mapa ou informa coordenadas;
2. desenha a ROI;
3. seleciona preset e parametros operacionais;
4. frontend faz preprocessamento visual;
5. o caminho de extracao depende do preset: `cobertura` usa `vetorizar_imagem` via WASM; `uso_solo` segmenta toda a ROI no raster `classMap` e extrai contornos dirigidos 4-conectados;
6. o resultado e pos-processado, validado e classificado;
6.1. em `cobertura`, `corrigirTopologiaCobertura` recorta para a ROI e remove sobreposicoes por prioridade estavel de confianca, sem gerar deteccoes ou preencher terreno;
6.2. em `uso_solo`, a verificacao final mede cobertura e completa residuos internos, preservando a particao raster; a operacao e cooperativa e pode ceder a UI;
7. a interface apresenta resultado para revisao;
8. o usuario exporta ou segue para refinamento.

Observacao tecnica para `uso_solo`:

- a rota raster `classMap` segmenta a ROI inteira e e principal independentemente do tamanho; o fallback por mascara/WASM so e usado em contingencia;
- contornos dirigidos com 4-conectividade preservam holes e mantem componentes diagonais separados;
- ruido e tratado por reclassificacao, sem apagar celulas; suavizacao compartilhada conserva junctions e borda da ROI;
- o caminho nao usa filtros de edificacao, inferencia de geometria, fusao multi-perfil, consolidacao final automatica por classe, mascara agregada de floresta nem pos-processamento geometrico destrutivo;
- a classificacao semantica continua revisavel manualmente sem alterar a segmentacao. A segmentacao aprovada visualmente neste ciclo esta congelada.

Observacao tecnica para `cobertura`:

- o WASM e a fonte das deteccoes iniciais; o estagio topologico limita-se a recortar, subtrair areas sobrepostas e separar partes;
- a ordenacao usa `confidence_score` decrescente com desempate estavel; todas as partes, holes, properties e ordem de origem sao preservados;
- as metricas e IDs sao recalculados apos a correcao;
- invalidade ou kink que nao possa ser corrigido sem alterar o footprint causa aviso/diagnostico e a aplicacao atomica mantem as features originais.

## Fluxo 1a: revisao e edicao manual

1. A classificacao manual atualiza a propriedade e o estilo/popup da feature no mapa imediatamente.
2. A confirmacao de edicao atualiza geometria, estatisticas e popup antes de iniciar captura de imagem, descritores visuais ou persistencia de feedback.
3. O registro operacional e agendado para depois, usando snapshots das geometrias e propriedades.
4. Ao confirmar exclusao, a feature e localizada novamente pelo ID apos a confirmacao assincrona; o app remove recursivamente os layers correspondentes e limpa selecoes associadas.
5. Edicao preserva rings internos; cancelamento restaura a geometria/layer original.

As verificacoes interativas manuais de ponta a ponta nao foram realizadas neste ciclo; o comportamento implementado nao deve ser descrito como validacao manual de UX.

### Integracoes da vetorizacao no mapa

- Leaflet e Leaflet.Draw
- `geo-postprocess.js`
- `scene-classifier.js`
- `vetoriza/pkg/vetoriza.js`
- `vetoriza_bg.wasm`

### Riscos da vetorizacao no mapa

- carregamento do WASM;
- compatibilidade do GeoJSON retornado;
- thresholds e presets que afetam recall/precisao;
- degradacao por imagens muito ruidosas.

## Fluxo 2: Ajustes heurísticos locais (sem inferencia remota)

### Papel dos ajustes locais

- calibrar parametros de preset com dados locais da sessao;
- refinar selecao de candidatos por regras deterministicas;
- registrar diagnostico para auditoria e reproducibilidade.

O fluxo ativo do produto permanece local-first (assistivo local), sem dependencias de inferencia assistiva remota.

## Fluxo 3: camada de referencia topografica local por instalacao

### Sequencia da camada de referencia local

1. usuario carrega a camada de referencia por arquivo local;
2. a camada e normalizada e mantida localmente;
3. a camada e persistida no localStorage da instalacao desktop;
4. a camada e exibida no mapa e reutilizada em relatorios/exportacao local.

### Integracoes da camada de referencia local

- `app-boundary-manager.js`
- controles e estado em `app.js`

### Riscos da camada de referencia local

- corrupcao de cache local;
- troca de maquina sem migracao manual da camada;
- arquivo de entrada invalido.

## Fluxo 4: PDFtoArcGIS

### Sequencia do PDFtoArcGIS

1. usuario envia documento tecnico;
2. o frontend orquestra o fluxo com OCR local ou o caminho sem OCR;
3. o texto processado e enviado ao backend local quando aplicavel;
4. o backend faz parsing e normalizacao deterministas de coordenadas;
5. o resultado geoespacial e estruturado para uso posterior.

Na leitura literal de coordenadas UTM, cada par E/N (ou N/E) pertence ao vertice imediatamente associado no texto. O parser nao atravessa outra identificacao de vertice para buscar os eixos. Assim, em "do vertice 1 segue ate o vertice 2, com coordenadas ...", o par e associado ao destino 2, sem descartar o ponto por duplicidade do ID 1. O anel GeoJSON repete o primeiro ponto apenas para fechamento; essa repeticao nao e um vertice distinto.

### Integracoes do PDFtoArcGIS

- `api/pdf-to-geojson/`
- `pdfspliter/PDFtoArcgis/`
- runtime OCR local, com orquestracao no frontend; o backend nao executa OCR produtivo

### Riscos do PDFtoArcGIS

- qualidade do PDF e do OCR;
- heuristicas de parsing de coordenadas;
- diferencas entre modo local e ambiente desktop; indisponibilidade de OCR local quando o fluxo selecionado o requer.

## Fluxo 5: Shapefile para GeoJSON

### Sequencia da conversao de shapefile

1. usuario envia `.zip` de shapefile;
2. o sistema tenta converter localmente;
3. se necessario, usa backend de contingencia;
4. retorna `FeatureCollection` para uso no mapa e na camada de referencia.

### Integracoes da conversao de shapefile

- `shpjs`
- `api/shp-to-geojson`
- logica de normalizacao em `app.js`

## Consulta INCRA/SIGEF por area desenhada

- `sigef-wfs.js` consulta as parcelas SIGEF disponíveis no Geoportal INCRA pelo proxy desktop `/api/proxy/sigef-geo`, paginando os resultados da área. A cobertura integral e a presença de outras bases fundiárias nessa camada não foram comprovadas.
- A disponibilidade e verificada pela resposta de cada consulta WFS; o portal SIGEF acessivel ou uma rota de health configurada nao comprovam que o download de geometrias funciona.
- Falha de DNS do Acervo, HTTP sem sucesso, timeout e resposta WFS invalida sao erros, nunca prova de ausencia de imoveis.
- Se todas as camadas falharem, o fluxo mostra erro e informa que nao foi possivel verificar a area.
- Se apenas algumas falharem, os resultados recebidos sao preservados, mas a interface avisa que a consulta esta incompleta e identifica as camadas com falha, mesmo quando nenhuma feicao foi recebida.
- A mensagem de area sem imoveis so e exibida quando todas as camadas consultadas responderem validamente sem feicoes.
- Essa verificacao nao substitui nem altera automaticamente o endpoint oficial em caso de indisponibilidade.

## Fluxo 6: PDFSpliter

### Papel no produto

A suite documental nao e apenas um extra visual. Ela amplia o valor da plataforma, complementa o Vetorizador e ajuda a absorver parte do trabalho tecnico-administrativo que normalmente ficaria fora da ferramenta.

### Integracao com shell principal

- carregada por iframe dentro do `index.html` principal;
- mantida como conjunto de modulos com vida propria em `pdfspliter/`.

### PDF OCR: exportacao editavel

- O recorte gera DOCX OOXML real com a biblioteca local compartilhada, sem texto simples renomeado como DOC.
- PDF selecionavel preserva linhas, recuos, alinhamento e tamanho/familia de fonte disponiveis; negrito e italico dependem dos metadados de fonte recuperaveis.
- O DOCX ajusta a pagina ao tamanho do recorte, usa espacamento de linha explicito e diferencia titulos curtos centralizados de linhas completas do corpo. Familias genericas PDF sao mapeadas para fontes Word equivalentes, sem inventar negrito ou italico ausentes dos metadados.
- OCR usa as caixas de texto para reconstruir linhas e posicionamento aproximado. Sem caixas, preserva as quebras do texto reconhecido.
- Colunas alinhadas em duas ou mais linhas consecutivas geram tabelas editaveis no Word; a deteccao e heuristica e requer revisao.
- Nao ha conversao automatica para CSV nem promessa de reproducao exata da diagramacao, cores ou estilos de imagens digitalizadas.
- O processamento permanece local. O recorte de PDF usa a escala de visualizacao ao renderizar o OCR.

## Fluxo 7c: Desenho de poligono de atributos com snap e auto-vertex

### Sequencia do desenho com snap

1. usuario aciona `iniciarDesenhoPoligonoAtributos()`;
2. o cursor segue o mapa e pontos magneticos (snap) sao exibidos durante `mousemove`;
3. clique insere vertice manualmente no ponto snap detectado;
4. **segurar Shift** ativa modo auto-snap (`_snapShiftAutoMode = true`): vertices sao inseridos automaticamente apenas quando o snap detectado e de tipo `vertex` (vertice real da geometria-base);
5. pontos de aresta/projecao nao sao auto-inseridos no modo Shift; a deduplicacao usa `_snapLastAutoPointKey` para evitar repeticoes no mesmo vertice;
6. **soltar Shift** desativa auto-snap e retorna ao modo manual;
7. duplo clique fecha o poligono; Esc cancela; Espaco desfaz o ultimo vertice;
8. `_pararDesenhoPoligonoAtributos()` remove listeners, reinicia `_snapShiftAutoMode` e `_snapLastAutoPointKey`.

### Riscos do desenho com snap

- camadas sem vertices detectaveis resultam em nenhum auto-vertex mesmo com Shift;
- usuarios podem esperar captura em aresta no modo Shift, mas o comportamento atual e intencionalmente restrito a vertices reais para manter qualidade geometrica.

### Capacidade e responsividade do desenho manual

- as ferramentas manuais nao definem um limite fixo de vertices;
- o desenho manual usa renderer Canvas e desativa o calculo repetido do comprimento durante cada movimento do cursor; a validacao de interseccao do Leaflet.Draw continua ativa;
- os candidatos de snap sao coletados ao iniciar o desenho e reprojetados quando a visualizacao do mapa muda, em vez de percorrer todas as camadas a cada evento de mouse;
- eventos de movimento sao consolidados por frame, e a ferramenta de desenho com atributos atualiza a mesma linha de previsualizacao e o mesmo marcador de snap;
- na ferramenta com atributos, todos os vertices permanecem na geometria; acima de 250 vertices, os marcadores individuais sao removidos, mantendo a linha e o marcador de snap para evitar milhares de elementos visuais no mapa.

Isso remove um teto artificial de vertices e reduz trabalho repetido na interface, mas nao torna a capacidade literalmente infinita: memoria, tamanho da geometria, validacao de interseccoes e renderizacao final ainda dependem do dispositivo e da complexidade do poligono. Geometrias muito grandes devem ser testadas no ambiente alvo antes do uso produtivo.

## Fluxo 7a: Selecao de poligono e desambiguacao global

### Fontes de candidatos

O pipeline de selecao opera sobre 4 fontes simultaneas:

1. `geojsonFeatures` — poligonos vetorizados automaticamente;
2. `manualPolygonFeatures` — poligonos desenhados manualmente pelo usuario;
3. camada de referencia APP (`app-boundary-manager`) — shapefile importado;
4. parcelas SIGEF (`sigefGeoJSON.features`) — carregadas por consulta WFS.

### Regra padrao de selecao por clique

- qualquer clique em um poligono no mapa e tratado pelo handler `lidarCliquePoligono()`;
- se `_selecaoMemorialAtiva` for `true`, o clique e delegado imediatamente ao `_selecaoMemorialClickHandler` (modo memorial);
- o handler faz hit-test das 4 fontes no ponto clicado usando `turf.booleanPointInPolygon`;
- se 0 ou 1 poligono for encontrado, a selecao e aplicada diretamente via `aplicarSelecaoCandidataNoMapa()`;
- se 2 ou mais poligonos forem encontrados, o modal `#seletorPoligonoModal` e aberto com cards informativos por candidato (origem, rotulo e area), ordenados por area crescente (menor = mais especifico primeiro);
- o usuario escolhe 1 candidato; `aplicarSelecaoCandidataNoMapa()` e chamado com o item escolhido;
- Shift+clique adiciona o candidato ao conjunto de selecionados (`selectedFeatureIds`) sem desselecionar os demais;
- o padrao visual de selecionado e unificado para todas as fontes com contorno cian;
- clique simples seleciona e abre popup de propriedades; Shift+clique seleciona sem abrir popup;
- em sobreposicao, o popup e exibido somente para o poligono escolhido apos a desambiguacao;
- o DIAG registra tres fases: `modal-aberto`, `escolhido` e `cancelado`.

### Funcoes-chave

- `escolherComDesambiguacaoGlobal(sobrepostos, opts)` — abre o modal e retorna Promise com o item escolhido;
- `lidarCliquePoligono(evt, leafletLayer, featureIdClicado)` — handler registrado em todos os `layer.on('click')` do mapa;
- `aplicarSelecaoCandidataNoMapa(item, { multiSelect, abrirPopupAposSelecao })` — ponto unico de despacho; roteia para SIGEF, referencia importada ou poligono regular e aplica politica de popup via `selection-policy.js`;
- `aplicarSelecaoSigefNoMapa(idx, multiSelect)` — toggle de selecao SIGEF;
- `selecionarPoligonoNoMapa(featureId, layer, evt)` — aplica selecao no estado e na UI para poligonos vetorizados/desenhados;
- `_buscarLayerPorFeatureId(featureId)` — localiza layer Leaflet pelo ID de feature.

### Politica de popup centralizada

A decisao de abrir ou nao o popup de propriedades apos uma selecao e centralizada em `selection-policy.js`:

```js
shouldOpenPopupForSelection({ multiSelect }) // retorna true somente se !multiSelect
```

Isso garante que clique simples abre popup e Shift+clique apenas seleciona, sem condicionais dispersas em `app.js`.

### Shift multi-select

- Shift+clique funciona em todas as 4 fontes;
- para poligonos vetorizados/desenhados: toggle em `selectedFeatureIds`;
- para SIGEF: toggle em `sigefSelectedIds`;
- para camada carregada (APP): toggle em `selectedBoundaryIndexes` via `appBoundaryManager.toggleSelection`;
- no multi-select, popups nao sao abertos para reduzir ruido operacional;
- na primeira selecao simples (sem Shift), `_mostrarDicaMultiSelecao()` exibe notificacao educativa uma unica vez.

### Telemetria de fluxo

O modulo `flow-diagnostics.js` exporta tres utilitarios para rastreamento padronizado de fluxos operacionais:

```js
flowStart(name, details)    // emite DIAG section 'FLOW': 'name:start'
flowSuccess(name, details)  // emite DIAG section 'FLOW': 'name:success'
flowError(name, error)      // emite DIAG error 'FLOW': 'name:error'
```

Esses utilitarios sao usados nos fluxos criticos de selecao, confrontacao SIGEF e memorial descritivo. O modulo tem dependencia opcional em `window.DIAG` e e inerte quando o logger nao esta disponivel.

## Fluxo 7b: Confrontacao SIGEF e memorial descritivo

### Sequencia da confrontacao SIGEF e SICAR (CAR)

1. usuario desenha ROI no mapa no fluxo INCRA/SIGEF ou SICAR;
2. frontend consulta o WFS publico de parcelas SIGEF do Geoportal INCRA ou o WFS do GeoServer SICAR; a deteccao de UF e opcional para a consulta nacional SIGEF;
3. parcelas SIGEF ou cadastros CAR sao carregados e podem ser selecionados visualmente;
4. usuario carrega shapefile de referencia do imovel a certificar;
5. ao clicar em gerar memorial, o app entra em modo de selecao (`_selecaoMemorialAtiva = true`, cursor crosshair, Esc cancela);
6. os candidatos a poligono de referencia incluem todas as 4 fontes: poligonos vetorizados, desenhados, camada APP e parcelas SIGEF;
7. se houver sobreposicao no ponto clicado, o app abre o modal de desambiguacao global (`escolherComDesambiguacaoGlobal`) para escolha explicita;
8. o confronto compara vertices da referencia selecionada com vertices SIGEF usando tolerancia;
9. vertices coincidentes herdam identificacao SIGEF e vertices nao coincidentes recebem prefixo de novos vertices;
10. o sistema gera memorial DOCX e permite exportar SHP do imovel confrontado com atributos de confronto e nomes de arquivo protegidos contra caminhos longos.

### Importacao SIGEF via SHP local (poligono e pontos)

- `carregarShpComoSigef` aceita SHP ZIP de poligonos e SHP ZIP de pontos;
- quando o arquivo e de pontos, os vertices sao convertidos para poligono com `converterPontosShpParaSigef`;
- para pontos, a coluna `de` (case-insensitive) e usada para recuperar o nome certificado do vertice;
- quando o vertice nao tem nome na origem, o fallback usa prefixo de `rt`/`RT` quando disponivel;
- carregamentos manuais SIGEF funcionam em modo acumulativo (`append`) para manter multiplos SHPs no mapa.

### Nomeacao do memorial DOCX pelo poligono selecionado

- o nome base do memorial usa o rotulo efetivamente escolhido no clique/modal de desambiguacao;
- a chave `_memorial_selection_label` e gravada no item selecionado e priorizada em `propertyName`;
- o nome do arquivo DOCX e sanitizado para Windows (remove caracteres invalidos de caminho).

### Exportacao SHP do imovel confrontado (contrato atual)

- o ZIP de exportacao do confronto contem dois SHPs;
- poligono do imovel confrontado (`imovel_confrontado_<uf>`);
- pontos de vertices (`vertices_confrontado_<uf>`);
- o SHP de pontos inclui campos operacionais de rastreabilidade, incluindo `DE` e `PARA` para sequencia dos vertices;
- o SHP de poligono preserva metricas de confronto (vertices SIGEF vs novos), resumo de cota e contexto SIGEF.

### Diagnostico operacional desses fluxos

- DIAG cobre entrada, decisao e resultado na importacao SIGEF (arquivo, geometria, modo ponto/poligono, acumulado);
- DIAG cobre resolucao de rotulo na desambiguacao (chave preferencial, heuristica ou fallback);
- `flowStart/flowSuccess/flowError` cobre exportacao do SHP confrontado (`export_memorial_sigef_shp`).

### Integracoes da confrontacao SIGEF e SICAR

- `sigef-wfs.js`
- `sicar-wfs.js`
- `sigef-memorial.js`
- `app.js`
- `desktop/app-server.cjs` (proxy local para WFS/Nominatim em runtime desktop)
- `shpwrite`

### Suporte a cota Z na confrontacao SIGEF

- cotas existentes de fontes SIGEF e geometrias carregadas sao preservadas, inclusive zero informado; ausencia nao e substituida por zero;
- quando a opcao de estimativa esta marcada, `enrichVerticesWithElevation` consulta cotas ausentes de vertices novos pelo proxy `/api/proxy/elevation` e converte SRTM/EGM96 para altitude elipsoidal WGS84 aproximada, usando grade EGM96 local;
- SRTM 30 m indica resolucao espacial, nao precisao vertical; a estimativa nao e levantamento, MAPGEO2015 ou certificacao SIGEF. Responsavel tecnico deve validar metodo, referencial e precisao;
- o OpenTopoData recebe coordenadas e depende de disponibilidade e limites de uso; ausencia ou falha da consulta bloqueia a exportacao com estimativa selecionada. Desmarque a opcao para exportar sem consulta;
- `altitudeSource` distingue fontes informadas e a estimativa `SRTM_EGM96_EST`; DOCX, aba `Origem_Altitudes` do XLSX e campos de origem/referencial do SHP registram a proveniencia.

### Coordenadas oficiais para vertices certificados

- quando um vertice do poligono carregado e certificado pelo SIGEF (distancia haversine <= 5 m), o memorial adota as coordenadas oficiais SIGEF para aquele ponto;
- distancias e azimutes entre vertices certificados refletem a geometria SIGEF, nao o poligono digitalizado;
- as coordenadas originais do poligono carregado sao preservadas nos campos `originalEast`/`originalNorth` para rastreabilidade interna.

### Correcoes aplicadas no modulo `sigef-memorial.js`

- **Distancia entre vertices**: formula haversine (retorna metros) substituiu `Math.hypot` em graus decimais que produzia `0.00 m`;
- **Area em hectares**: funcao `geodesicAreaHa` com projecao plana por latitude media substituiu `signedArea` em graus que retornava `0.00 ha`;
- **Tolerancia de certificacao**: corrigida de `0.00005` (graus, equivalente a 0,05 mm) para `5` metros — antes desta correcao nenhum vertice era certificado;
- **Nomeacao de vertices SIGEF**: a confrontacao considera pool de vertices SIGEF ativos (WFS/SHP/CSV); em ambiguidade de candidatos, prioriza pontos de camadas com QRCODE e depois menor distancia. O fallback com prefixo digitado e usado apenas para vertices sem correspondencia SIGEF;
- **Sequencia de vertices novos**: quando o prefixo digitado termina com bloco numerico, a sequencia continua desse numero-base (ex.: `EFVG-V-3125` -> `EFVG-V-3126`, `EFVG-V-3127`);
- **Cota zero**: zero explicitamente informado e preservado; nao se deve assumir que o valor representa ausencia;
- **Proxy de elevacao**: renderer Electron nao pode chamar `api.opentopodata.org` diretamente por restricoes sandbox/CSP; as chamadas sao roteadas pelo backend local em `/api/proxy/elevation`.

### Riscos da confrontacao SIGEF

- indisponibilidade da camada WFS publica e cobertura nao comprovada;
- diferenca de referencia espacial entre fonte carregada e camada SIGEF;
- ausencia de cota Z e comportamento esperado quando o shapefile de referencia nao tiver geometria tridimensional (novos vertices recebem `altitudeSource: NAO_INFORMADA`).

## Integracoes externas resumidas

### Persistencia local

Uso:

- IndexedDB para continuidade operacional de execucoes automaticas;
- localStorage para camada de referencia, telemetria leve e preferencias operacionais.

### Bibliotecas cartograficas

Uso:

- Leaflet;
- Leaflet.Draw;
- Turf.

### Bibliotecas documentais

Uso:

- PDF.js;
- pdf-lib;
- jsPDF;
- PaddleOCR local com retorno de linhas, caixas e confiança.

### Runtime desktop

Uso:

- Electron;
- Node.js local;
- frontend e APIs locais embarcadas.

## Recomendacoes para evolucao

1. Formalizar contratos JSON de request/response das APIs auxiliares.
2. Separar melhor fluxos sincronos do frontend e fluxos de servico externo.
3. Manter runbooks de fallback por integracao critica.
4. Usar esta secao como base para testes de regressao por fluxo.
