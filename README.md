# LogWatch — Frontend

Dashboard React/Vite do Sistema Inteligente de Monitoramento de Logs.

## Stack
- React
- Vite
- Recharts
- Axios

## Rodar localmente

```bash
npm install
npm run dev
```

Crie `.env.local` a partir de `.env.example` e configure:

```env
VITE_API_URL=http://localhost:5000
```

## Deploy na Vercel

1. Suba este conteúdo em um repositório GitHub próprio, por exemplo `logwatch-frontend`.
2. Importe o repositório na Vercel.
3. Framework: Vite (normalmente detectado automaticamente).
4. Build command: `npm run build`.
5. Output directory: `dist`.
6. Em **Environment Variables**, crie `VITE_API_URL` com a URL pública do backend no Render, por exemplo:

```text
https://logwatch-api.onrender.com
```

7. Faça o deploy.

> Não coloque `.env.local` ou segredos no GitHub. O `VITE_API_URL` não é segredo; ele é uma variável de configuração pública do frontend.
