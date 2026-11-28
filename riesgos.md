# Registro de riesgos – ClarifyAI

**Rol:** gestor de riesgos · **Responsable del proyecto:** Jhamir · **Versión:** 1.1 · **Fecha:** 25/11/2026

## Contexto y supuestos confirmados

| Dato | Valor | Estado |
|---|---|---|
| Equipo | 1 persona | Confirmado |
| Duración | 11 semanas (25/11/2026 → 13/02/2027) | Confirmado |
| Hitos | 5: E1 23/11 · E2 04/12 · E3 18/12 · E4 22/01 · Final 13/02 | Confirmado |
| Jornadas | 5 h sábado + 5 h domingo = 10 h por fin de semana | Confirmado |
| Recuperación | Si un fin de semana no se cumple, se recupera el martes más próximo | Confirmado |
| Capacidad de recuperación | Un martes recupera hasta 5 h (una jornada) | **SUPUESTO** |
| Licencia Claude | API key con crédito | Confirmado |
| Licencia Azure DevOps | Basic, con uso de API | Confirmado (falta saber si es propia o de la empresa) |

## Base de cálculo

Los hitos E2 a E4 caen en viernes, así que solo cuentan los fines de semana anteriores a cada uno.

| Tramo | Fines de semana | Horas (× 10 h) | Martes de recuperación disponibles | Observación |
|---|---|---|---|---|
| Hoy → E2 (04/12) | 28-29 nov | 1 × 10 = **10 h** | 01/12 | Tramo más corto |
| E2 → E3 (18/12) | 5-6 dic, 12-13 dic | 2 × 10 = **20 h** | 08/12, 15/12 | |
| E3 → E4 (22/01) | 19-20 dic, 26-27 dic, 2-3 ene, 9-10 ene, 16-17 ene | 5 × 10 = **50 h** | 22/12, 29/12, 05/01, 12/01, 19/01 | 2 fines de semana festivos |
| E4 → Final (13/02) | 23-24 ene, 30-31 ene, 6-7 feb | 3 × 10 = **30 h** | 26/01, 02/02, 09/02 | |
| **Total** | **11** | **110 h** | | |

Escenario con festivos: si no se trabaja el 26-27 dic ni el 2-3 ene, se pierden 20 h. Con los martes 29/12 y 05/01 se recuperan 2 × 5 h = 10 h (SUPUESTO). El tramo E3 → E4 queda en 50 − 20 + 10 = **40 h** y el total del proyecto en 110 − 20 + 10 = **100 h**.

## Escalas

P (probabilidad) e I (impacto) son **estimaciones cualitativas**, no datos medidos.

| Valor | Probabilidad | Impacto |
|---|---|---|
| 1 | Muy improbable | Despreciable |
| 2 | Improbable | Retraso menor, se absorbe en el mismo tramo |
| 3 | Posible | Retraso que consume la recuperación del martes |
| 4 | Probable | Entregable de hito incompleto |
| 5 | Casi seguro | Se pierde un hito o el objetivo del proyecto |

**Tipo:** **G** = genérico. **D** = depende de información por confirmar (indicada en la celda).

## 1. Riesgos de PROYECTO (ordenados por P×I)

| ID | Causa → Riesgo → Efecto | P | I | P×I | Respuesta concreta | Alerta temprana | Tipo |
|---|---|---|---|---|---|---|---|
| RP-02 | Solo hay 10 h antes de E2 (04/12) → el alcance planificado para E2 no cabe → E2 incompleto y atraso arrastrado | 4 | 4 | **16** | Recortar E2 a lo mínimo demostrable: ficha, datos sintéticos, repositorio Playwright + TS y 1 prueba en GitHub Actions. Usar el martes 01/12 si hace falta | El domingo 29/11 a mediodía, menos del 50 % de las tareas de E2 están cerradas | **D**: qué se exige en E2 |
| RP-03 | Ganas de cubrir todos los proyectos, panel, notificaciones y comentarios en Azure DevOps → crecimiento del alcance → no se termina el flujo crítico | 4 | 4 | **16** | Congelar el alcance en los 5 flujos críticos. Todo lo nuevo va a una lista "post-proyecto" | Se agrega una tarea sin quitar otra, o el backlog crece 2 fines de semana seguidos | G |
| RP-04 | Las respuestas del LLM no son deterministas → las pruebas automatizadas fallan de forma intermitente → CI rojo y horas perdidas | 4 | 3 | **12** | En CI, simular la respuesta del LLM con JSON fijos. Contra el LLM real, validar estructura y clasificación, no texto exacto. Usar `temperature: 0` | Una prueba pasa y falla sin cambios de código, o hay más de 1 reintento por ejecución | G |
| RP-05 | Fiestas de fin de año (26-27 dic, 2-3 ene) → se pierden 20 h del tramo E3 → E4 → E4 incompleto | 4 | 3 | **12** | Planificar E4 con 40 h (50 − 20 + 10 de martes 29/12 y 05/01), no con 50 h | El 20/12 el plan de E4 todavía supone más de 40 h | G |
| RP-07 | La TI de la empresa no autoriza un PAT ni el acceso a la organización real → no se puede demostrar la conexión → la demo pierde credibilidad | 3 | 4 | **12** | Crear una organización propia y gratuita de Azure DevOps con HU sintéticas. La conexión real queda como paso posterior | Sin respuesta de TI en 1 semana | **D**: si la licencia Basic es propia o de la empresa y qué autoriza TI |
| RP-08 | Poca experiencia previa con Playwright, TypeScript o la API de Azure DevOps → curva de aprendizaje → tareas que tardan el doble | 3 | 3 | **9** | Pico técnico de 2 h el 28/11: autenticación, `GET` de work items y 1 prueba en Playwright | La primera llamada exitosa a la API tarda más de 3 h | **D**: experiencia previa |
| RP-09 | Los criterios de evaluación de cada hito no son explícitos → se entrega algo distinto a lo esperado → retrabajo | 3 | 3 | **9** | Pedir la rúbrica de cada hito y armar una lista de verificación por entregable | A 1 semana del hito no se sabe qué se califica | **D**: rúbrica de E2–Final |
| RP-06 | Una sola persona con solo fines de semana → un imprevisto se lleva un fin de semana (10 h = 9 % de 110 h) → atraso | 2 | 4 | **8** | Recuperar el martes más próximo (hasta 5 h, SUPUESTO). Reservar 6-7 feb como colchón. Commits pequeños cada jornada | Un fin de semana con menos de 5 h registradas, o 2 martes de recuperación seguidos | G |
| RP-10 | Muchas llamadas al LLM en pruebas y desarrollo → el costo supera el crédito disponible → corte del servicio o gasto propio | 2 | 3 | **6** | Fijar un tope de gasto en la consola. Modelo económico para desarrollo y en CI solo respuestas simuladas | Gasto acumulado por encima del 50 % del tope antes de mitad de mes | **D**: monto del crédito disponible |
| RP-01 | ~~La licencia de Claude no incluye API~~ → **mitigado**: se confirmó API key con crédito. Riesgo residual: la key se revoca o se filtra → sin acceso | 1 | 5 | **5** | Guardar la key solo en GitHub Secrets y en `.env` local fuera del repositorio (`.gitignore`) | La key aparece en un commit, o una llamada responde 401 | G |

## 2. Riesgos de PRODUCTO (ordenados por P×I)

| ID | Causa → Riesgo → Efecto | P | I | P×I | Respuesta concreta | Alerta temprana | Tipo |
|---|---|---|---|---|---|---|---|
| RPR-01 | El LLM interpreta mal la HU → baja precisión: falsos positivos (marca como ambiguas HU correctas) o falsos negativos (deja pasar contradicciones) → el PO deja de confiar o las HU defectuosas llegan a QA | 4 | 4 | **16** | Usar las HU sintéticas con `resultadoEsperado` como oráculo y ejecutarlas en cada cambio del prompt. Pedir una justificación que cite el texto de la HU | Precisión frente al oráculo bajo el umbral acordado (umbral **pendiente de definir**) | G |
| RPR-02 | El LLM inventa reglas de negocio al proponer criterios y casos de prueba → QA certifica contra algo que nadie pidió → defectos o discusiones | 4 | 4 | **16** | Etiquetar todo como "PROPUESTA – requiere validación del PO". Cada criterio propuesto cita la frase de origen; sin origen, se convierte en pregunta | Una propuesta contiene montos, tiempos o porcentajes que no están en la HU | G |
| RPR-03 | Las HU reales pueden contener datos de clientes o secretos → se envían a un LLM externo → incumplimiento de políticas de datos | 3 | 5 | **15** | En el proyecto, solo datos sintéticos. Para uso real: confirmar la política de IA y enmascarar correos, documentos y tokens antes de enviar | Una HU de prueba con un correo o DNI ficticio llega sin enmascarar al registro de la llamada | **D**: política de la empresa sobre IA externa |
| RPR-04 | Los campos varían según la plantilla de proceso (la plantilla *Basic* no tiene `AcceptanceCriteria`; Agile y Scrum sí), puede haber campos personalizados y vienen en HTML → "sin criterios" por error → falsos positivos masivos | 3 | 4 | **12** | Leer la plantilla de proceso por proyecto, hacer configurable el campo de criterios, convertir HTML a texto e incluir HU sintéticas en HTML | Más del 50 % de las HU de un proyecto salen "SIN_CRITERIOS" | **D**: plantilla de proceso de la empresa (no confundir con licencia Basic) |
| RPR-05 | El PO no responde las preguntas o las ve como "otra alerta" → no cambia su comportamiento → no se logra menos devoluciones de QA | 3 | 4 | **12** | Máximo 3–5 preguntas por HU, priorizadas por severidad. Panel con HU pendientes por PO. Responsable de seguimiento acordado con el líder | HU con preguntas sin responder al pasar a "Ready for QA" (medible solo en un piloto, no con datos sintéticos) | **D**: si hay sponsor que exija el uso |

## 3. Información pendiente de confirmar

| Dato | Riesgos afectados | Urgencia |
|---|---|---|
| Rúbrica de E2 a Final | RP-02, RP-09 | **Antes del 28/11** |
| ¿Un martes de recuperación cubre 5 h o más? | RP-05, RP-06 | Antes del 28/11 |
| ¿La licencia Basic de Azure DevOps es propia o de la empresa? ¿TI autoriza un PAT? | RP-07 | Antes de E3 |
| Plantilla de proceso de la empresa (Agile, Scrum, Basic, personalizada) | RPR-04 | Antes de E3 |
| Experiencia previa con Playwright, TypeScript y API de Azure DevOps | RP-08 | Antes de E3 |
| Monto del crédito de la API de Claude | RP-10 | Antes de E3 |
| Política interna sobre enviar información a IA externa | RPR-03 | Antes de E4 |
| ¿Hay un líder o sponsor que respalde el uso? | RPR-05 | Antes de E4 |

## Historial de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 25/11/2026 | Registro inicial: 10 riesgos de proyecto y 5 de producto |
| 1.1 | 25/11/2026 | Confirmada API key con crédito: RP-01 baja de P×I 20 a 5. Confirmadas 10 h por fin de semana y recuperación en martes: RP-06 baja de 12 a 8; RP-05 se replanifica con 40 h |
