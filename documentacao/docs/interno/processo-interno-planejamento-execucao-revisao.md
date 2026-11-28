# Processo interno — planejamento, execução e revisão (CMMI-S1-03)

- **Data:** 07/10/2026
- **Versão:** 1.0 (aprovado pelo patrocinador em 08/10/2026; autorrevisão sem independência)
- **Escopo:** trabalho de desenvolvimento do Vetorizador, proporcional a uma equipe de uma pessoa.

## 1. Papéis

Todos atribuídos a Marcos Roberto Nunes Lindolpho (ver plano CMMI, seção 6). Autorrevisão não conta como verificação independente; registrar a limitação em cada aceite.

## 2. Planejamento

1. Registrar cada item de trabalho (issue ou linha do plano) com objetivo, critério de aceite verificável e estimativa.
2. Definir o conjunto de uma iteração (sprint) conforme capacidade real; itens não iniciados voltam ao backlog.
3. Identificar riscos e dependências no início (dados, credenciais, acesso a fonte oficial).

## 3. Execução

1. Uma mudança por commit lógico, com mensagem descritiva.
2. Parâmetros de processamento só em `CONFIG`; persistência local-first; sem `alert()`.
3. Mudança em contrato público (`window.*`, GeoJSON `Polygon`, rotas `/api/*`) exige nota na documentação e no plano.
4. Nunca versionar `qa-results/`, segredos, certificados ou dados de clientes.

## 4. Verificação (QA)

Antes de cada commit relevante: `npm run lint`, `npm run build` e `git diff --check`. Mudanças em vetorização acrescentam `npm run qa:vectorization:e2e -- --strict=true`. O CI (`.github/workflows/ci.yml`) repete lint, build e QA em runner limpo.

Resultados possíveis por critério: `pass`, `fail`, `não executado`, `bloqueado`. Nada é marcado `pass` sem execução registrada.

## 5. Revisão e aceite

1. Ao fim da iteração, comparar critérios de aceite com evidências (runs de CI, saídas de scripts, docs).
2. Registrar desvios, itens carregados (carry-over) e retrospectiva curta no plano.
3. Aceite do patrocinador; se for autorrevisão, anotar "sem revisão independente".

## 6. Mudanças, exceções e impedimentos

- **Mudança de escopo/critério:** registrar decisão datada no plano, com motivo. Critérios de gate não são relaxados para "passar" resultados; mudar um limiar exige decisão formal e versionada.
- **Exceção:** registrar o que foi dispensado, motivo, risco e prazo para regularizar.
- **Impedimento:** marcar o item como `bloqueado` com a causa (ex.: fonte/licença do dataset, acesso ao Model Viewer).

## 7. Não conformidades

Falha de CI, defeito conhecido ou evidência faltante vira item rastreado (issue/linha do plano) com causa, correção e verificação. Defeitos conhecidos hoje: fluxo PDFtoArcGIS/OCR ainda não caracterizado; benchmark sem baseline aprovada.

## 8. Encerramento da iteração

Atualizar o plano, confirmar CI verde no commit final, verificar que logs/artefatos não contêm segredos ou dados pessoais, e listar pendências para a próxima iteração.
