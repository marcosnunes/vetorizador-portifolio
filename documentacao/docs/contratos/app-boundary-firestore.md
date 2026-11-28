# Contrato da APP (Área de Preservação Permanente) — Desktop Local-Only

> Fechamento documental: 31/10/2026 — produto 1.3.9; versão declarada do pacote AppX: 1.3.9.0.
>
> O nome histórico deste arquivo contém `firestore`; ele é mantido para não quebrar links existentes. O fluxo desktop atual não usa Firebase nem Firestore. A APP é persistida localmente por instalação.

Este documento registra o contrato vigente da Área de Preservação Permanente (APP) na versão desktop: persistência local por instalação, sem sincronização remota.

---

## Proposito

A APP é uma camada de limite institucional carregada e persistida localmente na máquina do usuário que instalou o desktop. Não é uma camada compartilhada por servidor; os dados operacionais do desktop permanecem locais.

---

## Contrato vigente (desktop)

### Armazenamento

- chave localStorage: `vetorizador_app_boundary_v2`
- fallback de migração: `vetorizador_app_boundary_v1`

### Estrutura persistida

```json
{
  "geojson": { "type": "FeatureCollection", "features": [] },
  "metadata": {
    "loadedAt": "2026-04-11T00:00:00.000Z",
    "fileName": "app_limite.zip",
    "source": "shapefile-zip-frontend-fallback"
  }
}
```

### Regras operacionais

- A APP é carregada por arquivo local (`.zip`) e normalizada no frontend.
- A APP não depende de autenticação, listener remoto ou conectividade para uso no desktop.
- Limpar a APP remove a camada do mapa, o estado atual e o cache local da instalação.

---

## Orquestracao em `app-boundary-manager.js`

O `AppBoundaryManager` centraliza todo o ciclo de vida da camada de referencia:

| Método | Ação |
|---|---|
| `restaurarLocal()` | Restaura do `localStorage` |
| `restaurarRemotaSeNecessario()` | Nome legado de compatibilidade; não executa restauração remota |
| `registrarListenerRemoto()` | Nome legado de compatibilidade; não registra listener externo |
| `aplicarSnapshotRemoto(snapshot)` | Nome legado de compatibilidade; quando chamado, aplica dados ao cache local, sem integração remota |
| `persistir()` | Salva no localStorage |
| `limpar()` | Remove do mapa, do estado e do localStorage |

---

## Limite de tamanho de upload

**`APP_BOUNDARY_MAX_UPLOAD_BYTES = 20971520` (20 MB)**

Definido em `app-boundary-manager.js`. Qualquer arquivo `.zip` de shapefile maior que esse limite e rejeitado antes do processamento.

---

## Isolamento de dados

A APP contém apenas geometrias de limite institucional. Nenhum dado de runs de vetorização, feedback de qualidade, feature flags ou modelos ML é gravado junto ao payload da camada. Execuções e feedback permanecem em IndexedDB `vetorizador_learning_db`; outros estados e telemetria permanecem em chaves locais dedicadas conforme o domínio. Não há sincronização com Firebase/Firestore.
