# Estratégia de instalador local com certificado

## Status

**Documento estratégico. Não implementar ainda.**

O MSIX publicado na Microsoft Store permanece intacto e continua sendo o canal público principal. Esta estratégia descreve um canal local B2B para clientes que aceitam aprovar um certificado de desenvolvimento/organização na própria infraestrutura.

## Respostas executivas

### 1. Podemos gerar um instalador com botões para aprovação?

Sim. O instalador local pode apresentar uma interface com:

- identidade do publicador;
- emissor, validade e thumbprint do certificado;
- finalidade do certificado;
- explicação sobre o escopo da confiança;
- botão `Instalar certificado e continuar`;
- botão `Abrir instruções para a TI`;
- botão `Cancelar`.

A instalação do certificado deve sempre exigir consentimento explícito e elevação UAC. O instalador não deve importar certificados silenciosamente nem executar como administrador sem informar o usuário.

### Limites importantes

A interface não transforma um certificado autoassinado em certificado público. Ela apenas facilita a instalação da confiança em uma máquina controlada pelo cliente.

O SmartScreen pode bloquear o instalador antes que a interface seja exibida. Por isso, para máquinas externas não gerenciadas, essa estratégia exige uma assinatura pública confiável. Para ambientes corporativos controlados, uma PKI interna pode ser usada com implantação pela TI.

Em ambiente corporativo, o caminho preferencial é a TI distribuir a confiança por GPO, Intune, MDM ou PKI interna. O botão do instalador deve ser um fallback assistido, não a única política de segurança.

## 2. Definição: EXE/NSIS

O instalador local oficial será exclusivamente **EXE/NSIS**. MSI está fora do escopo deste projeto.

| Artefato | Papel recomendado |
| --- | --- |
| `Vetorizador Inteligente Setup.exe` | Bootstrapper com interface, aprovação do certificado, pré-requisitos e instalação orientada |
| `.msix` | Canal Microsoft Store, sem alteração no fluxo publicado |

### Por que o EXE bootstrapper é melhor para a interface

O EXE/NSIS permite controlar facilmente:

- telas e botões;
- leitura e exibição do certificado;
- solicitação de UAC;
- importação assistida do `.cer`;
- validação da pasta do modelo;
- execução da etapa de instalação NSIS;
- mensagens de erro e rollback.

Instalações silenciosas futuras usarão os parâmetros do próprio NSIS. Não será criado um segundo pacote MSI para evitar duplicação de canal, manutenção e testes.

## Arquitetura futura recomendada

```text
Download controlado
        |
        v
Vetorizador Inteligente Setup.exe  (instalador NSIS)
        |
        +--> Exibe dados do certificado
        |
        +--> Usuário escolhe instalar confiança
        |
        +--> UAC / ação administrativa
        |
        +--> Importa certificado .cer em escopo definido
        |
        +--> Valida assinatura e cadeia
        |
        +--> Executa a instalação NSIS
        |
        +--> Copia/valida o modelo GGUF externo
        |
        v
Aplicativo instalado
```

## Escopo da confiança

O instalador deve oferecer uma escolha clara, com recomendação de menor escopo:

1. **Usuário atual**: preferencial para homologação e usuários sem administração central.
2. **Computador local**: exige UAC; usar somente quando aprovado pela TI.
3. **GPO/Intune/PKI corporativa**: preferencial para produção interna.

Não instalar automaticamente o certificado na raiz de confiança de todos os computadores. A raiz `Trusted Root Certification Authorities` concede poder amplo e deve ser usada apenas quando a organização controla a PKI e aprovou formalmente essa política.

Para o certificado do próprio publicador, a TI deve avaliar a combinação de `Trusted Publishers` e `Trusted People` conforme a cadeia usada. O instalador deve mostrar exatamente o repositório de destino antes da confirmação.

## Fluxo visual do bootstrapper

### Tela 1: boas-vindas

- nome e versão do Vetorizador;
- finalidade da instalação;
- aviso de que o pacote é para implantação local controlada;
- link para política de privacidade e termos.

### Tela 2: certificado

Exibir:

- sujeito/publicador;
- emissor;
- validade;
- thumbprint SHA-256/SHA-1 para conferência;
- status da assinatura do instalador;
- escopo escolhido.

Botões:

- `Instalar confiança e continuar`;
- `Já confio neste certificado`;
- `Abrir instruções para TI`;
- `Cancelar`.

### Tela 3: modelo local

O NSIS atual não embute o GGUF de aproximadamente 5,3 GB por causa do limite do formato. O instalador deve verificar a pasta irmã:

```text
Vetorizador Inteligente Setup.exe
vetorizador-ai-model\claude2-alpaca-7b.Q6_K.gguf
```

Exibir:

- tamanho esperado;
- SHA-256 esperado;
- status do arquivo;
- opção de continuar em fallback determinístico quando permitido;
- opção de cancelar para corrigir os arquivos.

### Tela 4: instalação

- executar a etapa NSIS;
- mostrar progresso;
- registrar logs locais sem senhas ou tokens;
- permitir cancelamento seguro.

### Tela 5: conclusão

- caminho instalado;
- status do certificado;
- status do modelo;
- atalho para iniciar o Vetorizador;
- botão para abrir o manual de suporte.

## Requisitos de assinatura

### Fase gratuita/controlada

Usar o `devcert.pfx` somente para homologação ou implantação em clientes que aprovem explicitamente a confiança.

Distribuir:

- instalador;
- certificado público `.cer`, nunca o `.pfx`;
- SHA-256 do instalador;
- manual de aprovação;
- script opcional de implantação da TI.

Nunca distribuir a chave privada `.pfx` com o produto.

### Fase pública

Para distribuição sem aprovação manual em computadores externos, substituir o certificado autoassinado por um certificado Authenticode público tradicional:

- certificado Authenticode OV ou EV de uma autoridade certificadora;
- chave protegida por token, HSM ou serviço de assinatura compatível;
- timestamp verificável.

### Política de assinatura do projeto

O Azure Artifact Signing está explicitamente fora do escopo deste projeto. Não criar conta, perfil, integração SignTool/Dlib, dependência Azure ou orçamento relacionado a esse serviço.

Para distribuição pública, exigir:

- assinatura aceita em uma instalação limpa do Windows;
- cadeia publicamente confiável, não apenas autoassinada;
- finalidade de assinatura de código;
- chave privada protegida por token, HSM ou serviço equivalente;
- timestamp verificável;
- assinatura válida no instalador, desinstalador e executáveis internos;
- custo, renovação e suporte conhecidos;
- nenhuma instalação manual de certificado necessária para o cliente comum.

A certificação do MSIX pela Microsoft Store, sozinha, não atende esses requisitos para o EXE externo. A Store assina o pacote publicado, mas não fornece a chave privada para assinar instaladores independentes.

Se a solução for apenas autoassinatura ou PKI interna, ela deve ser usada somente para clientes controlados por TI. Nesse caso, o software continua comercializável como implantação B2B assistida, mas não como download público sem avisos.

O instalador EXE e os executáveis internos devem ser assinados. Todos devem receber timestamp.

## Comandos corporativos planejados

O instalador NSIS terá modo silencioso para implantação corporativa:

```cmd
"Vetorizador Inteligente Setup.exe" /S /D=C:\Program Files\Vetorizador Inteligente
```

O parâmetro `/D` deve ser o último argumento. A política de confiança do certificado continua sendo administrada pela TI.

### Certificado com aprovação da TI

O comando definitivo dependerá do repositório de certificado escolhido e da política da empresa. O instalador não deve assumir que `certutil` em `TrustedRoot` é seguro para todos os clientes.

Exemplo somente para ambiente previamente aprovado:

```cmd
certutil -addstore -f TrustedPublisher Vetorizador.cer
```

Para produção corporativa, preferir GPO/Intune/PKI em vez de distribuir esse comando livremente.

## Modelo comercial possível

É possível comercializar o software mesmo com certificado autoassinado quando o contrato for de implantação controlada. A oferta deve incluir:

- licença/serviço de implantação;
- pacote assinado para o ambiente do cliente;
- aprovação do certificado pela TI;
- instalação assistida;
- suporte;
- atualização e manutenção.

Não anunciar o pacote como instalação pública sem avisos. O cliente deve saber que a confiança depende da política da organização.

## Separação dos canais

```text
MSIX / Microsoft Store
  - canal público atual
  - fluxo já publicado
  - não modificar manifesto, identidade ou script Store

EXE/NSIS
  - canal local B2B futuro
  - certificado aprovado pelo cliente ou certificado público
  - distribuição controlada

GitHub privado / Blob privado
  - entrega futura de binários e modelo
  - nunca expor tokens no frontend
```

## Plano de implementação futura

### Fase 1: pacote local gratuito

- [ ] escolher NSIS como bootstrapper;
- [ ] manter `artifacts/msix/` e `artifacts/exe/` separados;
- [ ] criar tela de certificado;
- [ ] criar tela de validação do GGUF;
- [ ] assinar com certificado autoassinado apenas para clientes controlados;
- [ ] gerar `.cer`, hashes e manual de TI;
- [ ] testar em máquina sem ambiente de desenvolvimento.

### Fase 2: integração corporativa

- [ ] testar GPO;
- [ ] testar Intune;
- [ ] testar instalação silenciosa NSIS;
- [ ] testar rollback e desinstalação;
- [ ] registrar códigos de erro;
- [ ] validar logs sem dados sensíveis.

### Fase 3: assinatura pública tradicional

- [ ] adquirir certificado Authenticode OV/EV ou definir PKI interna para clientes controlados;
- [ ] integrar SignTool ou certificado no repositório seguro;
- [ ] assinar todos os executáveis;
- [ ] testar em VM Windows limpa;
- [ ] medir SmartScreen e reputação;
- [ ] publicar somente após aprovação.

### Fase 4: comercialização online

- [ ] repositório privado de releases;
- [ ] Blob privado para arquivo grande;
- [ ] checkout Mercado Pago;
- [ ] webhook server-to-server;
- [ ] links temporários após pagamento aprovado;
- [ ] termos, privacidade e reembolso;
- [ ] piloto com poucos clientes.

## Gates obrigatórios antes da ativação

- [ ] MSIX continua gerando e instalando como antes;
- [ ] EXE/NSIS instala em Windows limpo;
- [ ] bootstrapper exibe certificado correto;
- [ ] nenhuma importação ocorre sem consentimento;
- [ ] UAC é solicitado somente quando necessário;
- [ ] certificado `.pfx` não é distribuído;
- [ ] modelo GGUF é validado por hash;
- [ ] instalação silenciosa funciona para TI;
- [ ] desinstalação funciona;
- [ ] assinatura de todos os binários é `Valid`;
- [ ] documentos comerciais aprovados;
- [ ] canal de suporte definido.

## Decisão recomendada

Para o futuro canal local:

- **EXE/NSIS** como único instalador local, com interface, aprovação e modo silencioso;
- **MSIX** preservado para Microsoft Store;
- certificado autoassinado somente para ambientes controlados;
- Authenticode OV/EV quando houver distribuição aberta;
- se a solução gratuita for apenas PKI interna, limitar a distribuição a clientes corporativos controlados.
