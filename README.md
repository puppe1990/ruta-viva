# Ruta Viva

Espanhol regional por país (Argentina, México, Espanha, Colômbia, Chile, Peru, Cuba e Venezuela): exercícios diários, conversação com nativos, sugestões de flerte em português → espanhol local, tutor de IA e caderno de frases. React 19 + Vite 8 num servidor Express (`server.ts`) com API Gemini e SQLite multitenant.

## Prints

![Países e expressões](docs/screenshots/paises.png)

| Exercícios                                             | Conversação com nativos                                      |
| ------------------------------------------------------ | ------------------------------------------------------------ |
| ![Exercícios diários](docs/screenshots/exercicios.png) | ![Conversação com nativos](docs/screenshots/conversacao.png) |

| Flerte                                              | Tutor de IA                                |
| --------------------------------------------------- | ------------------------------------------ |
| ![Sugestões de flerte](docs/screenshots/flerte.png) | ![Tutor de IA](docs/screenshots/tutor.png) |

![Caderno de expressões](docs/screenshots/caderno.png)

## Comandos

- `npm run dev` — Express + Vite em `PORT` (padrão 3000)
- `npm run build` — gera `dist/` com o precache do service worker
- `npm start` — produção (`NODE_ENV=production node server.ts`)
- `npm run ci` — Prettier, ESLint, TypeScript e testes (um comando)
- `npm test` — testes unitários e de API (`tsx --test`)

## Rotas

Cada tela tem URL própria (History API, sem recarregar a página) em `src/utils/routes.ts`; `/` e `/index.html` redirecionam para `/paises` e endereços desconhecidos mostram a tela 404.

| Rota           | Tela                      |
| -------------- | ------------------------- |
| `/paises`      | Países e expressões       |
| `/exercicios`  | Exercícios diários e quiz |
| `/conversacao` | Conversação com nativo    |
| `/flerte`      | Sugestões de flerte       |
| `/tutor`       | Chat do tutor             |
| `/caderno`     | Caderno de frases         |

O servidor Express já devolve o `index.html` em qualquer rota não-API (fallback da SPA), então deep link e refresh funcionam em produção.

## SQLite multitenant

- Banco em `DATABASE_PATH` (padrão `$CLEAT_DATA_DIR/ruta-viva.db` ou `data/ruta-viva.db`), criado e migrado no boot (`server/db.ts`, `server/schema.ts`).
- Toda linha de dado do aluno carrega `tenant_id` e `user_id`; sessões são Bearer `rv_...` (hash SHA-256 no banco, validade de 30 dias) e resolvem tenant + usuário no servidor.
- Tabelas: `tenants`, `users`, `sessions`, `learner_profiles`, `daily_completions`, `saved_phrases`, `native_conversations`, `tutor_messages`, `ai_exercises`, `quiz_best_scores`.
- API: `POST /api/v1/auth/signup`, `POST /api/v1/auth/login`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`, `GET /api/v1/me/state`, `PUT /api/v1/me/state`.
- No app, o botão de conta (ícone de pessoa no topo; menu no celular) cria/entra em um espaço e sincroniza o estado; sem conta o app segue local. Sair apaga os dados locais para outra conta não herdar progresso.

## PWA e OG

- Ícones: `bash scripts/render-icons.sh` rasteriza `public/favicon.svg` para 192, 512 e apple-touch (180).
- Preview social 1200×630: `scripts/og.html` + `scripts/og-phone.png` → `public/og.jpg`.
- Manifest em `public/manifest.webmanifest`; service worker em `public/sw.js` com precache injetado no build (`pwa-precache-manifest` no `vite.config.ts`) e registro em `src/main.tsx` só em produção.

## Variáveis

- `NVIDIA_API_KEY` — provedor principal de IA via NVIDIA NIM (`https://integrate.api.nvidia.com/v1`, OpenAI-compatible): tutor, conversação, exercícios e sugestões de flerte (`POST /api/flirt/suggest`).
- `NVIDIA_NIM_MODEL` — opcional; modelo NIM usado (padrão `nvidia/nemotron-3-ultra-550b-a55b`, com `enable_thinking: false` para respostas rápidas e JSON válido).
- `GEMINI_API_KEY` — fallback quando o NIM falha ou não está configurado.
- `GEMINI_MODEL` — opcional; lista separada por vírgula de modelos Gemini em ordem de fallback (padrão `gemini-2.5-flash,gemini-3.1-flash-lite`). Evita o `gemini-helium`, que tem teto de 20 requisições/dia no Free Tier.
- `DATABASE_PATH` — arquivo SQLite do servidor.
- `PORT` — porta HTTP (padrão 3000).

## Deploy

Cleat: app `ruta-viva`, host `ruta-viva.apps.gestaobem.com`, runtime Node 22 (`.cleat_deploy/deploy.json`).
