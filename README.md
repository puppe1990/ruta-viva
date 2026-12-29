# Ruta Viva

Espanhol regional por país (Argentina, México, Espanha, Colômbia, Chile e Peru): exercícios diários, conversação com nativos, tutor de IA e caderno de frases. React 19 + Vite 8 num servidor Express (`server.ts`) com API Gemini.

## Comandos

- `npm run dev` — Express + Vite em `PORT` (padrão 3000)
- `npm run build` — gera `dist/` com o precache do service worker
- `npm start` — produção (`NODE_ENV=production node server.ts`)
- `npm run ci` — Prettier, ESLint, TypeScript e testes (um comando)
- `npm test` — testes unitários (`tsx --test`)

## PWA e OG

- Ícones: `bash scripts/render-icons.sh` rasteriza `public/favicon.svg` para 192, 512 e apple-touch (180).
- Preview social 1200×630: `scripts/og.html` + `scripts/og-phone.png` → `public/og.jpg`.
- Manifest em `public/manifest.webmanifest`; service worker em `public/sw.js` com precache injetado no build (`pwa-precache-manifest` no `vite.config.ts`) e registro em `src/main.tsx` só em produção.

## Variáveis

- `GEMINI_API_KEY` — tutor, conversação e exercícios com IA.
- `PORT` — porta HTTP (padrão 3000).

## Deploy

Cleat: app `ruta-viva`, host `ruta-viva.apps.gestaobem.com`, runtime Node 22 (`.cleat_deploy/deploy.json`).
