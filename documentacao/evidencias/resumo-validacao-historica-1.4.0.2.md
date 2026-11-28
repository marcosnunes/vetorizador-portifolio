# Resumo documental da validação histórica 1.4.0.2

> **Natureza do documento:** resumo elaborado em 28/11/2026 a partir da documentação existente. Não é relatório original de teste, log, assinatura, pacote MSIX ou comprovação independente. Os arquivos originais citados abaixo não foram encontrados no workspace.

## Contexto

- Pacote histórico: Vetorizador Inteligente 1.4.0.2 para Windows x64.
- Data do reteste documentado: 07/11/2026.
- Fonte: [Certificação e compliance do portfólio](../../certificacao-compliance.html#validacao-140) e [documentação de certificação](../docs/CERTIFICATION_AND_COMPLIANCE.md).
- Versão declarada na revisão documental atual: 1.4.8 / manifesto 1.4.8.0. Os resultados históricos não comprovam que essa versão foi instalada, testada ou homologada.

## Resultados relatados na documentação

- WACK 10.0.18362.1: resultado geral PASS, com 22 de 24 verificações aprovadas e duas pendências opcionais.
- Instalação por atualização e inferência local de visão, OCR e memorial no dispositivo de desenvolvimento, com Smart App Control ativo.
- Assinatura local do pacote de teste relatada como `Valid`; 428 componentes nativos verificados.
- Pacote histórico: 6.259.758.000 bytes; SHA-256 registrado: `9CAF5D254680DFB9F11B4F56A6FE9715DF99FE67E4397282C0D2B51AD41083AE`.

Esses dados reproduzem o que está registrado nas fontes acima. Sem os artefatos originais, este resumo não permite verificar novamente os resultados nem o hash.

## Arquivos originais não localizados

O caminho histórico registrado foi `release/packaging-audit/resume-1402-20261107-1652/`, com os arquivos:

- `verified-msix.json`
- `final-signing.log`
- `wack-1402.xml`
- `installed-runtime-tests.json`
- `ci-policies.json`
- `ci-runtime-events.json`

Nenhum desses arquivos foi recriado ou substituído por dados inventados. Caso sejam recuperados, devem ser revisados antes de disponibilização. Uma nova execução de WACK e dos testes na versão atual pode gerar **novas** evidências, mas não recria os relatórios históricos.

A pasta de diagnósticos indicada pelo responsável contém capturas, dados geoespaciais e diagnósticos de 21/11/2026, não os arquivos de WACK listados acima. Os dados operacionais não foram incorporados a este portfólio.

## Limites

O resultado geral WACK relatado não equivale à certificação Microsoft Store. Testes locais de inferência não comprovam compatibilidade em outros computadores, segurança integral, qualidade documental, benchmark de acurácia ou aprovação profissional para SIGEF.
