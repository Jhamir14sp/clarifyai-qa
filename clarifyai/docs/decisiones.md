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

## Nota del entorno de desarrollo

En la sesión de Claude Code usada para la Fase 0, el `PATH` no incluía `C:\Windows\System32`.
Por eso Playwright no encontraba `taskkill` y tardaba ~3 min en cerrar el servidor de pruebas. No
afecta a una terminal normal de Windows ni al CI (Linux).
