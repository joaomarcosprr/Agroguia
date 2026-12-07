# AgroGuia

App para cultivo orgânico de hortaliças: biblioteca de plantios cadastrada pelo administrador e fórum da comunidade.

```
agroguia/   app (Expo + React Native + Expo Router)
server/     API (Node + Express) e back-end (PostgreSQL)
```

## Arquitetura (tudo gratuito)

| Parte | Serviço | Observação |
|---|---|---|
| App | Expo / EAS Build | gera o APK para baixar |
| API | Render (plano Free) | dorme após 15 min sem uso; a 1ª chamada demora ~30 s |
| Banco de dados | Neon (Postgres Free) | online, compartilhado por todos os usuários |
| Imagens | Cloudinary (Free) | upload feito pela API |
| E-mail (recuperar senha) | Resend (Free) | opcional |

## 1. Banco de dados (Neon)

1. Crie uma conta em neon.tech e um projeto.
2. Copie a *connection string* (`postgresql://...?sslmode=require`). Essa é a `DATABASE_URL`.
3. Não precisa criar tabelas: a API cria tudo sozinha ao iniciar (`server/schema.sql`).

## 2. Imagens (Cloudinary)

Crie uma conta em cloudinary.com, abra o Dashboard e copie a **API Environment variable** (`cloudinary://KEY:SECRET@NOME`). Essa é a `CLOUDINARY_URL`.

## 3. API (Render)

1. Em render.com, crie um **Web Service** ligado a este repositório do GitHub.
2. Configure:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
3. Em *Environment*, adicione:
   - `DATABASE_URL`: do Neon
   - `JWT_SECRET`: uma frase longa e aleatória
   - `CLOUDINARY_URL`: do Cloudinary
   - `RESEND_API_KEY` e `MAIL_FROM`: opcionais (veja "Recuperar senha")
4. Depois do deploy, abra `https://SEU-APP.onrender.com/health`. Deve responder `{"ok":true}`.

## 4. Primeiro administrador

1. Crie uma conta normal pelo app.
2. No Neon, abra o **SQL Editor** e rode:

```sql
UPDATE users SET role = 'admin' WHERE email = 'seu@email.com';
```

3. Saia e entre de novo no app. A tela inicial passa a mostrar "Cadastrar informações".

## 5. Rodar o app no celular (desenvolvimento)

Na pasta `agroguia/`:

```bash
npx expo install expo-router expo-linear-gradient expo-image-picker expo-secure-store expo-font expo-constants expo-linking expo-splash-screen react-native-safe-area-context react-native-screens @expo-google-fonts/lexend
```

Crie o arquivo `agroguia/.env` (veja `.env.example`) com o endereço da API:

```
EXPO_PUBLIC_API_URL=https://SEU-APP.onrender.com
```

Depois:

```bash
npx expo start -c
```

Escaneie o QR code com o Expo Go (versão compatível com o SDK 58).

## 6. Gerar o APK para baixar

1. Edite `agroguia/eas.json` e troque `https://SEU-APP.onrender.com` pelo endereço real da API.
2. Na pasta `agroguia/`:

```bash
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build -p android --profile preview
```

3. Ao terminar, o EAS mostra um link e um QR code para baixar o `.apk`. Compartilhe o link para as pessoas instalarem. A conta gratuita tem um limite mensal de builds e a fila pode demorar.

## Recuperar senha

A API envia um código de 6 dígitos por e-mail via Resend. No plano gratuito sem domínio próprio verificado, o Resend só entrega para o e-mail dono da conta Resend. Para usuários reais, verifique um domínio no Resend e ajuste `MAIL_FROM`. Sem `RESEND_API_KEY`, o código aparece apenas nos logs do Render.

## Funcionalidades

- Login, cadastro e recuperação de senha por e-mail.
- Usuário: biblioteca de plantios (com variedades) e fórum (tópicos, comentários, curtidas, apagar os próprios).
- Administrador: cadastrar, editar e excluir plantios (imagem, nome, adubação, irrigação, forma e época de plantio, dias até a colheita, como cultivar, controle de pragas, variedades) e moderar o fórum.

## Ícones

Os ícones das telas estão como emojis. Para usar as ilustrações do protótipo, coloque os PNGs em `agroguia/assets/` e troque o emoji pelo `Image` em `src/components/ui.js` (componente `Pill`) e em `src/app/home.js`.
