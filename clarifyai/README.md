# ClarifyAI

Aplicación web que detecta historias de usuario (HU) ambiguas, incompletas o sin criterios de
aceptación **antes** de que su release pase a QA, y entrega al Product Owner preguntas accionables
y propuestas de criterios y casos de prueba.

- Fuente de datos: Azure DevOps (API REST de Work Items, **solo lectura**).
- Stack: Next.js (App Router) + TypeScript estricto, Zod, Playwright, GitHub Actions.
- Solo datos sintéticos (dominio ficticio "TiendaDemo").

> Estado: **Fase 1** (conexión con Azure DevOps y pantallas Proyectos → Releases → HU).
> Ver `docs/decisiones.md`.

## Cómo se navega

    Proyectos  →  Releases del proyecto  →  HU vinculadas al release

- De cada proyecto se muestra **solo su código** (`2026-T3-P12`, `2026-SSI-048` o
  `SIN-CODIGO-xxxxxxxx`). El nombre completo nunca se muestra, guarda, registra ni envía al LLM.
- Se listan **todos** los releases (work items `Release`), en cualquier estado.
- Una HU pertenece a un release solo si es un `User Story` vinculado como **hijo**
  (`System.LinkTypes.Hierarchy-Forward`). Los demás tipos y vínculos se ignoran.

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

### Desarrollo con el mock de Azure DevOps (sin organización real)

```bash
npm run mock:ado         # terminal 1: mock en http://localhost:4010 con datos/hu-sinteticas.json
npm run dev              # terminal 2
```

En `.env`: `ADO_ORG_URL=http://localhost:4010` y `ADO_PAT=pat-sintetico-de-prueba`.
Los datos son sintéticos: 3 proyectos (uno por formato de nombre) y los releases REL-1, REL-2 y
REL-3 con las 5 HU del oráculo.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build de producción `standalone` (incluye la copia de estáticos) |
| `npm start` | Ejecuta el build: `node .next/standalone/server.js` |
| `npm run lint` | ESLint |
| `npm run typecheck` | Verificación de tipos |
| `npm run mock:ado` | Mock de Azure DevOps en el puerto 4010 |
| `npm test` | Todas las pruebas de Playwright (unit + API + E2E) con mocks |
| `npm run test:unit` / `test:api` / `test:e2e` | Un solo tipo de prueba |
| `npm run test:api-estados` | Errores de ADO (401, 403, 429, caído). Corre después de los demás, en serie |

Las pruebas levantan automáticamente el mock de Azure DevOps (puerto `4010`, `TEST_ADO_PORT`) y la
aplicación (puerto `3100`, `TEST_PORT`). En local usan `npm run dev`. Con `CI=1` usan el build
standalone, así que antes hay que ejecutar `npm run build`.

El mock tiene un endpoint de control **solo para pruebas** (`POST /__control/mode`) que simula
token vencido, falta de permisos, límite de solicitudes y caída del servicio.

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

El PAT (Personal Access Token) de Azure DevOps es **de solo lectura** y **vence cada 3 meses**.
Pertenece a una **cuenta de servicio genérica del departamento**, no a una persona.

| Rol | Responsabilidad |
|---|---|
| **Jefe del departamento** | Genera el nuevo PAT con la cuenta de servicio y lo entrega por un canal seguro |
| **Responsable técnico de ClarifyAI en el departamento** | Reemplaza el PAT en la aplicación y verifica que funciona |

### Cómo sabe la aplicación que hay que renovarlo

- Con `ADO_PAT_EXPIRES_ON` definido, cuando faltan `ADO_PAT_WARN_DAYS` días o menos (15 por
  defecto), **todas las pantallas** muestran: _"El token de Azure DevOps vence el <fecha>.
  Renuévalo antes de esa fecha. Solicita un nuevo token al jefe del departamento."_
- Si ya venció, Azure DevOps responde 401 y la aplicación muestra: _"El token de Azure DevOps
  venció o no es válido. Hay que renovarlo (ver README → Renovación del PAT)."_
- Si `ADO_PAT_EXPIRES_ON` no está definido, se muestra un aviso discreto de "fecha de vencimiento
  del token no configurada".

### Procedimiento

1. **El jefe del departamento** genera el nuevo PAT con la cuenta de servicio en Azure DevOps
   (_User settings → Personal access tokens → New token_) con los **permisos mínimos**:
   - **Work Items: Read**
   - **Project and Team: Read**
   - Organización: solo la de los proyectos a revisar. Vigencia: 90 días.
2. **El responsable técnico** reemplaza el valor:
   - en local: `ADO_PAT` en `clarifyai/.env`;
   - en el servidor: la variable de entorno `ADO_PAT` (p. ej. en `/etc/clarifyai/clarifyai.env`).
3. Actualiza también **`ADO_PAT_EXPIRES_ON`** con la nueva fecha de vencimiento (`AAAA-MM-DD`).
4. Reinicia la aplicación (en el servidor: `sudo systemctl restart clarifyai`).
5. Verifica con `GET /api/health`. Debe responder `"ado": "ok"` y los días restantes correctos:

   ```json
   { "ado": "ok", "patExpiresOn": "2027-05-27", "diasRestantes": 90 }
   ```

   | `ado` | Significado |
   |---|---|
   | `ok` | Conexión correcta |
   | `token_invalido` | PAT vencido, mal copiado o no configurado |
   | `sin_permisos` | Al PAT le faltan permisos de lectura |
   | `sin_conexion` | Azure DevOps no responde (red, URL o caída del servicio) |

6. Revoca el PAT anterior en Azure DevOps.

> En CI **no** se usa el PAT real: Azure DevOps está simulado. Por eso el PAT no se guarda como
> GitHub Secret ni hay que renovarlo ahí.
