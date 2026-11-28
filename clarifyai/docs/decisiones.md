# Decisiones y supuestos – ClarifyAI

Registro de decisiones técnicas y `SUPUESTO`s tomados durante el desarrollo (regla 6 de
`prompt-desarrollo.md`). Cada supuesto debe confirmarse o corregirse con el responsable.

## Fase 0 (hito E2 · 04/12/2026)

| ID | Tipo | Decisión | Motivo | Estado |
|---|---|---|---|---|
| D-01 | Decisión | La app vive en la subcarpeta `clarifyai/` del repo `clarifyai-qa`. La carpeta vacía `ClarifyIA/` se renombró a `clarifyai/` | Coincide con el prompt y con el nombre del producto. Los documentos de gestión siguen en la raíz | Confirmado (28/11) |
| D-02 | Decisión | El workflow de CI está en `.github/workflows/ci.yml` (raíz del repo) con `working-directory: clarifyai` | GitHub Actions solo lee workflows desde la raíz | Confirmado (28/11) |
| D-03 | Decisión | Los datos sintéticos se crearán en la Fase 1 en `clarifyai/datos/hu-sinteticas.json` | `proyecto/datos/hu-sinteticas.json` (citado en `CLAUDE.md`) no existe | Confirmado (28/11) |
| S-01 | SUPUESTO | Versiones: Next.js 16.4.6, Zod 4.6.7, `@anthropic-ai/sdk` 1.14.0, `@playwright/test` 1.65.1, Node 22 en CI | Últimas estables al 28/11/2026 | Pendiente |
| S-02 | SUPUESTO | `LLM_PROVIDER` vale `mock` por defecto si no se define | Evita llamadas con costo por accidente (RP-10). Para usar Claude hay que pedirlo de forma explícita | Pendiente |
| S-03 | SUPUESTO | Se agrega la variable `LLM_MOCK_DIR` (por defecto `./mocks/llm`), que no está en la tabla del prompt | Regla "sin rutas fijas en el código"; las pruebas necesitan una ruta absoluta (ver D-05) | Pendiente |
| S-04 | SUPUESTO | `LlmProvider.generateStructured` recibe además `meta: { huId, agent }` | El `MockProvider` necesita saber qué archivo `<huId>.<agente>.json` devolver. Es un dato neutral respecto del proveedor; Claude lo ignora | Pendiente |
| S-05 | SUPUESTO | `LLM_EFFORT` se valida solo como texto no vacío en la Fase 0 | Los valores válidos se confirman contra la documentación del SDK al implementar `ClaudeProvider` (Fase 2) | Pendiente |
| D-04 | Decisión | La validación Zod con un reintento está en `src/llm/validate.ts` y la usan todos los proveedores | Regla "la validación la hace siempre nuestro código", sin duplicarla en cada proveedor | — |
| D-05 | Decisión | `npm start` ejecuta `node .next/standalone/server.js` (con `postbuild`, que copia `public/` y `.next/static/`) | Así se prueba en CI el mismo artefacto que se desplegará. **Ojo:** `server.js` cambia el directorio de trabajo a `.next/standalone/`, por eso en el servidor `DATA_DIR` debe ser una ruta absoluta | — |
| D-06 | Decisión | `/api/health` llama a `connection()` | Con Cache Components (activo por defecto en Next 16), un `GET` sin datos de request se prerenderiza en el build | — |
| D-07 | Decisión | Se quitó la fuente Geist (`next/font/google`) de la plantilla | Evita descargar fuentes de Google en cada build; se usan fuentes del sistema | — |

## Fase 1 (hito E3 · 18/12/2026)

| ID | Tipo | Decisión | Motivo | Estado |
|---|---|---|---|---|
| D-08 | Decisión | **El nombre del proyecto se enmascara al leer la HU** (mapper de ADO): título, descripción y criterios de HU y releases | Un solo punto de control protege la interfaz, `DATA_DIR`, los logs y el LLM (P1) | Confirmado (28/11) |
| S-06 | SUPUESTO | `maskProjectName(name, projectId)` recibe además el GUID | El formato "otro" necesita los 8 primeros caracteres del GUID; el prompt lo define con un solo parámetro | Pendiente |
| S-07 | SUPUESTO | `redactProjectName` reconoce el nombre completo y la parte descriptiva, con variantes sin guiones, con espacios y con guiones, sin distinguir mayúsculas. **No** reemplaza variantes de menos de 4 caracteres | Evita reemplazar palabras comunes (P2) | Confirmado (28/11) |
| D-09 | Decisión | El mock de ADO tiene `POST /__control/mode` (normal, 401, 403, 429-once, caido). Las pruebas que lo usan están en el proyecto `api-estados`, que corre al final y en serie | `page.route` no intercepta llamadas del servidor y la app usa un solo PAT (P3) | Confirmado (28/11) |
| D-10 | Decisión | HTML→texto propio (`src/domain/html-to-text.ts`), sin dependencias. `tsx` como devDependency para ejecutar el mock | P4 | Confirmado (28/11) |
| S-08 | SUPUESTO | Nueva variable `ADO_TIMEOUT_MS` (por defecto 10 000 ms) | El prompt pide timeouts sin definir el valor (P5) | Confirmado (28/11) |
| S-09 | SUPUESTO | `/api/health`: sin PAT u organización configurados → `token_invalido`; 5xx, timeout o red → `sin_conexion`. Siempre responde HTTP 200 con el estado en el cuerpo | P6. El 200 permite usarlo como verificación de arranque | Confirmado (28/11) |
| S-10 | SUPUESTO | Los días restantes del PAT se cuentan por fecha calendario local del servidor, sin horas. "Aviso" incluye el día límite (`días ≤ ADO_PAT_WARN_DAYS`) | P6 | Confirmado (28/11) |
| D-11 | Decisión | Proyecto o release inexistente, ID que no es GUID o número, work item que no es `Release` o release de otro proyecto → 404 | Evita enviar texto arbitrario a ADO y mostrar releases de otro proyecto | — |
| D-12 | Decisión | Errores de ADO en la API de ClarifyAI: 401/403 de ADO → 502; caída o 429 agotado → 503; no encontrado → 404. Cuerpo `{ error, mensaje }` con mensajes fijos en español, sin token, URL ni nombres | Distingue "falla nuestra" de "falla del servicio externo" | — |
| D-13 | Decisión | 429: hasta 3 reintentos; espera `Retry-After` o 500 ms × 2^intento, con tope de 5 s | Prompt: "reintenta con backoff" | — |
| D-14 | Decisión | El mock pagina los proyectos de 2 en 2 (token de continuación) | Obliga a probar la paginación del cliente | — |
| D-15 | Decisión | Las columnas "Claridad" y "Preguntas pendientes" muestran "Sin evaluar" / "—"; los botones "Evaluar" llegan en la Fase 2 | La evaluación es de la Fase 2 | — |
| D-16 | Decisión | `/` redirige a `/proyectos` con `redirects()` de `next.config`, no con `redirect()` en una página | `redirect()` en una página choca con la validación de Cache Components | — |
| D-17 | **Corrección de seguridad** | `resolveConfigPath` usa `/*turbopackIgnore: true*/` | Sin esa marca, el build standalone copiaba **todo el proyecto** (incluidos `datos/`, `tests/` y un posible `.env`) en `.next/standalone/`. Ocurría desde la Fase 0. Ahora solo contiene `server.js`, `node_modules`, `public`, `.next` y `package.json` | — |
| D-18 | Decisión | `turbopack.root` apunta a `clarifyai/` | Next detectaba un `package-lock.json` en la carpeta del usuario, fuera del repo | — |
| D-19 | Decisión | Actions de CI actualizadas a v7 (`checkout`, `setup-node`, `upload-artifact`), que usan Node 24 | Node 20 está obsoleto en los runners de GitHub | Confirmado (28/11) |
| D-20 | Decisión | Los datos sintéticos incluyen un proyecto de mantenimiento y uno de formato libre, **sin releases** | Prueban el enmascarado de los 3 formatos y el caso "proyecto sin releases" | — |

### Impacto pendiente fuera del código

- El nivel "release" amplía las tareas 2.1, 2.3, 3.1 y 3.2 de `wbs.md`. Hay que reestimarlas en
  `estimacion.csv` y recalcular la holgura (`wbs.md` §7).

## Nota del entorno de desarrollo

En la sesión de Claude Code usada para la Fase 0, el `PATH` no incluía `C:\Windows\System32`.
Por eso Playwright no encontraba `taskkill` y tardaba ~3 min en cerrar el servidor de pruebas. No
afecta a una terminal normal de Windows ni al CI (Linux).
