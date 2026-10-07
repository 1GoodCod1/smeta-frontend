# Smeta Frontend

Public RU/RO estimate calculator. It uses no account, cookies, third-party analytics, or advertising scripts. The current draft is kept in the browser under `smeta-public-draft-v1`; estimate parameters are sent to the API only for calculation.

## Commands

```bash
npm install
npm run dev
npm run build
```

Open `http://localhost:5174`. Vite proxies `/api/v1` to `http://localhost:4200`.

For production, Nginx serves the static bundle, applies browser security headers, proxies `/api/` to the internal API service, and supports browser PDF export through the print stylesheet.

## Docker environments

Development and production are intentionally separate projects. They use different
Compose project names, container names, ports, and Docker networks.

Create the development network once and start Vite with hot reload:

```bash
docker network create smeta-dev-shared
npm run docker:dev:up
```

Development uses `smeta-frontend-dev-stack`, container `smeta-frontend-dev`, port
`5174`, and network `smeta-dev-shared`. The Vite proxy resolves the API by its Docker
DNS name at `http://api:4200`; its settings live in `.env.docker`.

Production is started separately after the production API is available:

```bash
docker network create smeta-prod-shared
npm run docker:prod:up
```

Production uses `smeta-frontend-prod-stack`, container `smeta-frontend-prod`, port
`8080`, and network `smeta-prod-shared`. Starting or stopping one environment does
not affect the other. Use `npm run docker:dev:down` or `npm run docker:prod:down`
explicitly.
