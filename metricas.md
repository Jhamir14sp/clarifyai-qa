# Métricas del proyecto – ClarifyAI

**Responsable:** Jhamir · **Versión:** 1.0 · **Fecha:** 28/11/2026
**Fuentes:** `wbs.md` v1.1 (§5 cronograma, §6 ruta crítica, §7 holgura), `plan.md` (§5 criterios, §7 métricas), `riesgos.md`, `estimacion.csv` (columnas `_rec`)

## Resumen

| ID | Métrica | Pregunta que responde | Decisión que habilita |
|---|---|---|---|
| MT-1 | **SPI** (índice de desempeño del cronograma) | ¿Voy al ritmo del plan para llegar al próximo hito? | Recuperar en el tramo, usar el martes o recortar alcance |
| MT-2 | **CPI** (índice de desempeño del costo, en horas) | ¿Mis estimaciones se sostienen o cada paquete cuesta más de lo previsto? | Mantener el plan, reestimar o aplicar los recortes de `wbs.md` §4 |
| MT-3 | **Precisión del agente frente al oráculo** | ¿El agente clasifica bien las HU? Es el resultado de negocio | Cerrar el hito o iterar el prompt; ir o no a la demo |
| MT-4 | **Cobertura de riesgos ejecutada** | ¿Las pruebas cubren los riesgos que importan? | Empezar la ejecución formal o diseñar los casos que faltan; declarar riesgo residual |

Las cuatro métricas tienen un umbral numérico y una acción asociada. Si una métrica no cambia ninguna decisión, no está en esta lista (ver §6).

---

## 1. Base común para SPI y CPI (valor ganado en horas)

El proyecto lo hace una sola persona y no tiene presupuesto en dinero, así que el "costo" se mide en **horas de trabajo**.

| Término | Definición en este proyecto | Fuente |
|---|---|---|
| **BAC** (presupuesto total) | Suma de E de los paquetes de nivel 3 = **86,18 h** (86,17 h en el CSV; la diferencia es de redondeo) | `wbs.md` §1 |
| **PV** (valor planificado) | Horas E que, según el cronograma, deberían estar hechas a una fecha | `wbs.md` §5 (tabla de abajo) |
| **EV** (valor ganado) | Suma de E de los paquetes de nivel 3 **terminados**. Regla 0/100: un paquete suma su E solo cuando se marca en el checklist del issue; a medias suma 0 | Checklists de los issues de GitHub (`github-backlog.sh`) |
| **AC** (costo real) | Horas reales trabajadas, por paquete de nivel 3 | `registro-horas.csv` (fecha, ID de nivel 3, horas) `{PENDIENTE}`: el archivo todavía no existe |

**SUPUESTO:** la regla 0/100 es aceptable porque los paquetes de nivel 3 son chicos (entre 1,00 y 4,00 h, es decir, como máximo una jornada). Así se evita estimar "porcentajes de avance" a ojo.

### Línea base de PV acumulado por jornada

Sale del cronograma de `wbs.md` §5 (jornadas de 5 h, la holgura queda al final de cada tramo).

| Tramo | Jornada | PV de la jornada (h) | PV acumulado (h) |
|---|---|---|---|
| E2 | sáb 28/11 | 5,00 | 5,00 |
| E2 | dom 29/11 | 4,67 | **9,67** |
| E3 | sáb 05/12 | 5,00 | 14,67 |
| E3 | dom 06/12 | 5,00 | 19,67 |
| E3 | sáb 12/12 | 5,00 | 24,67 |
| E3 | dom 13/12 | 2,33 | **27,00** |
| E4 | sáb 19/12 | 5,00 | 32,00 |
| E4 | dom 20/12 | 5,00 | 37,00 |
| E4 | mar 29/12 | 5,00 | 42,00 |
| E4 | mar 05/01 | 5,00 | 47,00 |
| E4 | sáb 09/01 | 5,00 | 52,00 |
| E4 | dom 10/01 | 5,00 | 57,00 |
| E4 | sáb 16/01 | 5,00 | 62,00 |
| E4 | dom 17/01 | 1,01 | **63,01** |
| Final | sáb 23/01 | 5,00 | 68,01 |
| Final | dom 24/01 | 5,00 | 73,01 |
| Final | sáb 30/01 | 5,00 | 78,01 |
| Final | dom 31/01 | 5,00 | 83,01 |
| Final | sáb 06/02 | 3,17 | **86,18** |
| Final | dom 07/02 | 0,00 | 86,18 (colchón) |

Comprobación: 9,67 + 17,33 + 36,01 + 23,17 = 86,18 h.

---

## 2. MT-1 · SPI (índice de desempeño del cronograma)

| Campo | Valor |
|---|---|
| **Fórmula** | SPI = EV / PV. Además, **brecha (h) = PV − EV** |
| **Fuente** | PV: tabla de §1. EV: paquetes de nivel 3 marcados en los checklists de GitHub |
| **Frecuencia** | Al cerrar cada jornada de domingo (y del martes, si se usa), y en cada hito |
| **Umbral** | 🟢 SPI ≥ 1,00 · 🟡 SPI < 1,00 **y** brecha ≤ holgura del tramo · 🔴 brecha > holgura del tramo |

**Por qué el umbral está en horas y no solo en el cociente.** Con una sola persona, la pregunta real es si lo que falta cabe en las horas que quedan del tramo, porque la holgura no pasa de un tramo a otro (`wbs.md` §7.2). Un SPI de 0,90 es inofensivo en el tramo Final (holgura 6,83 h) y grave en E2 (holgura 0,33 h). Al cierre de cada tramo, el SPI mínimo tolerable es 1 − holgura / E del tramo:

| Tramo | Holgura (h) | E del tramo (h) | SPI mínimo al cierre del tramo |
|---|---|---|---|
| E2 | 0,33 | 9,67 | 1 − 0,33 / 9,67 = **0,97** |
| E3 | 2,67 | 17,33 | 1 − 2,67 / 17,33 = **0,85** |
| E4 | 3,99 | 36,01 | 1 − 3,99 / 36,01 = **0,89** |
| Final | 6,83 | 23,17 | 1 − 6,83 / 23,17 = **0,71** |

**DECISIÓN que habilita**

| Estado | Acción |
|---|---|
| 🟢 | Seguir el plan. Si hay adelanto, adelantar un paquete con holgura CPM alta (6.1: 21,84 h; 2.3: 19,51 h, `wbs.md` §6.1) |
| 🟡 | Recuperar dentro del tramo usando su holgura, **priorizando los paquetes ★ de la ruta crítica**. No se agrega alcance |
| 🔴 | Usar el martes de recuperación más próximo (+5 h, `riesgos.md`). Si la brecha supera la holgura + 5 h, aplicar los recortes adicionales de `wbs.md` §4 en su orden de prioridad y reprogramar el tramo |

**Ejemplo ilustrativo (datos ficticios, no medidos).** El dom 29/11 queda sin terminar 2.2.3 (1,50 h): EV = 9,67 − 1,50 = 8,17 y PV = 9,67. Entonces SPI = 8,17 / 9,67 = 0,84 y brecha = 1,50 h. Como 1,50 > 0,33 (holgura de E2), el estado es 🔴 y se usa el martes 01/12 (RP-02).

---

## 3. MT-2 · CPI (índice de desempeño del costo, en horas)

| Campo | Valor |
|---|---|
| **Fórmula** | CPI = EV / AC. Proyección al cierre: **EAC = BAC / CPI** (supone que el desvío observado se mantiene) |
| **Fuente** | EV: checklists de GitHub. AC: `registro-horas.csv` `{PENDIENTE}` |
| **Frecuencia** | En cada hito (E2, E3, E4, Final) y al cerrar cada actividad de la ruta crítica |
| **Umbral** | 🟢 CPI ≥ 0,91 · 🟡 0,86 ≤ CPI < 0,91 · 🔴 CPI < 0,86 |

**De dónde salen los umbrales** (se calculan, no se asumen):

- 🔴 **0,86**: es el CPI con el que EAC llega a la capacidad de planificación. EAC ≤ 100 h ⇔ CPI ≥ BAC / 100 = 86,18 / 100 = **0,862**. Por debajo, el proyecto no cabe en 100 h.
- 🟢 **0,91**: es el CPI con el que EAC llega al extremo superior PERT al 95 % (95,2 h, `wbs.md` §4). CPI ≥ 86,18 / 95,2 = **0,905**. Hasta ahí, el desvío está dentro de la incertidumbre ya prevista.
- Como referencia, con la capacidad nominal de 110 h el límite sería 86,18 / 110 = 0,78.

**DECISIÓN que habilita**

| Estado | Acción |
|---|---|
| 🟢 | Mantener las estimaciones |
| 🟡 | Reestimar O/M/P de las actividades que faltan **del mismo tipo** que las que se desviaron (por ejemplo, si 3.1 costó de más, revisar 4.1 y 5.1, que también integran APIs). Actualizar `estimacion.csv` y `wbs.md` |
| 🔴 | El proyecto no cabe en 100 h: aplicar los recortes adicionales de `wbs.md` §4 hasta que EAC ≤ 100 h, y registrar el cambio de alcance en `plan.md` §1 |

**SUPUESTO:** el estado 🔴 se declara con **2 mediciones seguidas**. Al principio, con pocos paquetes terminados (E2 = 9,67 h), un solo desvío mueve mucho el CPI.

**SPI y CPI juntos:**

| SPI | CPI | Diagnóstico | Acción principal |
|---|---|---|---|
| < 1 | < 0,91 | Las tareas cuestan más de lo estimado | Reestimar (MT-2) |
| < 1 | ≥ 0,91 | Se trabajaron menos horas de las planificadas (fin de semana perdido, RP-06) | Martes de recuperación (MT-1) |
| ≥ 1 | < 0,91 | Se cumple el plan con horas extra fuera del calendario | Alerta: no es sostenible; reestimar |

---

## 4. MT-3 · Precisión del agente frente al oráculo

Mide el **resultado de negocio**: detectar HU defectuosas antes de QA.

| Campo | Valor |
|---|---|
| **Fórmula** | Precisión = clasificaciones correctas / (HU × corridas) = aciertos / (5 × 3) = aciertos / 15. **Falsos negativos** = número de HU defectuosas (las 4 de criterios ausentes, ambigüedad, contradicción y cobertura parcial) clasificadas como "bien definida" |
| **Fuente** | Salida del script de evaluación (6.3.1) contra `resultadoEsperado` de `proyecto/datos/hu-sinteticas.json`. Corre contra el LLM real con `temperature: 0`, fuera de CI |
| **Frecuencia** | En cada cambio del prompt y en los hitos E4 y Final |
| **Umbral** | Precisión = 15/15 y falsos negativos = 0 (**SUPUESTO**, propuesta de `plan.md` S3; el umbral final sigue `{PENDIENTE}`, RPR-01) |

**Por qué se separan los falsos negativos.** Una HU defectuosa que el agente marca como "bien definida" llega a QA, que es justo el problema que ClarifyAI debe evitar. El error inverso (marcar como defectuosa una HU correcta) solo genera una pregunta de más al PO. Los dos errores no cuestan lo mismo.

**DECISIÓN que habilita**

| Resultado | Acción |
|---|---|
| 15/15 y 0 falsos negativos | Se cierra el criterio de salida S3 y el agente pasa a la demo |
| < 15/15 y 0 falsos negativos | Iterar el prompt (6.3.3) para la situación que falla. El hito se cierra con el fallo documentado como defecto Mayor |
| ≥ 1 falso negativo | Defecto **Bloqueante**: no se cierra el hito ni se presenta el agente como listo. Se itera el prompt antes de seguir con 6.4 |
| El resultado cambia entre corridas de la misma HU | El agente no es determinista (RP-04): revisar `temperature` y el esquema de salida antes de interpretar la precisión |

---

## 5. MT-4 · Cobertura de riesgos ejecutada

| Campo | Valor |
|---|---|
| **Fórmula** | Riesgos del top 10 en alcance con ≥ 1 caso **ejecutado** / 9. RPR-05 queda fuera de alcance (`plan.md` §2), por eso el denominador es 9 |
| **Fuente** | Matriz de trazabilidad (6.1.3) + reporte de ejecución de Playwright y de las pruebas manuales (6.4) |
| **Frecuencia** | Al terminar 6.1 (con casos diseñados) y al cerrar cada ciclo de ejecución de 6.4 (con casos ejecutados) |
| **Umbral** | 9/9 al empezar 6.4 (diseñados, criterio de entrada E4 de `plan.md`) y 9/9 al cierre del Final (ejecutados) |

**DECISIÓN que habilita**

| Resultado | Acción |
|---|---|
| 9/9 diseñados | Empezar la ejecución formal (6.4) |
| < 9/9 diseñados | Diseñar los casos que faltan antes de 6.4, empezando por los riesgos de P×I = 16 (RP-02, RP-03, RPR-01, RPR-02) |
| < 9/9 ejecutados al cierre | Declarar cada riesgo sin cubrir como **riesgo residual** en el informe final (7.1), con su P×I y lo que falta para cubrirlo |

---

## 6. Métricas de vanidad descartadas

Una métrica de vanidad se ve bien en un informe, pero **no cambia ninguna decisión**. Para descartar se usaron tres preguntas:

1. ¿Tiene un umbral que dispare una acción?
2. ¿Puede subir mientras el proyecto empeora?
3. ¿Se puede inflar sin mejorar la calidad?

### 6.1 Número de casos de prueba o de pruebas automatizadas

| Pregunta | Respuesta |
|---|---|
| ¿Tiene un umbral con acción? | No. No hay un número "correcto" de pruebas: 40 pruebas sobre el flujo 1 no dicen nada de los flujos 2–5 |
| ¿Puede subir mientras el proyecto empeora? | Sí. Se pueden agregar pruebas fáciles del listado mientras el agente (RPR-01, P×I 16) sigue sin probar |
| ¿Se puede inflar? | Sí. Basta con parametrizar la misma prueba con más datos |

**La reemplaza:** MT-4. Cuenta **riesgos cubiertos**, no pruebas, y tiene un tope fijo (9) que no se puede inflar.

### 6.2 Número de preguntas generadas al PO

| Pregunta | Respuesta |
|---|---|
| ¿Tiene un umbral con acción? | No. Más preguntas no es mejor: `riesgos.md` (RPR-05) fija un máximo de 3–5 por HU, porque si son muchas el PO las ve como "otra alerta" |
| ¿Puede subir mientras el proyecto empeora? | Sí. Un agente que pregunta de todo, incluso sobre la HU bien definida, genera más preguntas y es peor producto |
| ¿Se puede inflar? | Sí. Basta con pedirle al LLM que genere más preguntas |

**La reemplaza:** MT-3. Mide si las preguntas aparecen donde **corresponde** (clasificación correcta, 0 falsos negativos). La calidad de cada pregunta (concreta y respondible) se revisa en manual, según el criterio S6 de `plan.md`.

---

## 7. Relación con `plan.md` §7

| `plan.md` | Este documento | Nota |
|---|---|---|
| M1 Precisión frente al oráculo | MT-3 | Se agregan los falsos negativos como condición Bloqueante |
| M3 Cobertura de riesgos | MT-4 | Sin cambios de fondo; se fija la frecuencia |
| M5 Desviación de esfuerzo por tramo | MT-1 y MT-2 | SPI y CPI separan el atraso (menos horas trabajadas) del sobrecosto (estimación corta) |
| M2 Pruebas inestables | — | Sigue vigente en `plan.md` como control operativo de CI (cuarentena, X6). No está entre estas 4 porque su decisión es automática y no afecta el plan del proyecto |
| M4 Trazabilidad de propuestas | — | Sigue vigente en `plan.md` como criterio de salida S5 |

**Pendiente:** crear `registro-horas.csv`. Sin AC no se puede calcular el CPI. Propuesta de columnas: `fecha;id_nivel3;horas;nota`.

## Historial de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 28/11/2026 | 4 métricas (SPI, CPI, precisión del agente, cobertura de riesgos) y 2 métricas de vanidad descartadas |
