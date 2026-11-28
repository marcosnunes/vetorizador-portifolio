# Padrao de Escrita de Codigo

## Objetivo

Consolidar o padrao de escrita de codigo atualmente praticado no Vetorizador para manter consistencia, facilitar manutencao e reduzir regressao em evolucoes futuras.

## Principios praticados no codigo atual

1. fluxo principal deterministico (assistivo local) no caminho de vetorizacao;
2. modularizacao incremental: extrair fronteiras pequenas e estaveis sem reescrever o app;
3. observabilidade ativa: eventos relevantes emitidos em `window.DIAG` por categoria;
4. tolerancia a falhas com guard clauses e `try/catch` em pontos de integracao externa;
5. compatibilidade operacional desktop-first, com persistencia local como fonte principal de continuidade.

## Estrutura e organizacao

### Orquestrador central

- `app.js` permanece como orquestrador da sessao de mapa e UX operacional.
- Novas mudancas devem priorizar extracao para modulos dedicados quando o bloco tiver fronteira clara (ex.: politica de selecao, utilitarios de diagnostico, pipeline boundary).

### Modulos de fronteira

- Modulos devem expor API pequena e explicita.
- Evitar efeitos colaterais no import; inicializacao deve acontecer por chamadas claras no bootstrap.
- Nomes de funcao devem refletir intencao de negocio (ex.: `aplicarSelecaoCandidataNoMapa`, `consultarSigefWfsPorRoi`).

## Convencoes de estilo

### Linguagem e nomeacao

- idioma preferencial em portugues para funcoes de dominio e mensagens de operacao;
- `camelCase` para funcoes/variaveis;
- `UPPER_SNAKE_CASE` para constantes globais e chaves estaveis;
- nomes devem ser descritivos por comportamento, nao por detalhe de implementacao.

### Fluxo de controle

- preferir guard clauses no inicio da funcao para reduzir aninhamento;
- separar caminho feliz e caminho de erro com mensagens claras e telemetria;
- evitar logica duplicada de politica (centralizar em helper/modulo dedicado).

### Tratamento de erros

- usar `try/catch` em fronteiras de I/O, parser, exportacao, rede e APIs externas;
- registrar erro com contexto em `window.DIAG?.error`;
- manter mensagem orientada ao operador em `mostrarNotificacao` quando houver impacto na UX.

## Observabilidade e diagnostico

### Categorias

- usar categorias consistentes (`APP`, `FLOW`, `NET`, `BOUNDARY`, `PRESET`, `SCENE`, `GEO`);
- para fluxo operacional, preferir trilha `start/success/error`.

### API recomendada

- `flowStart(nome, detalhes)`;
- `flowSuccess(nome, detalhes)`;
- `flowError(nome, erro)`.

### Regras

- nao registrar dados sensiveis em texto aberto;
- logs devem ser uteis para reproduzir contexto (ids, contagens, estado de modo, origem da acao).

## Padrao de selecao e UX cartografica

- politica de abertura de popup centralizada em helper (`shouldOpenPopupForSelection`);
- clique simples seleciona e abre popup;
- Shift+clique faz multi-selecao sem popup;
- desambiguacao em sobreposicao: escolha explicita no modal e aplicacao no item escolhido.

## Persistencia e estado

- persistencia operacional local-first (IndexedDB/localStorage);
- APP (Area de Preservacao Permanente) local por instalacao desktop;
- estado de selecao e sessao deve ser atualizado em pontos unicos para reduzir divergencia visual.

## Regras de evolucao segura

1. toda alteracao funcional deve manter `npm run lint` e `npm run build` verdes;
2. mudancas de UX em selecao/snap exigem validacao cruzada nas quatro fontes (vetorizado, desenhado, carregado, SIGEF);
3. ao extrair modulo, manter assinatura compatível no callsite e migrar em etapas pequenas;
4. atualizar documentacao de fluxos sempre que politica operacional mudar.
5. em operacoes manuais, aplicar primeiro a mudanca visual/geometrica confirmada; captura de imagem e persistencia de feedback devem ser diferidas e nao bloquear a resposta da UI;
6. ao corrigir topologia, validar `booleanValid`, kinks, cobertura/footprint e interseccoes geometricas reais; nao usar bounding boxes como substituto de overlap;
7. distinguir alteracao topologica de nova deteccao. Em `cobertura`, splits de diferenca preservam todas as partes e nao aumentam contagem de objetos detectados;
8. manter `uso_solo` raster `classMap` como segmentacao primaria da ROI aprovada; nao adicionar limpeza destrutiva, fusao ou consolidacao automatica por classe sem evidencia e autorizacao especificas.

## Checklist rapido para PR

- [ ] comportamento principal preservado
- [ ] logs de fluxo `start/success/error` adicionados quando aplicavel
- [ ] sem variaveis mortas ou parametros nao usados
- [ ] mensagens de erro para operador e para diagnostico
- [ ] lint e build executados com sucesso

