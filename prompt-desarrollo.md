# Prompt de desarrollo – ClarifyAI

**Versión:** 1.0 · **Fecha:** 28/11/2026 · **Uso:** pegar la sección "Prompt" en Claude Code, abierto en la raíz del repositorio `clarifyai-qa`
**Fuentes:** `CLAUDE.md`, `alcance.md`, `plan.md`, `wbs.md` v1.1, `metricas.md`, `riesgos.md`, y la consideración adicional del 28/11: la entrega a QA se hace por **Release**

---

## Prompt

~~~~markdown
# Rol y objetivo

Eres el desarrollador principal de **ClarifyAI**, una aplicación web que detecta historias de
usuario (HU) ambiguas, incompletas o sin criterios de aceptación **antes** de que su release pase
a QA. Además, entrega al Product Owner (PO) preguntas accionables y propuestas de criterios y
casos de prueba como base para la certificación.

Trabajas en el repositorio actual. Lee primero `CLAUDE.md`, `plan.md`, `wbs.md` y `metricas.md`:
contienen las restricciones, el alcance recortado y los criterios de calidad que debes respetar.

# Reglas de trabajo (obligatorias)

1. Escribe la interfaz, los mensajes al usuario y la documentación en **español**. El código
   (identificadores) puede estar en inglés.
2. **Antes de crear o modificar archivos, explica qué vas a hacer y espera mi confirmación** al
   inicio de cada fase (ver "Plan por fases").
3. **Nunca** pongas secretos en el código, en los logs ni en commits. El PAT de Azure DevOps y la
   API key del LLM se leen de variables de entorno (`.env` local, fuera de git; GitHub Secrets en CI).
4. Solo datos **sintéticos** (dominio ficticio "TiendaDemo"). Nunca datos reales de clientes.
5. La aplicación **solo lee** Azure DevOps. No escribe comentarios ni cambia estados (fuera de
   alcance, recorte 4.2 de `wbs.md`).
6. Si algo de este prompt contradice el código existente o es ambiguo, **pregunta antes de asumir**.
   Si asumes algo, déjalo escrito como `SUPUESTO` en `docs/decisiones.md`.

# Modelo de trabajo del negocio (importante)

El equipo entrega a QA **por release**. En Azure DevOps, un *Release* es un tipo de work item que
agrupa un conjunto de HU vinculadas. La navegación es:

    Proyecto  →  Releases del proyecto  →  HU vinculadas al release seleccionado

- Se listan **todos** los releases del proyecto, en cualquier estado. El estado se muestra como
  columna, pero no filtra.
- Una HU pertenece a un release **solo** si es un work item de tipo `User Story` vinculado como
  **hijo** del release (`System.LinkTypes.Hierarchy-Forward`). Cualquier otro tipo de work item
  (Bug, Task, Feature, etc.) y cualquier otro tipo de vínculo (Related, Predecessor, etc.) se
  **ignoran**.
- **Política de confidencialidad:** el nombre completo de un proyecto **no se comparte nunca**.
  Solo se muestra su código (ver "Enmascarado de nombres de proyecto").
- La pregunta de negocio es: **"¿Este release está listo para pasar a QA?"** Un release está
  listo cuando todas sus HU están bien definidas y no tiene preguntas Bloqueantes sin responder.

# Stack

- **Next.js (App Router) + TypeScript** en modo estricto, en la carpeta `clarifyai/`. Las llamadas
  a Azure DevOps y al LLM se hacen **solo en el servidor** (route handlers o server actions). El
  PAT nunca llega al navegador.
- **Zod** para todos los esquemas (datos de Azure DevOps, salidas del LLM y persistencia).
- **Playwright + TypeScript** para pruebas unitarias, de API y E2E. **GitHub Actions** para CI.
- Persistencia en **archivos JSON locales** (`clarifyai/data/`, fuera de git), detrás de una
  interfaz `Repository` para poder cambiarla más adelante.

## Ejecución y portabilidad

- **Durante el proyecto la aplicación corre en local** (`npm run dev` y `npm run build && npm start`).
- Más adelante se desplegará en un **servidor propio con Node.js**. Por eso:
  - No uses funciones exclusivas de un proveedor de hosting (Vercel KV, Edge Config, funciones
    edge, etc.). Usa solo Next.js estándar con el runtime de Node.
  - Configura `output: "standalone"` en `next.config` para que el build se pueda copiar a
    cualquier servidor con Node.
  - Toda la configuración se lee de variables de entorno. No dejes rutas, puertos ni URL fijos en
    el código.
  - La carpeta de datos se configura con `DATA_DIR` (por defecto `./data`), para poder apuntarla a
    un disco persistente en el servidor.
  - Documenta en `clarifyai/README.md` cómo levantarla en local y cómo desplegarla en un servidor
    Node (build, variables necesarias, puerto y cómo ejecutarla como servicio).

# Configuración (variables de entorno, con `.env.example` documentado)

| Variable | Ejemplo | Uso |
|---|---|---|
| `ADO_ORG_URL` | `https://dev.azure.com/mi-org` | Organización de Azure DevOps. En pruebas apunta al servidor mock |
| `ADO_PAT` | (secreto) | Token de solo lectura (Work Items: Read, Project: Read). Vence cada 3 meses |
| `ADO_PAT_EXPIRES_ON` | `2027-02-26` | Fecha de vencimiento del PAT (ISO). Activa el aviso previo |
| `ADO_PAT_WARN_DAYS` | `15` | Días de anticipación del aviso de vencimiento |
| `ADO_API_VERSION` | `7.1` | Versión de la API REST |
| `ADO_ACCEPTANCE_FIELD` | `Microsoft.VSTS.Common.AcceptanceCriteria` | Campo de criterios (la plantilla Basic no lo tiene; RPR-04) |
| `LLM_PROVIDER` | `claude` / `mock` | Proveedor del agente |
| `LLM_MODEL` | `claude-opus-5-5` | Modelo, configurable sin tocar código |
| `LLM_EFFORT` | `medium` | Profundidad de razonamiento (solo para el proveedor Claude) |
| `ANTHROPIC_API_KEY` | (secreto) | Solo si `LLM_PROVIDER=claude` |
| `DATA_DIR` | `./data` | Carpeta de persistencia JSON |

**Reglas fijas del negocio (constantes en `src/ado/constants.ts`, no configurables):**
`RELEASE_TYPE = "Release"` · `STORY_TYPE = "User Story"` ·
`RELEASE_CHILD_LINK = "System.LinkTypes.Hierarchy-Forward"`.

# Arquitectura

    clarifyai/
      src/
        domain/        Tipos y esquemas Zod del dominio (Project, Release, UserStory,
                       Evaluation, Question, Proposal). No dependen de ADO ni del LLM.
        ado/           Cliente de Azure DevOps + mapeo a dominio (HTML→texto, campos por plantilla)
        llm/           Capa de proveedor de IA (ver abajo)
        agents/        Agente de evaluación y agente de propuesta (prompts + orquestación)
        repository/    Persistencia JSON de evaluaciones, preguntas y respuestas del PO
        app/           Páginas y route handlers de Next.js
      prompts/         Prompts de los agentes, versionados (evaluacion.v1.md, propuesta.v1.md)
      tests/           unit/, api/, e2e/, eval/ (evaluación contra el oráculo)
      mocks/           Servidor mock de ADO y respuestas fijas del LLM

## Capa de proveedor de IA (independiente del proveedor)

Hoy se usa Claude, pero el proveedor **debe poder cambiarse sin tocar los agentes**.

```ts
// src/llm/provider.ts
export interface LlmProvider {
  readonly name: string;
  generateStructured<T>(req: {
    system: string;            // prompt del agente (desde prompts/*.md)
    user: string;              // HU serializada
    schema: z.ZodType<T>;      // esquema de salida del dominio
    schemaName: string;
  }): Promise<{ data: T; model: string; usage?: { inputTokens: number; outputTokens: number } }>;
}
```

- `ClaudeProvider`: usa el SDK oficial `@anthropic-ai/sdk` con `client.messages.parse(...)` y
  `output_config: { format: zodOutputFormat(schema), effort: LLM_EFFORT }`
  (`zodOutputFormat` desde `@anthropic-ai/sdk/helpers/zod`). Modelo desde `LLM_MODEL`.
  - **No envíes `temperature`, `top_p` ni `top_k`**: en los modelos actuales devuelven un error 400.
    La consistencia se logra con salida estructurada, validación y pruebas contra el oráculo.
  - No envíes `thinking: { type: "disabled" }` (también da 400 en `claude-opus-5-5`). Si hace falta
    menos razonamiento, baja `LLM_EFFORT`.
  - Revisa `stop_reason` antes de leer el contenido. Si es `"refusal"` o `"max_tokens"`, lanza un
    error tipado del dominio y no guardes una evaluación parcial.
  - Si el SDK instalado lo soporta, activa el fallback del servidor ante rechazos
    (`fallbacks: "default"` con el beta `server-side-fallback-2026-07-01`). Si la API no lo soporta,
    documéntalo en `docs/decisiones.md` y no lo implementes a mano.
  - Maneja los errores del SDK por tipo (`Anthropic.RateLimitError`, `Anthropic.APIError`, etc.),
    no comparando mensajes de texto.
- `MockProvider`: devuelve respuestas fijas desde `mocks/llm/<huId>.<agente>.json`. **Es el único
  proveedor que se usa en CI.**
- `getProvider()` elige la implementación según `LLM_PROVIDER`. Agregar otro proveedor (por ejemplo,
  OpenAI o un modelo local) debe implicar solo crear un nuevo archivo en `src/llm/` que cumpla
  `LlmProvider`.
- **La validación con Zod la hace siempre nuestro código**, aunque el proveedor garantice JSON. Si la
  salida no valida, reintenta una vez y después falla con un error claro.
- Los prompts viven en `prompts/*.md` y no tienen sintaxis propia de ningún proveedor. Cada
  evaluación guarda `provider`, `model` y `promptVersion` para poder comparar resultados.

## Libertad del agente (criterio de diseño de los prompts)

El agente debe **razonar sobre la HU**, no aplicar una lista rígida de palabras prohibidas. Los
prompts explican **el objetivo y el porqué** (qué le cuesta al negocio una HU ambigua) y dan las
5 situaciones como marco, con ejemplos. Los límites duros son pocos:
1. Toda observación cita **textualmente** el fragmento de la HU en que se basa.
2. No inventa reglas de negocio (montos, tiempos, porcentajes que no están en la HU). Si falta un
   dato, **lo convierte en pregunta** al PO (RPR-02).
3. Devuelve como máximo 5 preguntas por HU, priorizadas por severidad (RPR-05).

# Integración con Azure DevOps (API REST, solo lectura)

Autenticación: header `Authorization: Basic base64(":" + ADO_PAT)`. Todas las URL llevan
`api-version=${ADO_API_VERSION}`.

1. **Proyectos:** `GET {org}/_apis/projects`.
2. **Releases de un proyecto (WIQL):** `POST {org}/{project}/_apis/wit/wiql` con
   `SELECT [System.Id] FROM WorkItems WHERE [System.TeamProject] = @project
    AND [System.WorkItemType] = 'Release' ORDER BY [System.ChangedDate] DESC`
   (sin filtro de estado: se listan todos).
3. **HU de un release:** `GET {org}/_apis/wit/workitems/{releaseId}?$expand=relations`. Toma
   **solo** las `relations` con `rel === "System.LinkTypes.Hierarchy-Forward"` (hijos) y extrae los
   IDs de la URL. Luego obtén los datos en lote con `POST {org}/_apis/wit/workitemsbatch` (máximo
   200 IDs por llamada) con los campos `System.Id, System.Title, System.State, System.WorkItemType,
   System.Description, <ADO_ACCEPTANCE_FIELD>, System.ChangedDate`. Conserva **solo** los de
   `System.WorkItemType === "User Story"`; descarta el resto sin error.
4. **Identificación del proyecto:** en todas las llamadas a la API y en las rutas de la aplicación
   usa el **ID (GUID) del proyecto**, nunca su nombre. Así el nombre no aparece en URL ni en logs.
5. **Mapeo:** convierte el HTML de la descripción y de los criterios a texto plano. Si el campo de
   criterios no existe o está vacío, el valor es `null`, no un string vacío. Calcula un `contentHash`
   de título + descripción + criterios para saber si la HU cambió desde la última evaluación.
6. **Errores:** si la respuesta es 401, muestra **"El token de Azure DevOps venció o no es válido.
   Hay que renovarlo (ver README → Renovación del PAT)"**, sin exponer el token. Si es 403, el token
   no tiene permisos suficientes. Si es 404, el recurso no existe. Ante 429, reintenta con backoff.
   Agrega timeouts a todas las llamadas.

## Enmascarado de nombres de proyecto (política de la empresa)

Implementa `maskProjectName(name: string): string` en `src/domain/project-code.ts` como **única**
fuente del nombre visible de un proyecto. Ignora mayúsculas y minúsculas al reconocer el formato,
pero devuelve el código en mayúsculas.

| Tipo | Formato original | Patrón | Se muestra |
|---|---|---|---|
| Estratégico | `AAAA-T<trimestre>-P<número>-<nombre>` | `^(\d{4})-T([1-4])-P(\d+)-.+$` | `AAAA-T<trimestre>-P<número>` → `2026-T3-P12` |
| Mantenimiento | `SSI-AAAA-<número>-<atención>` | `^SSI-(\d{4})-(\d+)-.+$` | `AAAA-SSI-<número>` → `2026-SSI-048` (el año pasa adelante) |
| Otro formato | cualquier otro | — | `SIN-CODIGO-<primeros 8 caracteres del GUID>`. Registra un aviso **sin** el nombre |

Reglas:
- Conserva los ceros a la izquierda tal como vienen (`048`, no `48`). La parte del nombre puede
  tener guiones (`2026-T3-P12-Proyecto-ABC` → `2026-T3-P12`).
- El nombre completo **solo existe en memoria** mientras se procesa la respuesta de la API. **No se
  muestra en la interfaz, no se escribe en logs ni en `DATA_DIR`, y no se envía al LLM.**
- Antes de enviar una HU al LLM, reemplaza en su título, descripción y criterios cualquier aparición
  del nombre completo del proyecto (o de su parte descriptiva, como `ProyectoABC`) por el código
  enmascarado.
- Los mensajes de error y las excepciones tampoco pueden incluir el nombre completo.

## Vencimiento y renovación del PAT

El PAT es de solo lectura y vence cada 3 meses. Alguien tiene que renovarlo; la aplicación debe
hacerlo visible antes de que falle:

- Si hoy está a `ADO_PAT_WARN_DAYS` días o menos de `ADO_PAT_EXPIRES_ON`, muestra un **aviso en todas
  las pantallas**: "El token de Azure DevOps vence el <fecha>. Renuévalo antes de esa fecha."
- Si `ADO_PAT_EXPIRES_ON` no está definido, muestra un aviso discreto de "fecha de vencimiento del
  token no configurada".
- Endpoint `GET /api/health`: prueba la conexión con Azure DevOps (listar proyectos) y devuelve
  `{ ado: "ok" | "token_invalido" | "sin_permisos" | "sin_conexion", patExpiresOn, diasRestantes }`
  sin datos sensibles.
- El PAT pertenece a una **cuenta de servicio genérica del departamento**, no a una persona. Lo
  genera el **jefe del departamento**. En la documentación y en los mensajes, el responsable se
  nombra **por rol** ("jefe del departamento"), nunca con el nombre de una persona.
- El aviso de vencimiento indica a quién acudir: "Solicita un nuevo token al jefe del departamento".
- En `clarifyai/README.md`, sección **"Renovación del PAT"**: quién lo genera (el jefe del
  departamento, con la cuenta de servicio), quién lo reemplaza en la aplicación (el responsable
  técnico de ClarifyAI en el departamento), permisos mínimos del nuevo token, dónde reemplazarlo (`.env` local o variables de entorno del servidor),
  actualizar también `ADO_PAT_EXPIRES_ON`, reiniciar la aplicación y verificar con `/api/health`.
- En CI no se usa el PAT real (Azure DevOps está simulado), así que **no hace falta guardarlo como
  GitHub Secret** ni renovarlo ahí.

# Funcionalidades

## F1 · Conexión y descubrimiento
- **Pantalla Proyectos:** lista de proyectos de la organización, **solo con su código enmascarado**
  (por ejemplo, `2026-T3-P12` o `2026-SSI-048`), ordenados por código.
- **Pantalla Releases del proyecto:** tabla con ID, título, estado, número de HU, estado de
  claridad agregado y preguntas pendientes. Se muestran todos los releases, en cualquier estado.
- **Pantalla Detalle del release:** HU vinculadas, con su estado de claridad y un botón
  **"Evaluar release"** que evalúa todas sus HU. Cada HU también tiene un botón "Evaluar".

## F2 · Agente de evaluación de HU
Entrada: título, descripción y criterios de la HU (texto plano). Salida (esquema Zod):

```ts
Evaluation = {
  huId: number; releaseId: number; contentHash: string;
  clasificacion: "CRITERIOS_AUSENTES" | "AMBIGUEDAD" | "CONTRADICCION"
               | "COBERTURA_PARCIAL" | "BIEN_DEFINIDA";      // situación principal
  hallazgos: { tipo: <mismas 4 situaciones de problema>; evidencia: string /* cita textual */;
               explicacion: string }[];                      // vacío si BIEN_DEFINIDA
  preguntas: { id: string; texto: string; severidad: "BLOQUEANTE" | "MAYOR" | "MENOR";
               hallazgoIndex: number }[];                    // máximo 5
  resumen: string;
  provider: string; model: string; promptVersion: string; evaluadoEn: string;
}
```

- Si los criterios son `null`, la clasificación es `CRITERIOS_AUSENTES` **sin llamar al LLM**. Es
  una regla determinista: ahorra costo y es 100 % predecible.
- Si `contentHash` no cambió, no se vuelve a evaluar (se muestra la evaluación guardada). Hay un
  botón "Re-evaluar" para forzarlo.
- **Prioridad de error:** marcar como `BIEN_DEFINIDA` una HU defectuosa (falso negativo) es el error
  más grave, porque esa HU llega a QA (`metricas.md` MT-3). Ante la duda, el agente pregunta.

## F3 · Preguntas al PO y seguimiento de respuestas
- Las preguntas se guardan por HU y por release con el estado `PENDIENTE` o `RESPONDIDA`.
- En la interfaz, el PO (simulado) puede marcar una pregunta como respondida y escribir la respuesta.
  Se guarda en JSON local, no en Azure DevOps.

## F4 · Agente de propuesta (base para la certificación)
Solo se ejecuta para HU con evaluación guardada. Salida (esquema Zod):

```ts
Proposal = {
  huId: number; etiqueta: "PROPUESTA – requiere validación del PO";
  criterios: { given: string; when: string; then: string; origen: string | null }[];
  casos: { titulo: string; tipo: "FELIZ" | "NEGATIVO" | "LIMITE"; pasos: string[];
           resultadoEsperado: string; criterioIndex: number }[];
  preguntasDerivadas: string[];  // criterios sin origen en la HU → se convierten en pregunta
  provider: string; model: string; promptVersion: string;
}
```

- Cada criterio cita su `origen` textual. Si no tiene origen, **no se muestra como criterio**: pasa a
  `preguntasDerivadas` (RPR-02, métrica M4 de `plan.md`).
- Debe haber al menos un caso de cada tipo (FELIZ, NEGATIVO, LIMITE) cuando la HU lo permita.

## F5 · Panel de seguimiento (tabla estática, sin gráficos ni actualización en vivo)
- **Por release:** cantidad de HU por clasificación, preguntas pendientes por severidad e indicador
  **"Listo para QA" = todas las HU en BIEN_DEFINIDA y 0 preguntas BLOQUEANTES pendientes**.
- **Por HU:** clasificación, número de preguntas pendientes y si el PO respondió (sí/no/parcial).

# Datos sintéticos y mocks

- Proyectos sintéticos en el mock de Azure DevOps, uno de cada formato:
  `2026-T3-P12-TiendaDemo` (se muestra `2026-T3-P12`), `SSI-2026-048-MantenimientoTiendaDemo`
  (se muestra `2026-SSI-048`) y `Proyecto Libre` (se muestra `SIN-CODIGO-…`).
- Amplía `proyecto/datos/hu-sinteticas.json` con la estructura de releases. Como mínimo:
  - `REL-1` (estado Active) con 3 HU: criterios ausentes, ambigüedad, bien definida.
  - `REL-2` (estado New) con 2 HU: contradicción, cobertura parcial.
  - `REL-3` (estado Ready for QA), que **sí se lista**, con su estado visible.
  - Una HU con criterios en HTML, para probar la conversión HTML→texto (RPR-04).
  - Casos que deben **ignorarse**: un `Bug` hijo de `REL-1` y una `User Story` vinculada a `REL-1`
    como `Related` (no como hija).

  Cada HU incluye `resultadoEsperado` (clasificación, severidad máxima esperada) como **oráculo**.
- `mocks/ado-server.ts`: servidor HTTP local que responde los endpoints de Azure DevOps usados, a
  partir del JSON sintético. Como las llamadas a Azure DevOps salen del servidor de Next.js,
  `page.route` de Playwright **no las intercepta**: por eso las pruebas apuntan `ADO_ORG_URL` a este
  mock.
- `mocks/llm/`: una respuesta fija por HU y agente para el `MockProvider`.

# Pruebas (deben pasar en CI con `LLM_PROVIDER=mock` y el mock de ADO)

- **Unit:** HTML→texto; mapeo de campos por plantilla; extracción de IDs desde `relations` (solo
  `Hierarchy-Forward`) y filtro por tipo (solo `User Story`); `maskProjectName` con los dos
  formatos, minúsculas, ceros a la izquierda, nombres con guiones y formato desconocido; reemplazo
  del nombre del proyecto dentro del texto de una HU; cálculo de días restantes del PAT; esquemas
  Zod (rechazan más de 5 preguntas, severidades inválidas y criterios con `origen` vacío); regla
  determinista de `CRITERIOS_AUSENTES`; cálculo de "Listo para QA".
- **API:** route handlers con el mock de ADO, incluidos 401 (token vencido), 404, un release sin HU
  y `/api/health` en sus cuatro estados.
- **Confidencialidad:** una prueba recorre todas las pantallas, la carpeta `DATA_DIR`, los logs
  de la ejecución y las solicitudes enviadas al `MockProvider`, y **falla si aparece algún nombre
  completo de proyecto** (`TiendaDemo`, `MantenimientoTiendaDemo`, `Proyecto Libre`).
- **E2E:** Proyecto → Releases (aparecen REL-1, REL-2 y REL-3 con su estado) → Detalle de REL-1
  (no aparecen el Bug hijo ni la HU `Related`) → Evaluar → ver preguntas → marcar
  respuesta → el panel se actualiza.
- **Evaluación contra el oráculo** (`tests/eval/`, **fuera de CI**, se ejecuta a mano contra el
  LLM real): 5 HU × 3 corridas. Reporta la precisión (aciertos / 15) y los **falsos negativos**,
  y guarda el resultado en `tests/eval/resultados/<fecha>-<model>.json`. Esto permite comparar
  modelos o proveedores con el mismo oráculo.
- Ninguna prueba puede depender del texto exacto que genera el LLM. Se valida la estructura y la
  clasificación.

# Plan por fases (alineado con los hitos de GitHub)

| Fase | Milestone | Entregable | Definición de terminado |
|---|---|---|---|
| 0 | E2 (04/12) | Proyecto Next.js + TS, Playwright, workflow de CI, `LlmProvider` + `MockProvider`, `.env.example` | Prueba de humo en verde en GitHub Actions |
| 1 | E3 (18/12) | Cliente ADO (proyectos, releases, HU por release), mock de ADO, datos sintéticos con releases, pantallas F1 | Pruebas unit + API en verde; solo HU hijas de tipo User Story |
| 2 | E4 (22/01) | `ClaudeProvider`, agentes F2 y F4, preguntas F3, panel F5 | E2E completo en verde con mocks |
| 3 | Final (13/02) | Script de evaluación contra el oráculo, ajustes de prompts | Precisión y falsos negativos reportados según `metricas.md` MT-3 |

Al terminar cada fase: resume lo hecho, lista los `SUPUESTO` nuevos y lo que quedó pendiente, y
**espera mi confirmación** antes de empezar la siguiente.

# Fuera de alcance

Escribir en Azure DevOps, autenticación de usuarios en la web, despliegue público, filtros y
actualización en vivo del panel, gráficos, notificaciones, pruebas de performance y regresión visual.
~~~~

---

## Decisiones

| # | Decisión | Valor | Estado |
|---|---|---|---|
| D1 | Vínculo Release → HU | Solo hijo (`System.LinkTypes.Hierarchy-Forward`) y solo work items `User Story`. Todo lo demás se ignora | **Confirmado** (28/11) |
| D2 | Nombre del tipo de work item | `Release` | **Confirmado** (28/11) |
| D3 | Estados de release | Se listan todos, sin excluir ninguno | **Confirmado** (28/11) |
| D4 | Stack web y despliegue | Next.js + TS. Para el curso, ejecución **local**. Después, despliegue en un servidor con **Node.js** que pedirá el responsable, con build `standalone` y sin dependencias de un proveedor de hosting | **Confirmado** (28/11) |
| D6 | Nombres de proyecto | Solo el código: `2026-T3-P12` (estratégico) o `2026-SSI-048` (mantenimiento). El nombre completo nunca se muestra, guarda, registra ni envía al LLM | **Confirmado** (28/11) |
| D7 | Vencimiento del PAT | Solo lectura, vence cada 3 meses. Es de una **cuenta de servicio genérica del departamento** y lo genera el **jefe del departamento** (responsable por rol, no por persona). Aviso 15 días antes, mensaje claro si vence, `/api/health` y procedimiento en el README | **Confirmado** (28/11) |
| D5 | Modelo de Claude | `claude-opus-5-5`, configurable por `LLM_MODEL` | Por defecto (RP-10: costo frente al crédito) |

## Impacto en otros documentos (no modificados)

- `plan.md` y `riesgos.md` (RP-04, RPR-01) proponen `temperature: 0`, que ya no es válido.
- El flujo 1 de `CLAUDE.md` y `alcance.md` no mencionan los releases.
- **Estimación:** agregar el nivel "release" amplía 2.1 (datos), 2.3 (mock de ADO), 3.1 (WIQL + vínculos), 3.2 (panel por release) y 6.x (casos). Hay que reestimar O/M/P de esas actividades en `estimacion.csv` y recalcular la holgura (`wbs.md` §7).
