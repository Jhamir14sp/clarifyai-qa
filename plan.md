# One-page test plan · ClarifyAI

**Responsable:** Jhamir · **Versión:** 1.0 · **Fecha:** 28/11/2026
**Fuentes:** `CLAUDE.md`, `alcance.md`, `riesgos.md`, `wbs.md`, `estimacion.csv` (se usan las columnas `_rec`, es decir, con recortes)

| Sección | Resumen |
|---|---|
| **Alcance** | Entran los 5 flujos críticos sobre datos sintéticos. No entran la escritura en Azure DevOps, performance, pruebas visuales ni datos reales |
| **Riesgos (top 10)** | 10 riesgos con P×I ≥ 12 (ver §2 y `riesgos.md`) |
| **Enfoque** | Unit + API + E2E (Playwright) + evaluación del LLM contra el oráculo, todo automatizado en CI con mocks. El panel, la calidad de las preguntas y las propuestas se revisan en manual |
| **Ambientes y datos** | Local + CI (GitHub Actions, con mocks). Las URLs y la organización de ADO están `{PENDIENTE}` |
| **Criterios** | Entrada, salida y suspensión con umbral numérico (ver §5) |
| **Roles y calendario** | 1 persona, 4 tramos: 9,67 / 17,33 / 36,00 / 23,17 h estimadas |
| **Métricas** | 5 métricas, cada una con fórmula y decisión |
| **Uso de IA** | Claude como apoyo para redactar y generar datos, con revisión humana y solo datos sintéticos |

---

## 1. Alcance

| Entra | No entra |
|---|---|
| Flujo 1: conexión por PAT y listado de proyectos/HU por estado (se excluye "Ready for QA") | Escribir comentarios o respuestas en Azure DevOps (pasa a la lista post-proyecto, RP-03; recorte 4.2) |
| Flujo 2: clasificación de las 5 situaciones (criterios ausentes, ambigüedad, contradicción, cobertura parcial, bien definida) | Pruebas de performance y de carga |
| Flujo 3: preguntas al PO con severidad Bloqueante / Mayor / Menor | Regresión visual automatizada |
| Flujo 4: propuestas Given/When/Then y casos base (feliz, negativos, límites) | Datos reales de clientes y organizaciones reales de la empresa (RP-07, RPR-03) |
| Flujo 5: panel por proyecto como tabla estática (recorte 3.2) | Filtros y actualización en vivo del panel |
| Evaluación del LLM contra el oráculo de `proyecto/datos/hu-sinteticas.json` | Medir la reducción real de devoluciones de QA (requiere un piloto, RPR-05) |

## 2. Riesgos (top 10)

Los 10 riesgos con mayor P×I de `riesgos.md` (proyecto + producto):

| # | ID | Riesgo | P×I | Cómo lo cubre este plan |
|---|---|---|---|---|
| 1 | RP-02 | E2 no cabe en 10 h | 16 | E2 recortado a 9,67 h (§6) |
| 2 | RP-03 | Crecimiento del alcance | 16 | Columna "No entra" (§1) |
| 3 | RPR-01 | El LLM clasifica mal la HU | 16 | Métrica M1 + criterio de salida S3 |
| 4 | RPR-02 | El LLM inventa reglas de negocio | 16 | Métrica M4 + revisión manual (§3) |
| 5 | RPR-03 | Se envían datos sensibles al LLM | 15 | Solo datos sintéticos + suspensión X4 |
| 6 | RP-04 | El LLM no es determinista y genera pruebas inestables | 12 | Mocks en CI + métrica M2 |
| 7 | RP-05 | Las fiestas recortan el tramo E3 → E4 | 12 | E4 planificado con 40 h, no con 50 h (§6) |
| 8 | RP-07 | TI no autoriza el PAT | 12 | Organización propia de ADO `{PENDIENTE}` |
| 9 | RPR-04 | La plantilla de proceso o el HTML producen falsos "SIN_CRITERIOS" | 12 | Pruebas unitarias de parseo + suspensión X3 |
| 10 | RPR-05 | El PO no responde | 12 | Fuera de alcance medirlo. El panel solo lo hace visible |

## 3. Enfoque

### 3.1 Niveles de prueba

| Nivel | Qué se prueba | Herramienta | ¿Automatizado? | Actividad WBS |
|---|---|---|---|---|
| Unit | Conversión de HTML a texto, mapeo del campo de criterios según la plantilla de proceso, validación del esquema JSON de la respuesta del LLM | Test runner de Playwright + TS | **Sí**, en CI | 6.2 |
| API | Llamadas a la API de Work Items (WIQL + `workitems`): autenticación, filtro por estado, errores 401/404 | Playwright `request` contra el mock de ADO | **Sí**, en CI | 6.2 |
| UI / E2E | Flujos 1–4 de punta a punta, con ADO y el LLM simulados | Playwright | **Sí**, en CI | 6.2 |
| Evaluación del LLM | Clasificación de las 5 HU frente a `resultadoEsperado`. Se comparan la estructura y la clasificación, no el texto exacto | Script de Playwright/TS contra el LLM real, `temperature: 0` | **Sí**, pero se ejecuta a mano (fuera de CI, por costo, RP-10) | 6.3 |
| Visual | Apariencia del panel | Revisión humana | **No** | 6.4 |
| Performance | — | — | Fuera de alcance | — |

### 3.2 Qué se automatiza y qué queda manual

| Automatizado | Manual | Motivo del manual |
|---|---|---|
| Flujo 1: conexión y listado (API + E2E sobre mock) | Conexión con el PAT real a la organización `{PENDIENTE}` (1 vez por hito) | El token real no se usa en CI (`CLAUDE.md`) |
| Flujo 2: clasificación de las 5 situaciones con respuestas del LLM fijas (mock) | — | — |
| Flujo 3: estructura de las preguntas (cada hallazgo tiene ≥ 1 pregunta y una severidad válida) | Si cada pregunta es **accionable y concreta** y no genérica | Requiere juicio humano |
| Flujo 4: formato G/W/T y presencia de los 3 tipos de caso (feliz, negativo, límite) | Si la propuesta tiene sentido de negocio y cita una frase real de la HU (M4) | Requiere juicio humano (RPR-02) |
| — | Flujo 5: panel por proyecto | Recorte 6.2 de `wbs.md` |
| Evaluación del LLM contra el oráculo (script) | Análisis de los fallos de clasificación e iteración del prompt | Diagnóstico |
| — | Pruebas exploratorias (HU en HTML, campos vacíos, textos largos) | Encontrar casos fuera del oráculo |

**Esfuerzo asignado (E_rec de `estimacion.csv`):** automatización 6.2 = 7,33 h · evaluación del LLM 6.3 = 6,50 h · ejecución, manual y re-test 6.4 = 6,50 h · diseño 6.1 = 5,17 h. Total de pruebas = 7,33 + 6,50 + 6,50 + 5,17 = **25,50 h** (29,6 % de 86,17 h).

### 3.3 Técnicas de diseño

Partición de equivalencia (las 5 situaciones), valores límite (HU vacía, criterios muy largos) y tabla de decisión (estado de la HU × presencia de criterios → se lista o no).

## 4. Ambientes y datos

| Elemento | Valor | Estado |
|---|---|---|
| Ambiente local | Máquina del responsable, con `.env` fuera del repositorio (`.gitignore`) | Confirmado |
| Ambiente CI | GitHub Actions. Azure DevOps y el LLM simulados con JSON fijos | Confirmado |
| Repositorio | `{PENDIENTE}` | Por crear (2.2) |
| URL de la web ClarifyAI | `{PENDIENTE}`: falta decidir si se despliega o se ejecuta solo en local (`wbs.md` §5, pregunta 8) | Pendiente |
| Organización de Azure DevOps | `{PENDIENTE}` (organización propia y gratuita, SG-4) | Pendiente |
| Plantilla de proceso del proyecto de ADO | `{PENDIENTE}` (Agile / Scrum / Basic, RPR-04) | Pendiente |
| Cuenta de prueba de ADO | `{PENDIENTE}` | Pendiente |
| PAT de Azure DevOps | GitHub Secrets, con nombre `{PENDIENTE}`. Nunca en el código | Confirmado (dónde) / Pendiente (nombre) |
| API key de Claude | GitHub Secrets + `.env` local. Tope de gasto `{PENDIENTE}` (RP-10) | Confirmado (dónde) / Pendiente (tope) |
| Datos de prueba | `proyecto/datos/hu-sinteticas.json`: 5 HU de "TiendaDemo", una por situación, con `resultadoEsperado` como oráculo | Por crear (2.1) |
| Mocks | 1 JSON de respuesta de ADO y 1 JSON de respuesta del LLM por cada HU sintética (5 + 5) | Por crear (2.3) |

## 5. Criterios

Los umbrales marcados **SUPUESTO** son propuestas para validar; no salen de datos medidos.

### 5.1 Entrada (para empezar la ejecución formal, 6.4)

| ID | Criterio | Medida |
|---|---|---|
| E1 | HU sintéticas cargadas con su oráculo | 5 de 5 HU con `resultadoEsperado` |
| E2 | Mocks disponibles | 5 de 5 HU con mock de ADO y mock del LLM |
| E3 | Pipeline operativo | La prueba de humo pasa en CI en ≥ 1 ejecución sobre `main` |
| E4 | Casos diseñados y trazados | 100 % de los flujos 1–5 con ≥ 1 caso, y 9 de 9 riesgos del top 10 en alcance con ≥ 1 caso (RPR-05 queda fuera de alcance) |
| E5 | Sin secretos en el repositorio | 0 tokens o keys en el historial de commits |
| E6 | Build disponible | La web arranca en el ambiente `{PENDIENTE}` |

### 5.2 Salida (para cerrar el ciclo de pruebas de un hito)

| ID | Criterio | Medida |
|---|---|---|
| S1 | Ejecución completa | 100 % de los casos de los flujos 1–5 ejecutados |
| S2 | Defectos | 0 Bloqueantes abiertos · Mayores abiertos ≤ 2, con plan de corrección (**SUPUESTO**) |
| S3 | Precisión del LLM frente al oráculo (M1) | ≥ umbral `{PENDIENTE}` (RPR-01). Propuesta: 5 de 5 HU bien clasificadas en 3 de 3 corridas = 15/15 (**SUPUESTO**) |
| S4 | Estabilidad (M2) | 0 pruebas inestables en las últimas 3 ejecuciones de CI (**SUPUESTO**: 3 ejecuciones) |
| S5 | Trazabilidad de propuestas (M4) | 100 % de los criterios propuestos citan una frase de la HU |
| S6 | Revisión manual | 5 de 5 HU con las preguntas y propuestas revisadas en manual (§3.2) |

### 5.3 Suspensión y reanudación

| ID | Se suspende si… | Se reanuda cuando… |
|---|---|---|
| X1 | Un defecto Bloqueante en el flujo 1 impide listar HU (los flujos 2–5 quedan sin entrada) | El defecto está corregido y su re-test pasa |
| X2 | CI falla por causas del entorno (no del producto) en 2 ejecuciones seguidas | 1 ejecución en verde sin cambios en las pruebas |
| X3 | Más del 50 % de las HU de un proyecto salen "SIN_CRITERIOS" (alerta de RPR-04) | Mapeo del campo corregido y < 50 % en una nueva ejecución |
| X4 | Aparece un secreto en un commit, o un dato no sintético en el registro de una llamada al LLM (RP-01, RPR-03) | Secreto rotado, historial limpio y 0 hallazgos en una nueva revisión |
| X5 | Gasto del LLM > 50 % del tope `{PENDIENTE}` antes de mitad de mes (RP-10) | Nuevo tope aprobado o inicio del mes siguiente |
| X6 | Una prueba necesita > 1 reintento por ejecución (RP-04) | La prueba pasa a cuarentena y se corrige la causa |

## 6. Roles y calendario

**Roles:** Jhamir es el único integrante y asume todos los roles: QA manager, desarrollador, automatizador, ejecutor y presentador. El PO de las HU sintéticas es simulado por el mismo responsable.

**Calendario.** La capacidad por tramo sale de `riesgos.md` (escenario con festivos: 10 + 20 + 40 + 30 = 100 h). Las horas por actividad son E_rec de `estimacion.csv`. La actividad 1.2 (4,00 h) se reparte en 1,00 h por tramo.

| Hito | Fecha | Actividades | Cálculo E (h) | Capacidad (h) | Holgura (h) |
|---|---|---|---|---|---|
| E1 | 23/11 | Ficha del proyecto | — | — | Estado pendiente de confirmar |
| E2 | 04/12 | 1.1 estrategia, 2.2 repo + CI, 1.2 | 3,17 + 5,50 + 1,00 = **9,67** | 10 | 0,33 |
| E3 | 18/12 | 2.1 ADO + HU, 2.3 mocks, 3.1 conexión, 1.2 | 3,33 + 5,33 + 7,67 + 1,00 = **17,33** | 20 | 2,67 |
| E4 | 22/01 | 3.2 panel, 4.1 evaluación, 4.2 registro PO, 5.1 propuesta, 6.1 diseño, 6.2 automatización, 1.2 | 3,17 + 9,50 + 2,17 + 7,67 + 5,17 + 7,33 + 1,00 = **36,01** | 40 | 3,99 |
| Final | 13/02 | 6.3 evaluación LLM, 6.4 ejecución, 7.1 informe, 7.2 demo, 1.2 | 6,50 + 6,50 + 5,17 + 4,00 + 1,00 = **23,17** | 30 | 6,83 |
| **Total** | | | 9,67 + 17,33 + 36,01 + 23,17 = **86,18** (≈ 86,17 del CSV, por redondeo) | **100** | **13,82** |

> **Nota:** `wbs.md` toma 96 h de capacidad, y esa cifra todavía está por confirmar (SG-2). Con 96 h la holgura total es 96 − 86,17 = 9,83 h.
> El tramo E2 solo tiene 0,33 h de holgura. Si se excede, se usa el martes 01/12 (RP-02).

## 7. Métricas

| ID | Métrica | Fórmula | Decisión asociada |
|---|---|---|---|
| M1 | Precisión de clasificación frente al oráculo | aciertos / (HU × corridas). Ej.: 5 HU × 3 corridas = 15 evaluaciones | Si < umbral `{PENDIENTE}` → iterar el prompt antes de cerrar el hito; no se pasa a Final |
| M2 | Tasa de pruebas inestables | ejecuciones con resultado distinto sin cambio de código / ejecuciones totales | Si > 0 → la prueba pasa a cuarentena y se corrige antes de contarla (X6) |
| M3 | Cobertura de riesgos | riesgos del top 10 en alcance con ≥ 1 caso ejecutado / 9 | Si < 9/9 → diseñar los casos faltantes antes de la ejecución formal (E4) |
| M4 | Trazabilidad de propuestas | criterios G/W/T que citan una frase de la HU / criterios G/W/T propuestos | Si < 100 % → defecto Mayor contra el agente de propuesta (RPR-02) |
| M5 | Desviación de esfuerzo por tramo | horas reales − E planificado del tramo (§6) | Si supera la holgura del tramo → aplicar los recortes adicionales de `wbs.md` §4, en su orden de prioridad |

## 8. Uso de IA

| Tarea | Herramienta | Control |
|---|---|---|
| Redactar los documentos de planificación (plan, riesgos, WBS) | Claude Code | Revisión del responsable; las cifras sin fuente se marcan SUPUESTO |
| Generar las HU sintéticas de "TiendaDemo" y su `resultadoEsperado` | Claude | Revisión manual del oráculo HU por HU; 0 datos reales |
| Borradores de casos de prueba y de código de automatización | Claude Code | Revisión del código antes del commit; las pruebas deben pasar en CI |
| Producto: evaluar HU y proponer criterios y casos | API de Claude (modelo `{PENDIENTE}`) | `temperature: 0`, salida JSON validada por esquema, mocks en CI, tope de gasto `{PENDIENTE}` |

Política detallada: `politica-ia.md` `{PENDIENTE}`: el archivo todavía no existe.

## Historial de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 28/11/2026 | Plan inicial completado a partir de `CLAUDE.md`, `riesgos.md`, `wbs.md` y `estimacion.csv` |
