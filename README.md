# IMOB Manager — Frontend

SPA React + TypeScript (Vite) do IMOB Manager — CRM imobiliário com kanban
de leads, vendas, comissões e dashboards.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

A API fica em `https://localhost:7121` (ver backend). Build de produção:
`npm run build` (`tsc -b` + `vite build`).

## Environment configuration

O frontend fala com o backend via `VITE_API_URL` (`import.meta.env.VITE_API_URL`).

1. Copie o exemplo e ajuste para o seu backend local:

   ```bash
   cp .env.example .env.local
   # VITE_API_URL=https://localhost:7121/api
   ```

2. Em deploy, defina `VITE_API_URL=https://imob-manager.onrender.com/api`
   (ou a URL pública do ambiente). O Vite embute o valor no build.

Se `VITE_API_URL` estiver ausente, os services usam
`https://localhost:7121/api` — útil em dev, inadequado para produção.

## Documentação

- **Handover do sistema** (arquitetura, deploy, banco, permissões, runbook):
  [`imob-manager/docs/handover/`](https://github.com/ArthurViegas/imob-manager/tree/develop/docs/handover)
  no repo do backend.
- **`AGENTS.md`** — convenções do repo: commits agrupados, e leitura
  **obrigatória** de `skills/frontend-ui-patterns.md` antes de qualquer
  mudança de UI.
- **`MAIN_SPEC.md`** (workspace, `D:\projects\`) — especificação viva do
  produto. Consultar antes de qualquer feature.

## Stack

React · TypeScript · Vite · Ant Design 5 · @phosphor-icons/react ·
@dnd-kit (kanban) · @tanstack/react-virtual (colunas longas) · axios

## Branches e deploy

| Branch | Ambiente | Host |
|---|---|---|
| `develop` | NonProd | Vercel (auto no push) |
| `main` | Produção | Vercel (auto no merge) |

- Produção entra apenas via PR `develop` → `main`, com a versão bumpada em
  `package.json` + `package-lock.json` (alinhada com o `.csproj` do backend).
