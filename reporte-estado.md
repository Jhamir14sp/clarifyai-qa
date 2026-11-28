# Reporte de estado – ClarifyAI (proyecto QA)

**Corte:** sáb 28/11/2026, cierre de la jornada · **Semana:** 1 de 11 · **Tramo:** E2 (entrega vie 04/12)
**Responsable:** Jhamir · **Versión:** 1.0
**Fuentes:** avance y horas reales informados por el responsable el 28/11 · línea base de PV y umbrales de `metricas.md` · cronograma de `wbs.md` §5

> **Por qué el corte es la semana 1 y no la semana 4.** Los datos de avance son reales y llegan hasta hoy. El PV de la semana 4 (37,00 h al 20/12) supondría que no se trabaja nada hasta el 20/12 y daría un SPI de 3,17 / 37,00 = 0,09, que no describe el estado real. La medición de la semana 4 se hará el dom 20/12 con el mismo método.

---

## 1. Para gerencia

1. **Estado:** 🔴 en plazo y 🟡 en costo. Es la primera medición, así que el costo todavía no se confirma (ver §2.3).
2. **Avance:** 3,17 h ganadas de 86,18 h (3,7 %), frente a 5,00 h planificadas (5,8 %). Se completó la estrategia QA (1.1).
3. **Índices:** SPI = 0,63 y CPI = 0,63. Se avanza más lento que el plan y cada hora trabajada rinde 0,63 h de lo estimado.
4. **Proyección:** si el desvío de hoy se mantiene, el proyecto costaría 135,9 h y superaría en 35,9 h la capacidad de 100 h. Si fue un desvío puntual, costaría 88,0 h y cabe.
5. **Riesgo inmediato:** E2 (04/12) tiene solo 0,33 h de holgura. La tarea de ruta crítica 2.2 (repositorio + CI) lleva 1 h de 5,50 h.

**DECISIÓN:** autorizar el **martes 01/12 (hasta 2 h)** para cerrar E2 completo, sin recortar alcance. Lo que queda de E2 son 6,50 h, el domingo tiene 5,00 h de capacidad y faltan 1,50 h, redondeadas a 2 h.

---

## 2. Para el equipo técnico

### 2.1 Avance por paquete (regla 0/100)

| ID | Paquete | E (h) | Planificado | Estado | Horas reales | EV (h) | Desvío (real − E) |
|---|---|---|---|---|---|---|---|
| 1.1.1 | Análisis de riesgos → enfoque por nivel | 1,00 | sáb 28/11 | ✅ Terminada | 1,00 | 1,00 | 0,00 |
| 1.1.2 | Criterios entrada/salida/suspensión y métricas | 1,17 | sáb 28/11 | ✅ Terminada | 2,00 | 1,17 | **+0,83 (+71 %)** |
| 1.1.3 | Revisión y cierre de plan.md | 1,00 | sáb 28/11 | ✅ Terminada | 1,00 | 1,00 | 0,00 |
| 2.2.1 ★ | Repo + Playwright + TS (estructura base) | 1,50 | sáb 28/11 | ⬜ No iniciada | 0,00 | 0,00 | — |
| 2.2.2 ★ | Pipeline GitHub Actions + Secrets | 2,50 | 28-29/11 | 🔄 En curso | 1,00 | 0,00 | — |
| 2.2.3 ★ | Prueba de humo en verde en CI | 1,50 | dom 29/11 | ⬜ No iniciada | 0,00 | 0,00 | — |
| 1.2.1 | Revisión del plan en E2 | 1,00 | dom 29/11 | ⬜ No iniciada | 0,00 | 0,00 | — |
| 2.1.1 → 4.2.1 | 14 paquetes de los tramos E3 y E4 | — | desde el 05/12 | ⬜ No iniciadas | 0,00 | 0,00 | — |
| | **Total** | | | | **5,00** | **3,17** | |

★ = ruta crítica (`wbs.md` §6)

### 2.2 Cálculo del valor ganado

**Datos de entrada**

- **BAC** = 86,18 h (suma de E de nivel 3, `wbs.md` §1)
- **PV** al cierre del sáb 28/11 = **5,00 h** (`metricas.md` §1: 1.1.1 + 1.1.2 + 1.1.3 + 2.2.1 + 0,33 h de 2.2.2 = 1,00 + 1,17 + 1,00 + 1,50 + 0,33)
- **EV** = 1.1.1 + 1.1.2 + 1.1.3 = 1,00 + 1,17 + 1,00 = **3,17 h**. 2.2.2 está en curso y suma 0 por la regla 0/100.
- **AC** = 1 + 2 + 1 + 1 (2.2.2 en curso) = **5,00 h**

**Indicadores**

| Indicador | Fórmula | Cálculo | Resultado |
|---|---|---|---|
| SV (variación del cronograma) | EV − PV | 3,17 − 5,00 | **−1,83 h** |
| CV (variación del costo) | EV − AC | 3,17 − 5,00 | **−1,83 h** |
| **SPI** | EV / PV | 3,17 / 5,00 | **0,63** |
| **CPI** | EV / AC | 3,17 / 5,00 | **0,63** |
| **EAC** (el desvío continúa) | BAC / CPI | 86,18 / 0,634 | **135,93 h** |
| **ETC** | EAC − AC | 135,93 − 5,00 | **130,93 h** |
| **VAC** | BAC − EAC | 86,18 − 135,93 | **−49,75 h** |
| EAC (desvío puntual) | AC + (BAC − EV) | 5,00 + (86,18 − 3,17) | 88,01 h |
| ETC (desvío puntual) | BAC − EV | 86,18 − 3,17 | 83,01 h |
| VAC (desvío puntual) | BAC − EAC | 86,18 − 88,01 | −1,83 h |

**Cómo leer los dos EAC.** El EAC con CPI multiplica el desvío de hoy por todo el proyecto, y hoy solo hay 3,17 h de EV (3,7 % del BAC). Es una base demasiado pequeña para proyectar. Además, el desvío viene casi entero de un paquete de documentación (1.1.2, +0,83 h), que no se parece a lo que falta (código, integración y pruebas). Por eso el escenario más realista hoy es el **desvío puntual (88,01 h)**, que cabe en las 100 h con 100 − 88,01 = 11,99 h de holgura. El EAC de 135,93 h queda como alerta y se confirma o descarta con la próxima medición.

### 2.3 Semáforo según `metricas.md`

| Métrica | Valor | Umbral | Estado | Motivo |
|---|---|---|---|---|
| MT-1 SPI | 0,63 · brecha = PV − EV = 1,83 h | 🔴 si la brecha supera la holgura de E2 (0,33 h) | 🔴 | 1,83 > 0,33 |
| MT-2 CPI | 0,63 | 🔴 si < 0,86, **con 2 mediciones seguidas** | 🟡 provisional | Es la 1.ª medición. Por debajo de 0,86, pero la regla exige confirmar |
| MT-3 Precisión del agente | — | — | No aplica | El agente (4.1) todavía no existe |
| MT-4 Cobertura de riesgos | — | — | No aplica | 6.1 todavía no empieza |

### 2.4 Lo que falta de E2

| Concepto | Cálculo | Horas |
|---|---|---|
| E pendiente de E2 | 9,67 − 3,17 | 6,50 h (2.2.1 1,50 + 2.2.2 2,50 + 2.2.3 1,50 + 1.2.1 1,00) |
| Capacidad que queda en el plan | dom 29/11 | 5,00 h |
| Déficit | 6,50 − 5,00 | **1,50 h** → se cubre con el martes 01/12 |

### 2.5 Observaciones técnicas

1. **2.2.2 empezó antes que 2.2.1.** El pipeline de CI necesita el repositorio con Playwright ya armado. Si la estructura base se hizo como parte de 2.2.2, conviene marcar 2.2.1 como terminada para que el EV lo refleje. Si no, el domingo hay que hacer 2.2.1 primero.
2. **1.1.2 costó 71 % más de lo estimado** (2,00 h contra 1,17 h). Los paquetes que quedan de documentación son 1.2.x, 7.1 y 7.2. Si en la próxima medición también se desvían, hay que reestimarlos (MT-2, estado 🟡).
3. **El repositorio en GitHub ya existe** (`Jhamir14sp/clarifyai-qa`, con milestones e issues). Eso adelanta parte de 2.2.1, pero el EV solo cuenta cuando el paquete se cierra completo.

---

## 3. Acciones

| # | Acción | Responsable | Fecha | Cómo se verifica |
|---|---|---|---|---|
| A1 | Cerrar la ruta crítica de E2 en orden: 2.2.1 → 2.2.2 → 2.2.3 (5,50 h, ya se invirtió 1 h en 2.2.2). La revisión 1.2.1 se pasa al martes 01/12 junto con lo que quede | Jhamir | dom 29/11 (resto: mar 01/12) | Prueba de humo en verde en GitHub Actions. Issue #2 cerrado |
| A2 | Registrar las horas por paquete de nivel 3 en `registro-horas.csv` y repetir la medición de SPI y CPI. Si el CPI sigue < 0,86, se confirma 🔴 y se reestima según `metricas.md` MT-2. Si sube ≥ 0,91, se descarta la alerta | Jhamir | dom 29/11 y mar 01/12 | Segunda medición registrada en este reporte (versión 1.1) |

## Historial de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 28/11/2026 | Primera medición de valor ganado con datos reales del 28/11 |
