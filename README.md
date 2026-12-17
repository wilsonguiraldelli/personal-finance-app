# personal-finance-app

App de finanças pessoais para iPhone (React Native + Expo). Mostra o saldo das contas e as faturas dos cartões
de vários bancos, sem digitar nada, usando o open finance da [Pluggy](https://pluggy.ai) por meio da
[personal-finance-api](https://github.com/wilsonguiraldelli/personal-finance-api).

Abas: **Resumo** (gastos do mês, saldo, cartões e compras recentes), **Cartões** (faturas por mês, categorias,
adicionais), **Contas** (saldos e extratos) e **Perfil** (bancos conectados, limite de gastos, tema, Face ID e a
conexão com a Pluggy).

Os dados vêm numa sincronização só (`GET /api/v1/sync`) e ficam no SQLite do celular. As credenciais da Pluggy
ficam no Keychain do iPhone (`expo-secure-store`).

## Sumário

1. [Antes de começar](#1-antes-de-começar)
2. [Instalar e configurar o .env](#2-instalar-e-configurar-o-env)
3. [Rodar no simulador](#3-rodar-no-simulador)
4. [Instalar no iPhone com Apple ID gratuito](#4-instalar-no-iphone-com-apple-id-gratuito)
5. [Configurar a Pluggy no app](#5-configurar-a-pluggy-no-app)
6. [Testes e qualidade](#6-testes-e-qualidade)
7. [Estrutura do código](#7-estrutura-do-código)

## 1. Antes de começar

- macOS com **Xcode** (e um simulador iOS instalado) e as Command Line Tools.
- **Node 22.18 ou mais novo** (os testes usam `node --test` direto em arquivos `.ts`).
- **pnpm** (`corepack enable` ou `npm i -g pnpm`).
- **CocoaPods**, para o build nativo do iOS.
- A API rodando, localmente ou no Render. Veja o README da
  [personal-finance-api](https://github.com/wilsonguiraldelli/personal-finance-api).
- Uma conta na Pluggy com os bancos conectados (passo a passo na [seção 5](#5-configurar-a-pluggy-no-app)).

O app usa módulos nativos (`expo-sqlite`, `expo-secure-store`, `expo-local-authentication`, Liquid Glass), por
isso o caminho recomendado é o build nativo (`expo run:ios`) em vez do Expo Go.

## 2. Instalar e configurar o .env

```bash
pnpm install
cp .env.example .env
```

Preencha o `.env`:

| Variável | O que colocar |
|---|---|
| `EXPO_PUBLIC_API_URL` | Endereço da API. Local: `http://<IP do Mac na rede>:8080` (no celular, `localhost` é o próprio celular). Render: `https://<seu-servico>.onrender.com` |
| `EXPO_PUBLIC_API_TOKEN` | O mesmo valor de `APP_API_TOKEN` configurado na API |
| `EXPO_PUBLIC_USER_NAME` | Opcional: seu nome na saudação do Resumo e no Perfil |

Cuidados:

- O `.env` está no `.gitignore`. Nunca faça commit dele, nem cole o token ou a URL em issues, prints ou chats.
- Variáveis `EXPO_PUBLIC_*` são embutidas no app na hora do build. Mudou o `.env`? Gere o app de novo
  (e, no Metro, use `pnpm start --clear`).
- Como o token fica dentro do app, este modelo serve para uso pessoal. Antes de distribuir para outras
  pessoas, troque por login de verdade.
- Use HTTPS fora da rede de casa: as credenciais da Pluggy viajam nos cabeçalhos.

## 3. Rodar no simulador

```bash
pnpm ios          # expo run:ios: gera a pasta ios/, instala os pods, compila e abre no simulador
```

Na primeira vez demora alguns minutos. Depois, com o app instalado no simulador, basta subir o Metro:

```bash
pnpm start        # ou pnpm start --clear depois de mudar o .env
```

A pasta `ios/` é gerada pelo Expo a partir do `app.json` e está no `.gitignore`. Não edite à mão o que pode ir
no `app.json`. Para gerar de novo do zero: `pnpm expo prebuild --clean -p ios`.

## 4. Instalar no iPhone com Apple ID gratuito

Dá para instalar no seu próprio iPhone sem pagar o Apple Developer Program. A instalação vale por **7 dias**;
depois disso o app para de abrir e é preciso instalar de novo pelo Xcode.

### 4.1 Preparar o iPhone

1. Conecte o iPhone no Mac por cabo e toque em **Confiar neste computador**.
2. No iPhone, ligue o **Modo de Desenvolvedor**: Ajustes > Privacidade e Segurança > Modo de Desenvolvedor.
   O iPhone reinicia e pede confirmação.

### 4.2 Configurar o projeto no Xcode

1. Gere a pasta `ios/` se ainda não existir: `pnpm ios` (ou `pnpm expo prebuild -p ios`).
2. Abra `ios/Financeiro.xcworkspace` no Xcode (o `.xcworkspace`, não o `.xcodeproj`).
3. Em Xcode > Settings > Accounts, adicione seu Apple ID.
4. Selecione o target **Financeiro** e ajuste:
   - **Signing & Capabilities**: marque *Automatically manage signing* e escolha o seu time
     (*Seu Nome (Personal Team)*). Se o Xcode reclamar do Bundle Identifier, troque
     `com.anonymous.app-financeiro` por um único seu, por exemplo `com.seunome.financeiro`
     (e use o mesmo em `ios.bundleIdentifier` no `app.json`, para não perder a troca no próximo prebuild).
   - **Build Settings**: procure **User Script Sandboxing** e deixe **No**. Com Yes, as fases de script do
     React Native e do CocoaPods falham no build.
5. Use o build **Release**, que leva o JavaScript dentro do app e funciona sem o Mac por perto:
   Product > Scheme > Edit Scheme > Run > **Build Configuration: Release**.
6. Escolha o seu iPhone como destino e clique em **Run** (⌘R).

Pelo terminal dá o mesmo resultado, depois de configurar a assinatura uma vez no Xcode:

```bash
pnpm expo run:ios --device --configuration Release
```

### 4.3 Confiar no desenvolvedor

Na primeira abertura o iPhone bloqueia o app. Vá em Ajustes > Geral > **VPN e Gerenciamento de Dispositivos**,
toque no seu Apple ID em *App de Desenvolvedor* e em **Confiar**. Depois abra o app normalmente.

### 4.4 A cada 7 dias

Quando o app parar de abrir, conecte o iPhone e rode de novo pelo Xcode (Run) ou pelo comando acima. Os dados
e as credenciais salvos no celular continuam lá. Com Apple ID gratuito há limite de poucos apps instalados assim
ao mesmo tempo.

## 5. Configurar a Pluggy no app

As credenciais da Pluggy são de cada pessoa e ficam só no celular. A API não guarda nada.

### 5.1 Conectar os bancos no Meu Pluggy

1. Crie uma conta em [meu.pluggy.ai](https://meu.pluggy.ai).
2. Conecte cada banco pelo open finance (o app do banco abre e você autoriza o compartilhamento).

### 5.2 Criar a aplicação no dashboard da Pluggy

1. Crie uma conta de desenvolvedor em [dashboard.pluggy.ai](https://dashboard.pluggy.ai).
2. Em **Applications**, crie uma aplicação.
3. Copie o **Client ID** e o **Client Secret** da aplicação.

### 5.3 Copiar os Item IDs

1. Na aplicação, clique em **Ir para Demo**.
2. Conecte o conector **MeuPluggy** com a sua conta do Meu Pluggy e autorize. Cada banco aparece como uma
   conexão.
3. Em cada conexão, abra o menu **⋮** e use **Copiar Item ID**.

### 5.4 Informar no app

Abra **Perfil > Conexão com a Pluggy**. No primeiro acesso essa tela abre sozinha.

| Campo | O que colocar |
|---|---|
| Client ID | O Client ID da aplicação |
| Client Secret | O Client Secret da aplicação |
| Item IDs | Um por linha (ou separados por vírgula) |
| Finais dos seus cartões (opcional) | Os 4 últimos dígitos dos **seus** cartões, por exemplo `1234, 5678` |

Toque em **Testar e salvar**. O app busca os dados dos últimos 6 meses com essas credenciais e só salva se a
Pluggy aceitar. Se a API estiver no plano gratuito do Render e dormindo, a primeira vez leva até 1 minuto.

Os finais dos cartões são para quem divide a fatura com cartões adicionais (de outra pessoa). Num cartão em que
alguma compra traz um desses finais, **Meus gastos** conta só as compras desses finais; o resto aparece como
adicional. Compras sem final (anuidade, IOF) contam como suas. Cartões sem nenhum desses finais contam tudo.
Os finais estão na fatura ou no app do banco.

Para conectar outro banco depois: conecte no Meu Pluggy, copie o novo Item ID na Demo e acrescente na mesma
tela. **Remover credenciais deste celular** apaga as credenciais e os dados salvos no app.

### Atualização dos dados

- O app sincroniza ao abrir, ao voltar para ele depois de mais de 5 minutos, ao puxar a tela para baixo e no botão
  **Atualizar agora** do Resumo.
- O Meu Pluggy atualiza os bancos uma vez por dia. Uma compra de hoje pode só aparecer amanhã.

## 6. Testes e qualidade

```bash
pnpm test         # node --test nos arquivos *.test.ts (funções puras e SQLite com node:sqlite)
pnpm typecheck    # tsc --noEmit
pnpm lint         # ESLint
pnpm format       # Prettier
```

## 7. Estrutura do código

```
src/
  app/          rotas do Expo Router (só reexportam as telas)
  modules/
    home/       Resumo
    accounts/   Contas, extrato, operação e gastos das contas
    cards/      Cartões, detalhe da fatura, compra e adicionais
    settings/   Perfil, limite de gastos, aparência e Conexão com a Pluggy
  common/
    api/        cliente HTTP e configuração (.env)
    db/         SQLite: uma tabela por arquivo, mappers e migrações
    sync/       sincronização com a API e gravação no SQLite
    security/   credenciais no Keychain e bloqueio com Face ID
    theme/      cores, tipografia, tema claro/escuro e estilo dos bancos
    components/ helpers/ utils/ types/ splash/
```

## Licença

MIT. Veja [LICENSE](LICENSE).
