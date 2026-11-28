# Sprint: integracao IAT / GeoPR no mapa

Data do refinamento: 17/11/2026.
Status: painel reativado no build desktop em 18/11/2026.
Organizacao: por entregas, sem prazo fixo, conforme escolha do solicitante.

O painel, o catalogo, as camadas tematicas e as ortofotos retornaram apos
os testes amostrais. Mapeamento 10 e Alto Iguacu podem ser carregados e
vetorizados mediante confirmacao de autorizacao para a fonte e o uso pretendido.
Pro-Atlantica esta no catalogo apenas para consulta.
O fluxo geral de ortofotos locais e por URL permanece separado.

Nao ha declaracao de uso livre nem certificacao posicional. O aceite
integral e a verificacao dos direitos por produto continuam pendentes.

## Historico da implementacao experimental

- Painel "Dados IAT / GeoPR" junto aos controles do mapa, com escolha de tipo e
  fonte em listas. Busca textual opcional, com exemplos e explicacao de que
  enderecos devem ser informados em "Buscar no Mapa".
- Catalogo curado com tres ortofotos e seis camadas tematicas cobrindo os cinco
  grupos escolhidos. Altimetria neste incremento significa curvas regionais do
  litoral; nao ha modelo continuo de elevacao integrado.
- Consulta de metadados ao solicitar uma fonte, contorno de cobertura removivel,
  adicao/remocao, visibilidade, opacidade e ordem das camadas tematicas.
- Overlays separados da fonte raster. O preview da ortofoto local usa o painel
  raster do Leaflet para ficar abaixo das camadas tematicas e dos vetores editaveis.
- Acao "Testar e carregar ortofoto": exige imagem decodificavel antes de selecionar
  a fonte no fluxo remoto existente; nao classifica direitos como abertos.
- Transporte IPC desktop existente, sem backend novo e sem consulta remota ao
  abrir um catalogo sem configuracao anterior. Nao ha download estadual nem
  persistencia de mosaicos.
- Legenda integrada e consulta de atributos mediante ativacao explicita e clique
  no mapa. Respostas obsoletas sao ignoradas quando ha nova consulta, alteracao
  de visibilidade ou navegacao; o transporte IPC nao expoe cancelamento HTTP.
- Restauracao automatica de camadas, ordem, visibilidade, opacidade, ortofoto e
  enquadramento por localStorage, com validacao do estado. Servicos indisponiveis
  nao apagam a configuracao salva; e possivel reconectar ou remover.
- Proveniencia da ortofoto, direitos confirmados para aquela captura, bounds,
  GSD e data da ROI em `relatorio.roi.fonte`, persistido com a execucao em IndexedDB.
- Guarda de NoData/transparencia: minimo de 98% de cobertura na amostra de imagem
  e na ROI antes da vetorizacao. Nao inferir NoData opaco por cor, nem confundir
  cobertura do retangulo com certificacao de cobertura integral do produto.
- Acao "Verificar servico" com relatorio JSON local para download, incluindo
  metadados, imagem decodificada, legenda e identify quando aplicaveis. O resultado
  certifica apenas o funcionamento tecnico observado na amostra.

Fluxo sem digitar: escolha o tipo de dado, escolha uma fonte, use "Ver cobertura"
e "Adicionar ao mapa" (ou "Testar e carregar ortofoto"). Para inspecionar, ative
"Consultar atributos ao clicar no mapa". Use "Legenda" para consultar a simbologia
oficial e "Verificar servico" para produzir o registro tecnico.

Verificacao online inicial em 17/11/2026: PNGs recebidos para nascentes FBDS,
drenagem do litoral, municipios 2023, UCs estaduais, MapBiomas 2023 e curvas do
litoral. Nascentes, drenagem, municipios, MapBiomas e curvas tambem tiveram
pixels visiveis conferidos em amostras pequenas; isso nao homologa alinhamento.
As ortofotos apresentaram timeout nos testes por Node e transporte PowerShell.
Permanecem explicitamente pendentes, sem homologacao de cobertura ou vetorizacao.
Legendas e identify dos seis servicos tematicos tambem responderam com HTTP 200
e JSON valido; identify pode legitimamente retornar vazio fora das feicoes.
Os direitos de uso de todos os produtos continuam nao verificados.

Reteste em 18/11/2026, direto nos endpoints oficiais:

- Diretorio REST, busca do portal e metadados dos tres mosaicos responderam.
- Mapeamento 10 e Alto Iguacu retornaram PNGs 256 x 256 decodificaveis em duas
  consultas por fonte: no CRS nativo e em uma ROI pequena em EPSG:4326. Todos
  os pixels das duas ROIs tinham alfa maior que zero. As ROIs responderam em
  aproximadamente 2 s e 1 s, respectivamente.
- Pro-Atlantica retornou metadados, mas expirou tanto no CRS nativo (limite de
  13 s) quanto na ROI em EPSG:4326 (limite de 15 s).
- Unidades de conservacao estaduais retornou PNG tematico com pixels visiveis
  e legenda JSON.

Resultado parcial: a resposta de imagem de Mapeamento 10 e Alto Iguacu foi
confirmada nas amostras, mas isso nao valida cobertura integral, alinhamento
posicional nem o fluxo pelo aplicativo desktop. Os itens publicos consultados
para os mosaicos nao informavam termos de uso. O build nao presume autorizacao:
a vetorizacao exige que o usuario confirme que ja possui permissao para a
fonte ativa e o uso pretendido.

Para validar o catalogo sem rede: `node scripts/verify-iat-catalog.mjs`.
Os verificadores de ortofotos existentes continuam separados deste catalogo,
pois a lista de fontes recomendadas admite apenas fontes abertas verificadas.

Validacao local: verificador IAT, verificadores existentes de ortofotos, lint e
build executados. O build emitiu aviso de chunks grandes, sem erro.
Na interface browser, com bridge e imagens de teste, foram exercitados escolha
sem busca, adicao de multiplos overlays sem alterar a fonte raster, opacidade,
legenda, atributos, falha de rede sem perda do estado, relatorio tecnico, rejeicao
de NoData, selecao da ortofoto sem liberar licenca e restauracao apos recarregar,
incluindo camada oculta e enquadramento. Fixtures nao homologam o servidor IAT.

Impedimentos para homologacao integral: recuperar resposta de imagem das
ortofotos, obter termos/autorizacoes aplicaveis a cada produto e dispor de
controle posicional independente para medir precisao. A guarda de transparencias
nao substitui footprints/NoData corretos no servico. Pacote Windows nao gerado
neste ciclo; validacao browser nao equivale a homologacao de pacote ou Store.
Esses impedimentos nao sao apresentados como funcionalidades concluidas nem
como aprovacao automatica por faltar informacao.

## Objetivo e escopo

Permitir consultar o catalogo IAT/GeoPR, adicionar camadas diretamente ao mapa
do Vetorizador e selecionar uma ortofoto como fonte da vetorizacao, sem copiar
URLs nem baixar previamente mosaicos completos.

Escopo confirmado:

- Ortofotos para visualizacao e vetorizacao de uma regiao de interesse (ROI).
- Hidrografia e nascentes.
- Limites municipais.
- Unidades de conservacao.
- Uso e cobertura do solo.
- Altimetria e curvas de nivel.

O objetivo nao e integrar indiscriminadamente todos os itens do portal. A primeira
versao tera catalogo curado das categorias acima, com fontes e cobertura explicitas.
Uma camada somente sera anunciada como disponivel apos homologacao individual.

## Evidencias e limites da descoberta

Consulta publica realizada em 17/11/2026. Foram lidos catalogos e metadados JSON;
nao foram homologados renderizacao no desktop, exportacao de pixels, cobertura
efetiva, datas de aquisicao ou direitos de uso.

Fontes oficiais:

- [IAT: Geodados - Aplicacoes](https://www.iat.pr.gov.br/Pagina/Geodados-Aplicacoes).
- [GeoPR: catalogo e visualizador](https://www.geoparana.pr.gov.br/).
- [Diretorio ArcGIS publico](https://geopr.iat.pr.gov.br/server/rest/services?f=pjson).
- [Publicacoes cartograficas](https://geopr.iat.pr.gov.br/server/rest/services/00_PUBLICACOES?f=pjson).
- [Busca publica por ortofotos](https://geopr.iat.pr.gov.br/portal/sharing/rest/search?f=pjson&q=ortofoto&num=10).

### Ortofotos candidatas

| Fonte | Servico oficial | Evidencia tecnica | Pendencias |
| --- | --- | --- | --- |
| Ortofotos mapeamento 10 | [ImageServer](https://geopr.iat.pr.gov.br/image/rest/services/Ortofotos_mapeamento_10/ImageServer?f=pjson) | EPSG:31982; pixel declarado de 0,25 m; RGB U8; limite declarado de imagem de 15000 x 4100 px | Data, direitos, footprints e teste de pixels |
| Alto Iguacu | [ImageServer](https://geopr.iat.pr.gov.br/image/rest/services/00_PUBLICACOES/mosaico_alto_iguacu/ImageServer?f=pjson) | EPSG:31982; pixel declarado de aproximadamente 0,832 m; U16 | Data, direitos, renderizacao RGB, cobertura e qualidade para vetorizacao |
| Pro-Atlantica | [ImageServer](https://geopr.iat.pr.gov.br/image/rest/services/00_IMAGE/ortofotos_pro_atlantica/ImageServer?f=pjson) | EPSG:3857; pixel projetado declarado de 0,68 unidades; RGB U8 | GSD no terreno, data, direitos e cobertura |

O portal tambem lista um WMS de Ortofotos mapeamento 10. Priorizar o REST
ImageServer existente e homologar WMS apenas como alternativa necessaria.
Extensao retangular nao comprova imagem continua: mosaicos podem conter lacunas.
Pixel declarado nao equivale a acuracia posicional nem garante resolucao uniforme.
Datas de publicacao/modificacao do portal nao sao datas de aerolevantamento.

### Camadas candidatas

Nomes abaixo sao identificadores encontrados nos diretorios, nao promessas de
cobertura estadual, precisao ou adequacao juridica.

| Categoria | Candidatos iniciais | Verificacao pendente |
| --- | --- | --- |
| Hidrografia e nascentes | `fbds_nascentes_ht`, `fbds_rio_ate10m_larg_ht`, `00_PUBLICACOES/bc_hid_trecho_drenagem_l_10k` | Origem IAT ou terceiro, escala, abrangencia e atributos |
| Limites municipais | `Limites_Municipais`, `municipios_2023` | Escolher base adequada, versao e codigo municipal |
| Unidades de conservacao | [unidades_conservacao_estaduais](https://geopr.iat.pr.gov.br/server/rest/services/00_PUBLICACOES/unidades_conservacao_estaduais/MapServer?f=pjson) | Escopo estadual; avaliar bases municipais/federais separadamente |
| Uso e cobertura do solo | `Uso_e_Cobertura_MapBiomas_2023` e mapeamento IAT de referencia 2012 | Distinguir produtor, ano, classes e escala; nao tratar MapBiomas como producao do IAT |
| Altimetria e curvas | [bc_rel_curva_nivel_l_10k](https://geopr.iat.pr.gov.br/server/rest/services/00_PUBLICACOES/bc_rel_curva_nivel_l_10k/MapServer?f=pjson), `00_PUBLICACOES/bc_curvas_250000` | Primeira base e regional do litoral; localizar produto altimetrico complementar e respectivas unidades |

Os metadados do portal para UCs estaduais informam diferentes estagios e qualidade
de delimitacao. Exibir essa ressalva; nao apresentar os limites como certificacao
ou determinacao juridica.

## Reaproveitamento da arquitetura atual

- [app.js](../../app.js): conexao remota, selecao de fonte, mapa Leaflet e
  `ortofotoAtiva`. Atualmente, carregar ortofoto substitui o overlay anterior.
- [ortho-loader.js](../../ortho-loader.js): WMS, ArcGIS ImageServer/MapServer,
  WMTS/XYZ, reprojecao e extracao de ROI; reutilizar sem criar outro pipeline.
- [ortho-sources.json](../../ortho-sources.json): catalogo atual de imagens,
  ainda sem fontes IAT. Manter esse contrato para fontes de ortofoto.
- [ortho-license.js](../../ortho-license.js): regras de licenca e bloqueio;
  IAT permanece desconhecido nas regras atuais.
- [desktop/main.cjs](../../desktop/main.cjs): IPC `ortho-fetch-url`, transporte
  remoto existente com timeout de 45 s e limite de resposta de 64 MiB.
- [index.html](../../index.html) e [style.css](../../style.css): ponto de entrada
  do painel; preservar padroes de botoes, notificacoes e paleta laranja.

Distinguir tres responsabilidades: catalogo, overlays tematicos e fonte raster
ativa. Camadas tematicas nao devem substituir a ortofoto nem se tornar fonte de
pixels para vetorizacao. Nao encaminhar mapas tematicos ao carregador de ortofotos
apenas porque tambem sao publicados como MapServer.

## Backlog por entregas

### E1 - Homologar fontes e direitos de uso

Dependencias: nenhuma. E a porta de entrada das entregas de integracao.

- Inventariar os tres mosaicos e ao menos um produto de cada categoria escolhida.
- Registrar ID estavel, produtor, publicador, URL/item, protocolo, subcamadas,
  CRS, extensao, cobertura efetiva, escala/GSD, datas e sua proveniencia.
- Registrar atribuicao, termos e permissoes de visualizacao, extracao de pixels,
  derivados comerciais e eventual cache; metadado ausente fica desconhecido.
- Testar `exportImage`/`export`, legenda e consulta quando disponiveis.
- Selecionar ROIs pequenas dentro e fora da cobertura de cada fonte.

Aceite: matriz por produto com evidencias, amostras e status aprovado, restrito
ou pendente. Se nao houver ortofoto com uso para vetorizacao comprovado, a meta de
vetorizacao fica bloqueada explicitamente; visualizacao nao conta como substituto.
Flags tecnicas `allowAnalysis`/`allowCopy` e acesso publico nao comprovam licenca.
Nao liberar todo o dominio IAT com uma unica regra de permissao.

### E2 - Disponibilizar catalogo IAT/GeoPR na interface

Dependencias: E1 para definir produtos, metadados e operacoes permitidas.

- Adicionar entrada "Dados IAT / GeoPR" junto aos controles do mapa.
- Oferecer busca textual e filtros por categoria e intersecao com a area visivel.
- Mostrar fonte, ano conhecido, escala/resolucao, cobertura, termos e status.
- Oferecer "Adicionar ao mapa" e "Ver cobertura", sem exigir URL manual.
- Separar acoes de visualizar e usar como fonte de vetorizacao.
- Catalogo inicial curado e empacotado; nao depender de varrer o portal ao abrir.

Aceite: todas as categorias escolhidas aparecem com os produtos homologados;
itens pendentes nao recebem aparencia de disponibilidade. A intersecao por bbox
e apresentada como indicacao, nunca como garantia de pixels na area.

### E3 - Carregar ortofotos e vetorizar a ROI

Dependencias: E1 e E2; independente da implementacao dos overlays tematicos.

- Conectar as fontes aprovadas ao fluxo remoto atual.
- Selecionar uma unica ortofoto ativa, mostrar atribuicao e permitir remocao.
- Distinguir resolucao nativa declarada de resolucao solicitada/reamostrada.
- Respeitar limites de imagem do servico e os limites de ROI ja existentes.
- Tratar NoData, lacunas, ausencia de cobertura e erros HTTP/ArcGIS explicitamente.
- Extrair pixels exclusivamente da ortofoto, nunca da composicao visual do mapa.
- Preservar confirmacao/bloqueio de direitos segundo a politica existente;
  nao classificar como aberta uma fonte sem evidencia.

Aceite: para cada fonte liberada, carregar uma area homologada, desenhar ROI,
obter pixels e gerar GeoJSON `Polygon` com aneis fechados pelo pipeline assistivo
local existente, com base deterministica WASM e revisao humana. A captura da
mesma ROI nao muda ao ligar/desligar rotulos, hidrografia ou outras sobreposicoes.
Area sem dados nao produz resultado com aparencia de sucesso.

### E4 - Sobrepor cartografia e consultar informacoes

Dependencias: E1 e E2; pode evoluir em paralelo a E3.

- Implementar registro de overlays separado da fonte raster ativa.
- Entregar em incrementos: (a) hidrografia/nascentes e municipios;
  (b) UCs e uso/cobertura do solo; (c) altimetria e curvas de nivel.
- Permitir multiplas camadas, visibilidade, opacidade, ordem e remocao.
- Reutilizar renderizacao ArcGIS REST; usar tiles quando publicados e adequados,
  ou exportacao de mapa. Usar WMS apenas quando necessario e homologado.
- Consultar atributos por clique via operacao suportada e mostrar legenda.
- Para feicoes, limitar consulta a viewport/ROI e escala pertinente, com paginacao
  quando necessaria e cancelamento de consultas obsoletas; nao baixar todo o estado.
- Curvas permanecem linhas e nascentes permanecem pontos; o contrato Polygon
  refere-se ao resultado da vetorizacao, nao as camadas externas.

Aceite: ao menos uma camada homologada de cada categoria escolhida funciona no
mapa, com legenda e identificacao quando suportadas, sem substituir a ortofoto.
Ausencia de servico de altimetria adequado e bloqueio explicito, nao entrega
presumida a partir de uma simples grade de articulacao de folhas.

### E5 - Preservar contexto local e tratar indisponibilidade

Dependencias: E3 e E4.

- Restaurar IDs de fontes/camadas, visibilidade, opacidade e enquadramento usando
  o mecanismo local de estado existente, sem sincronizacao remota.
- Registrar proveniencia da fonte e parametros da ROI junto a continuidade
  operacional local em IndexedDB; usar localStorage apenas para estado leve.
- APP (Area de Preservacao Permanente) continua exclusivamente local por
  instalacao e nao e alterada por consultas a UCs, rios ou nascentes.
- Reutilizar o transporte desktop existente; nao adicionar backend remoto.
- Exibir carregamento, timeout e indisponibilidade com notificacao e recuperacao
  explicita, preservando as outras camadas e resultados ja carregados.
- Informar que consultar uma area envia bbox/coordenadas ao provedor publico;
  processamento e persistencia local nao tornam a consulta remota offline.

Aceite: reiniciar o desktop restaura a configuracao, sem gravar mosaicos completos,
sem enviar projetos/APP ao IAT e sem perder trabalho quando o servico falha.
Sem internet, arquivos locais e resultados existentes continuam utilizaveis;
camadas remotas sao indicadas como indisponiveis.

### E6 - Validar e preparar liberacao

Dependencias: E3, E4 e E5.

- Executar `npm run qa:ortho-loader` e `npm run qa:ortho-sources`; adaptar o
  verificador de fontes se necessario para os protocolos homologados.
- Adicionar testes focados de catalogo/licenca, CRS, separacao overlay/fonte,
  captura sem contaminacao, limites, cancelamento e erros.
- Usar fixtures locais para testes deterministicos; separar smoke tests online
  sujeitos a disponibilidade do IAT.
- Rodar `npm run lint` e `npm run build`.
- Homologar visualmente no desktop: trocar ortofoto, combinar os cinco grupos,
  inspecionar atributos, vetorizar ROI, exportar, reiniciar e simular falta de rede.
- Em fonte com coordenadas de controle, medir alinhamento contra a tolerancia
  definida por produto em E1; nao inferir precisao apenas pelo zoom.
- Atualizar documentacao de uso, integracoes e licencas com o que foi implementado.
- Apos mudanca no bundle, validar pacote Windows oficial AppX/MSIX no fluxo Store;
  NSIS permanece fluxo tecnico local, respeitando a politica vigente de publicacao.

Aceite: verificacoes aprovadas, evidencias por fonte/categoria e bloqueios
registrados. Nao declarar homologacao Store apenas por gerar um pacote.

## Ordem de execucao e fora do escopo

Sequencia: E1 -> E2 -> (E3 e E4) -> E5 -> E6.
E4 pode ser demonstrada por incrementos; a conclusao total exige os cinco grupos.
Esforco so sera estimado apos E1, pois licenca, cobertura e operacoes suportadas
podem alterar materialmente o trabalho. Nao ha compromisso de prazo nesta proposta.

Fora do escopo inicial: espelhamento estadual, download em massa, cache offline
de imagens, credenciais para servicos privados, edicao/publicacao no IAT,
importacao de vetores oficiais como objetos editaveis/exportaveis, analises
automaticas de APP, geracao de terreno 3D e integracao de todos os itens do portal.
Quando nao houver servico remoto utilizavel, manter importacao local existente e
registrar a limitacao, sem apresentar link de download como integracao concluida.

## Demonstracao final esperada

1. Abrir o catalogo e localizar uma fonte pela regiao do mapa.
2. Adicionar ortofoto homologada e verificar cobertura, resolucao e atribuicao.
3. Sobrepor camadas dos cinco grupos, ajustar opacidade e consultar atributos.
4. Selecionar a ortofoto como fonte, desenhar ROI e executar vetorizacao.
5. Demonstrar que desligar overlays nao muda os pixels usados na ROI.
6. Exportar resultado, reiniciar e recuperar configuracao e continuidade local.
7. Interromper a rede e demonstrar erro explicito sem perda dos resultados.
