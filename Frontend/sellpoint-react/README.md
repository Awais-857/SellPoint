# SellPoint React frontend

## Development

This frontend uses Vite.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Environment variables

Vite exposes client-side environment variables prefixed with `VITE_`. Do not put secrets in these values.

Create a local `.env.local` file in this directory:

### Demo Mode

```env
VITE_DATA_MODE=demo
```

### API Mode

```env
VITE_DATA_MODE=api
VITE_API_URL=https://your-api-host/api
VITE_ENABLE_PASSWORD_RESET=true
```

Set `VITE_API_URL` to the API base URL for your environment, including the API path prefix used by the backend (for example, `/api` when the backend routes use that prefix). The frontend appends its endpoint paths, such as `/auth/login`, to this base URL. Do not include a guessed URL. API Mode remains the default; when no mode is supplied, configure `VITE_API_URL`.

Set `VITE_ENABLE_PASSWORD_RESET=true` to show the Forgot Password link on the login page. If omitted or set to any other value, the link stays hidden.

## Tests and production build

```bash
npm test
npm run build
npm run preview
```

The production build is written to `dist/`.
