# ClarifyAI

Aplicación web que detecta historias de usuario (HU) ambiguas, incompletas o sin criterios de
aceptación **antes** de que su release pase a QA, y entrega al Product Owner preguntas accionables
y propuestas de criterios y casos de prueba.

- Fuente de datos: Azure DevOps (API REST de Work Items, **solo lectura**).
- Stack: Next.js (App Router) + TypeScript estricto, Zod, Playwright, GitHub Actions.
- Solo datos sintéticos (dominio ficticio "TiendaDemo").

> Estado: **Fase 0** (base del proyecto). Ver `docs/decisiones.md`.

## Requisitos

- Node.js 20.9 o superior (en CI se usa Node 22).
- npm.

## Levantar en local

```bash
cd clarifyai
npm install
cp .env.example .env     # completa los valores; .env está fuera de git
npm run dev              # http://localhost:3000
```

Con `LLM_PROVIDER=mock` (valor por defecto) no hace falta una API key.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción `standalone` (incluye la copia de estáticos) |
| `npm start` | Ejecuta el build: `node .next/standalone/server.js` |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificación de tipos |
| `npm test` | Todas las pruebas de Playwright (unit + API + E2E) con mocks |
| `npm run test:unit` / `test:api` / `test:e2e` | Un solo tipo de prueba |

Las pruebas levantan la aplicación automáticamente en el puerto `3100` (configurable con
`TEST_PORT`). En local usan `npm run dev`. Con `CI=1` usan el build standalone, así que antes hay que
ejecutar `npm run build`.

## Variables de entorno

Están documentadas en [`.env.example`](.env.example). Las secretas (`ADO_PAT`, `ANTHROPIC_API_KEY`)
**nunca** se escriben en el código ni en commits.

## Despliegue en un servidor Node.js

La aplicación no depende de ningún proveedor de hosting. El build `standalone` se copia a cualquier
servidor con Node.js.

1. En una máquina con el código: `npm ci && npm run build`.
2. Copia la carpeta `.next/standalone/` completa al servidor. Ya incluye `public/` y `.next/static/`.
3. Define las variables de entorno en el servidor (no en archivos versionados). Como mínimo:
   `ADO_ORG_URL`, `ADO_PAT`, `ADO_PAT_EXPIRES_ON`, `LLM_PROVIDER`, `LLM_MODEL`, `ANTHROPIC_API_KEY`
   (si el proveedor es `claude`), `DATA_DIR` y `PORT`.
   - **`DATA_DIR` debe ser una ruta absoluta** a un disco persistente (p. ej. `/var/lib/clarifyai`).
     `server.js` cambia el directorio de trabajo a su propia carpeta, así que una ruta relativa
     terminaría dentro del build y se perdería en el siguiente despliegue.
4. Ejecuta `PORT=3000 HOSTNAME=0.0.0.0 node server.js` dentro de la carpeta copiada.
5. Verifica con `GET /api/health`.

### Ejecutarla como servicio (systemd, ejemplo)

```ini
# /etc/systemd/system/clarifyai.service
[Unit]
Description=ClarifyAI
After=network.target

[Service]
WorkingDirectory=/opt/clarifyai
ExecStart=/usr/bin/node server.js
EnvironmentFile=/etc/clarifyai/clarifyai.env
Restart=on-failure
User=clarifyai

[Install]
WantedBy=multi-user.target
```

`/etc/clarifyai/clarifyai.env` contiene las variables (incluido el PAT) con permisos `600`.
Comandos: `sudo systemctl enable --now clarifyai`, `sudo systemctl restart clarifyai`.

## Renovación del PAT

_Se completa en la Fase 1, junto con el aviso de vencimiento y `/api/health`._
