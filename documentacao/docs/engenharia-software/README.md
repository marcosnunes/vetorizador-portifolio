# Engenharia de Software do Vetorizador

## Objetivo

Esta documentacao descreve o Vetorizador como sistema de software completo. O foco nao e apenas o que o produto faz, mas como ele esta organizado, como seus modulos se relacionam, quais contratos precisam ser preservados e onde estao os pontos criticos para evolucao e escala.

## Escopo coberto

A suite cobre:

- arquitetura logica do aplicativo desktop;
- catalogo de modulos e responsabilidades por arquivo e pasta;
- persistencia, configuracoes e principais contratos de dados;
- inventario completo de dados processados no pipeline ponta a ponta;
- contrato de qualidade geometrica no preset `uso_solo` (particao da ROI, contorno por vizinhanca e controle de sobreposicao);
- engenharia de presets com documentos separados por perfil;
- fluxos operacionais e integracoes do produto;
- fluxo SIGEF de confrontacao, memorial descritivo e exportacao do imovel confrontado;
- importacao SIGEF por SHP de poligonos e por SHP de pontos com vertices certificados;
- desambiguacao global para nomeacao do poligono de referencia no memorial;
- exportacao do imovel confrontado em ZIP com SHP de poligono e SHP de pontos de vertices (DE/PARA);
- diagnostico operacional com cobertura ampliada para importacao SIGEF, desambiguacao, memorial e exportacao;
- build, empacotamento, distribuicao e runbooks tecnicos;
- diretrizes para refino arquitetural e escalabilidade.

## Leitura recomendada

1. `visao-geral-da-arquitetura.md`
2. `catalogo-de-modulos.md`
3. `padrao-de-escrita-de-codigo.md`
4. `persistencia-configuracao-e-dados.md`
5. `dados-processados-e-protocolos.md`
6. `presets/README.md`
7. `fluxos-operacionais-e-integracoes.md`
8. `../contratos/wasm-contract.md` e `../contratos/storage-keys.md`
9. `build-empacotamento-e-runbooks.md`
10. `seguranca-superficie-de-ataque.md`
11. `estrategia-de-evolucao-e-escala.md`
12. `metricas-de-software.md` — painel unificado de rastreabilidade de requisitos e metricas tecnicas
13. `../CERTIFICATION_AND_COMPLIANCE.md` — Status Microsoft Store e rastreamento de issues
14. `../WINDOWS_STORE_GUIDE.md` — Pipeline de build e submissao para Store

## Principios que devem permanecer verdadeiros

- A extracao geometrica e deterministica e varia por preset: WASM em `cobertura`, raster `classMap` em `uso_solo` e fallback por mascara/WASM somente em contingencia neste preset.
- A etapa assistiva usa runtime local no desktop; nao substitui a segmentacao/deteccao base nem depende de sincronizacao remota.
- No `uso_solo`, a geometria nasce da particao espacial por cor; a classificacao semantica pode ser validada/ajustada manualmente depois.
- No preset `uso_solo`, a segmentacao raster `classMap` cobre a ROI inteira; a vetorizacao de contornos preserva holes e contatos diagonais, sem consolidacao final automatica por classe nem mascara agregada de floresta.
- No preset `cobertura`, a etapa final de topologia recorta a ROI e remove sobreposicoes por prioridade estavel de confianca; ela nao cria deteccoes nem preenche terreno.
- A classificacao e a confirmacao de edicao manual atualizam a interface antes da captura/persistencia de feedback, que e diferida. A validacao manual interativa ponta a ponta ainda esta pendente.
- A persistencia operacional principal e local; a camada de referencia topografica permanece local por instalacao desktop.
- A distribuicao oficial prioriza a Windows Store, mas o repositorio tambem mantem NSIS para instalacao tecnica local e desenvolvimento; nao ha dependencia de sincronizacao remota para a operacao.
- O ciclo documental v1.3.9 (31/10/2026) nao representa novo instalador, submissao a loja, benchmark real ou certificacao integral.
- O runtime desktop precisa continuar funcional em ambientes Windows com rede restrita.
- O runtime desktop nao deve expor servicos para a rede local; a superficie HTTP embarcada e restrita a loopback com endurecimento de origem e navegacao.
- O shell principal continua sendo uma composicao entre Vetorizador, PDFSpliter e servicos locais embarcados.

## Relacao com outros documentos

- Requisitos e escopo contratual estao em `docs/requisitos/`.
- Certificacao e conformidade: veja `../CERTIFICATION_AND_COMPLIANCE.md`.
- Windows Store e build pipeline: veja `../WINDOWS_STORE_GUIDE.md`.
- Comparativa arquitetural (Electron vs WinUI): veja `../WINUI_COMPARISON.md`.
- Audit de documentacao: veja `../BUILD_AND_PACKAGING_AUDIT.md`.
- Analise por padroes de design e passivos arquiteturais esta em `docs/arquitetura/padroes-gof-vetorizador.md`.
- Licencas e notas de redistribuicao estao em `docs/licencas.md`.
