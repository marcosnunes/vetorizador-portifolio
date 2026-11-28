# Cliente Chave e Requisitos do Cliente

> Fechamento documental: 31/10/2026 — produto 1.3.9; versão declarada do pacote AppX: 1.3.9.0.

## 1. Método de identificação

Este documento foi produzido por contrato reverso a partir das evidências presentes no README, na interface, nos módulos de negócio e nos materiais de QA. O objetivo é identificar quem é o cliente-chave implícito do produto e quais necessidades de negócio o sistema tenta resolver.

## 2. Cliente-chave identificado

O cliente-chave mais representativo do Vetorizador é:

**Coordenação de cadastro territorial, regularização fundiária ou geotecnologia de órgão público ou empresa especializada, responsável por transformar imagens, memoriais e documentos técnicos em dados geoespaciais utilizáveis com rapidez, padronização e rastreabilidade.**

## 3. Perfis secundários influenciados

- analistas geoespaciais que executam vetorização e revisão;
- equipes administrativas que manipulam PDFs e documentos técnicos;
- gestores operacionais que precisam de previsibilidade, produtividade e evidência de qualidade;
- equipes de engenharia e sustentação que mantêm o runtime desktop e os serviços auxiliares.

## 4. Requisitos do cliente

### RC-01

O cliente precisa reduzir tempo gasto com vetorização manual de feições geoespaciais, sem exigir autonomia total do sistema.

### RC-02

O cliente precisa revisar, classificar, corrigir e complementar manualmente os resultados dos fluxos automático e manual antes da exportação, mantendo controle operacional. A assistência automática deve agilizar a interface, não bloquear a interação enquanto tarefas de captura e persistência de feedback são executadas.

### RC-03

O cliente precisa gerar saídas compatíveis com ferramentas GIS, especialmente GeoJSON e Shapefile.

### RC-04

O cliente precisa operar em ambiente corporativo com restrições de rede e, quando necessário, em runtime desktop instalável no Windows.

### RC-05

O cliente precisa integrar tarefas cartográficas e documentais em um único ambiente de trabalho.

### RC-06

O cliente precisa de rastreabilidade mínima do processamento, incluindo métricas, relatórios e histórico de execução.

### RC-07

O cliente precisa de continuidade operacional mesmo sem conectividade de rede para fluxos locais do desktop.

### RC-08

O cliente precisa que o sistema possa melhorar ao longo do tempo com feedback humano local e controlado, sem que a captura de feedback seja pré-condição para refletir imediatamente as ações do operador na interface.

### RC-09

O cliente precisa de uma experiência simples para operadores não especialistas, sem impedir configuração avançada por usuários mais técnicos.

### RC-10

O cliente precisa de segurança operacional no sentido de preservar consistência de geometria, evitar resultados inutilizáveis e manter contratos determinísticos para processos críticos.

## 6. Limites observados na revisão

A evidência atual sustenta assistência automática com revisão e complementação humanas, não autonomia integral. A geometria de `uso_solo` foi aprovada visualmente e passou pelos indicadores topológicos registrados, mas o QA estrito ainda apresenta falhas heurísticas de confiança, fragmentação e proporção de feições de qualidade alta; não há benchmark real que comprove acurácia semântica. A revisão E2E interativa do fluxo manual permanece pendente.

## 5. Implicações para engenharia

Esses requisitos do cliente indicam que a engenharia deve priorizar:

1. confiabilidade do pipeline geoespacial;
2. clareza das fronteiras entre operação local, camada de referencia e telemetria;
3. modularidade para evolução sem regressão;
4. melhor observabilidade do processamento e do comportamento operacional.
