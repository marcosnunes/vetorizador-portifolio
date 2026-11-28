# Contrato de Chaves de Armazenamento Local

> Fechamento documental: 31/10/2026 — produto 1.3.9; versão declarada do pacote AppX: 1.3.9.0.

Este documento centraliza todas as chaves de `localStorage` e `IndexedDB` utilizadas pelo Vetorizador. Qualquer leitura ou escrita nesses stores deve passar pelo módulo canonical correspondente.

A persistência operacional do desktop é local-first: execuções e feedback de vetorização são armazenados no IndexedDB `vetorizador_learning_db`; a Área de Preservação Permanente (APP) é armazenada localmente por instalação em `vetorizador_app_boundary_v2`. Não há Firebase/Firestore ou sincronização remota ativa.

---

## localStorage

| Chave | Módulo canonical | Propósito |
|---|---|---|
| `vetorizador_feature_flags_v1` | `feature-flag-manager.js` | Overrides persistidos das feature flags |
| `vetorizador_assist_telemetry_v1` | `app.js` (`registrarTelemetriaAssist`) | Telemetria de decisões do assistente (pré/pós-processamento) |
| `vetorizador_app_boundary_v2` | `app-boundary-manager.js` | Snapshot local da camada de referencia topografica, serializado como GeoJSON |
| `vetorizador_app_boundary_v1` | `app-boundary-manager.js` | Chave legada lida apenas para migração local para `_v2` |
| `vetorizador_hidden_roof_calibration_v1` | `app.js` | Ajustes locais auxiliares para cenários de telhado parcialmente oculto |

## IndexedDB — `vetorizador_learning_db` (versão 1)

| Object Store | Chave primária | Propósito |
|---|---|---|
| `runs` | `runId` | Registro de execuções de vetorização automática |
| `feedback` | `id` (autoincrement) | Feedback manual do usuário sobre polígonos gerados |

### Regras de acesso

- Somente `app.js` acessa o IndexedDB diretamente via funções `idbGetAll`, `idbAdd`, `idbPut`.
- Módulos filhos (managers) recebem dados via callbacks ou parâmetros — nunca abrem o banco diretamente.
- Dados de aprendizado permanecem restritos ao armazenamento local.

## IndexedDB — `vetorizador_diagnostic_archive_db` (versão 1)

| Object Store | Chave primária | Propósito |
|---|---|---|
| `entries` | `id` (`sessionId:seq`) | Archive persistido de eventos de diagnóstico por sessão |
| `sessions` | `sessionId` | Metadados de sessão de diagnóstico (início/fim, status, versões) |

### Regras de acesso

- Somente `diagnostic-logger.js` abre e escreve nesse banco.
- A exportação de diagnóstico consolida `entries` persistidas com buffer em memória antes de gerar o JSON final.
- O logger registra eventos automaticamente durante toda a sessão ativa (UI e rede com throttling para eventos de alta frequência).
- A retenção local opera em modo `session-only`, com limpeza automática de sessões antigas para evitar sobrecarga de cache.
- A exportação JSON divide a serialização em partes de até 256 Ki caracteres e não trunca registros; a geração ainda carrega o arquivo/contexto inteiro em memória e envia o array inteiro pelo IPC para persistência local.
- A operação de copiar para clipboard continua usando `JSON.stringify` do documento completo; não se beneficia da serialização em chunks do download.

## Limites de memória

Serializar em partes evita construir uma única string gigante, mas não torna a leitura/geração em streaming nem remove o limite de memória do processo: entradas arquivadas, contexto de auditoria, objeto exportado, partes e Blob podem coexistir durante o processamento. O salvamento por IPC grava as partes sequencialmente em disco, sem concatená-las no processo principal. Nenhuma destas limitações é resolvida por aumentar o limite de armazenamento ou eliminar dados do usuário.

---

## Chaves inativas para remoção futura

| Chave | Motivo |
|---|---|
| `vetorizador_feature_flags_v0` | Chave inativa, substituida por `vetorizador_feature_flags_v1` |
