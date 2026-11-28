# Requisitos Não Funcionais

> Evidências históricas: 31/10/2026 — produto 1.3.9 e manifesto 1.3.9.0. A versão atualmente declarada é 1.4.8 / 1.4.8.0; essas evidências não homologam o pacote atual.

## 1. Visão geral

Os requisitos não funcionais foram derivados do código, das instruções operacionais e das evidências de QA disponíveis. Metas, limiares automatizados e resultados observados são identificados separadamente.

## 2. Lista de requisitos

### RNF-01 Consistência geométrica

O sistema deve exportar GeoJSON com polígonos válidos e anéis fechados. Furos e partes devem ser preservados quando a geometria os contém. A integridade topológica é verificada por validade, kinks, sobreposição e, quando a ROI está disponível, cobertura e área fora da ROI; a verificação de fechamento sozinha não comprova qualidade semântica.

### RNF-02 Determinismo do núcleo

A geração primária de polígonos deve permanecer determinística e baseada em WASM, sem substituição por IA generativa.

### RNF-03 Desempenho operacional

O objetivo de até 60 segundos por imagem permanece uma meta de engenharia para cenários avaliados, não uma garantia universal. O tempo de correção topológica de uma execução não substitui medição total comparável nem benchmark de desempenho.

### RNF-04 Qualidade mínima do resultado

Quando existir ground truth, F1 e IoU devem ser calculados a partir de referências reais, amostras identificadas e proveniência verificável. Os objetivos de F1 >= 0,70 e IoU >= 0,60 permanecem metas, não resultados medidos nem gates configurados. Os gates atuais em `feature-flag-manager.js` e `scripts/verify-benchmark-gates.mjs` são: `cobertura` F1 >= 0,55, IoU >= 0,50 e overhead assistivo <= 30%; `uso_solo` F1 >= 0,48, IoU >= 0,40 e overhead <= 35%. Os dois perfis ainda requerem `deltaQualMin: 0`. O gate final exige pelo menos cinco execuções distintas por preset, hashes e proveniência; o autoteste sintético não equivale a benchmark real.

### RNF-05 Continuidade offline parcial

O sistema deve continuar operando localmente nos fluxos suportados, com persistência operacional em IndexedDB e armazenamento da Área de Preservação Permanente (APP) em `localStorage`. Consultas a WFS, geocodificação e elevação continuam condicionadas à conectividade e à disponibilidade dos serviços externos.

### RNF-06 Usabilidade por perfis distintos

O sistema deve oferecer experiência simplificada para operação rápida e controles avançados para usuários especialistas.

### RNF-07 Observabilidade mínima

O sistema deve registrar informações suficientes para diagnosticar falhas em WASM, persistência local, decisões heurísticas e topologia. Exportações de diagnóstico mantêm todos os dados e são montadas em partes, porém carregam o arquivo/contexto completo em memória; a cópia para clipboard ainda serializa o documento integralmente.

### RNF-08 Portabilidade de ambiente

O produto deve operar em runtime desktop baseado em Electron no Windows. A configuração declara Node `>=20 <25`, Electron e geração de instalador NSIS/AppX; a versão declarada é 1.4.8 e o manifesto AppX declara 1.4.8.0. O MSIX 1.4.8 foi gerado para submissão; isso não representa homologação ou publicação.

### RNF-09 Robustez a falhas de dependência

O sistema deve apresentar fallback ou mensagens de erro claras quando módulos críticos como WASM ou bibliotecas de exportação não estiverem disponíveis.

### RNF-10 Manutenibilidade arquitetural

A evolução do produto deve preservar contratos entre vetorização determinística, pós-processamento heurístico local e persistência local.

### RNF-11 Segurança operacional de dados

O sistema deve preservar isolamento de dados operacionais locais, evitando mistura indevida entre runs, feedback, camada de referencia e telemetria.

### RNF-12 Compatibilidade de integração

Os formatos exportados e consumidos devem permanecer compatíveis com ecossistemas GIS e rotinas documentais corporativas.

### RNF-13 Escalabilidade funcional moderada

O sistema deve suportar crescimento incremental de presets, módulos documentais e endpoints locais sem quebrar o fluxo principal.

### RNF-14 Auditabilidade

As decisões relevantes de filtro, benchmark e telemetria operacional devem ser rastreáveis por logs ou artefatos de apoio.

## 3. Evidências, status e limites

- O resultado visual de `uso_solo` foi aprovado, e a execução registrada apresentou cobertura de ROI `0.9999999991385117`, sobreposição de `1.741706e-10 m²`, zero polígonos inválidos e zero kinks. Isso atesta a geometria daquele run, não a precisão semântica de todas as classes.
- A exportação final observada de `cobertura` apresentou 134 polígonos válidos e fechados, zero kinks, sobreposição `4.8678757897e-9 m²` e área fora da ROI `1.67875284e-11 m²`. A correção topológica removeu `109.15199579 m²` de sobreposição e dividiu uma feição; o resultado foi inspecionado visualmente.
- A execução estrita mais recente de QA de `uso_solo` teve 3 falhas entre 17 verificações, relacionadas às heurísticas de confiança, fragmentação e proporção de feições de qualidade alta. Os alvos não foram reduzidos para obter aprovação.
- Não há benchmark real concluído com ground truth suficiente; portanto, F1/IoU e aprovação integral por preset permanecem não demonstrados. O E2E interativo do fluxo manual também permanece pendente.

Os comandos QA configurados no pacote incluem `npm run qa:uso-solo:topology`, `npm run qa:cobertura:topology`, `npm run qa:geo-postprocess:nms`, `npm run qa:benchmark:gates`, `npm run qa:phase2:core`, `npm run lint` e `npm run build`. A existência de um script não significa que foi executado nesta revisão; os resultados acima são os registrados para as execuções descritas.