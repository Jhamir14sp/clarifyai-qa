# WBS y estimación PERT – Proyecto QA de ClarifyAI

**Rol:** QA Manager · **Responsable:** Jhamir · **Versión:** 1.1 · **Fecha:** 28/11/2026
**Fuentes:** `alcance.md`, `riesgos.md`, `CLAUDE.md`, `estimacion.csv` (horas E con recortes, columna `E_rec`)

## 0. Supuestos generales

| # | Supuesto | Estado |
|---|---|---|
| SG-1 | La WBS cubre **todo el alcance** de `alcance.md`, incluida la construcción mínima de la web y los agentes, porque la misma persona hace el desarrollo y QA con las mismas 96 h | SUPUESTO |
| SG-2 | Capacidad según las horas por semana: 10 h × 11 fines de semana = **110 h nominales**. Para planificar se usa el escenario con festivos de `riesgos.md`: 110 − 20 (26-27 dic y 2-3 ene) + 10 (martes 29/12 y 05/01) = **100 h**. Las 96 h de la v1.0 no tienen origen confirmado y solo se usan como referencia en §4 y §7 | Confirmado (110 h) / SUPUESTO (festivos y martes de 5 h) |
| SG-3 | En CI, Azure DevOps y el LLM se simulan con JSON fijos (RP-04, `CLAUDE.md`) | Confirmado |
| SG-4 | Se usa una organización propia y gratuita de Azure DevOps con HU sintéticas (respuesta a RP-07) | SUPUESTO |
| SG-5 | Las horas son de trabajo efectivo de una persona con experiencia básica en Playwright + TS (RP-08) | SUPUESTO |
| SG-6 | Las 16 actividades son independientes entre sí, condición para sumar varianzas en PERT | SUPUESTO (simplificación) |
| SG-7 | Las horas de nivel 2 son **E_rec** de `estimacion.csv` (con los recortes de §4). Total = **86,17 h** | Confirmado (dato del CSV) |
| SG-8 | El reparto de E de nivel 2 entre sus paquetes de nivel 3 es **juicio experto**: no hay O/M/P por paquete de nivel 3. Cada reparto suma exactamente el E_rec de su actividad | SUPUESTO |
| SG-9 | Jornadas de 5 h los sábados y domingos. No se trabaja el 26-27 dic ni el 2-3 ene, y se recupera el martes 29/12 y el 05/01 (5 h cada uno) | SUPUESTO (de `riesgos.md`) |
| SG-10 | Dependencias entre actividades: las de la tabla de §6.1. Dentro de una actividad, sus paquetes de nivel 3 se hacen en orden | SUPUESTO |

## 1. WBS (3 niveles)

Horas = E_rec de `estimacion.csv` en nivel 2 y reparto SG-8 en nivel 3. ★ = actividad en la ruta crítica (§6).

```
ClarifyAI – Proyecto QA ...................................... 86,17 h
├── 1. Gestión y estrategia QA ................................. 7,17 h
│   ├── 1.1 Estrategia QA basada en riesgos ..................... 3,17 h
│   │   ├── 1.1.1 Análisis de riesgos → enfoque por nivel ....... 1,00 h
│   │   ├── 1.1.2 Criterios entrada/salida/suspensión y métricas  1,17 h
│   │   └── 1.1.3 Revisión y cierre de plan.md .................. 1,00 h
│   └── 1.2 Seguimiento por hito y ajuste del plan .............. 4,00 h
│       ├── 1.2.1 Revisión del plan en E2 ....................... 1,00 h
│       ├── 1.2.2 Revisión del plan en E3 ....................... 1,00 h
│       ├── 1.2.3 Revisión del plan en E4 ....................... 1,00 h
│       └── 1.2.4 Revisión del plan en Final .................... 1,00 h
├── 2. Entorno y datos de prueba ............................... 14,16 h
│   ├── 2.1 Organización Azure DevOps + HU sintéticas ........... 3,33 h
│   │   ├── 2.1.1 Organización y proyecto ADO gratuitos ......... 1,00 h
│   │   ├── 2.1.2 5 HU sintéticas + oráculo (hu-sinteticas.json)  1,33 h
│   │   └── 2.1.3 Carga de HU en ADO y verificación de campos ... 1,00 h
│   ├── 2.2 Repo Playwright + TS + GitHub Actions ★ ............. 5,50 h
│   │   ├── 2.2.1 Repo + Playwright + TS (estructura base) ...... 1,50 h
│   │   ├── 2.2.2 Pipeline GitHub Actions + Secrets ............. 2,50 h
│   │   └── 2.2.3 Prueba de humo en verde en CI ................. 1,50 h
│   └── 2.3 Mocks de Azure DevOps y del LLM ..................... 5,33 h
│       ├── 2.3.1 Mock API ADO (WIQL + workitems) ............... 2,33 h
│       ├── 2.3.2 Mock de respuestas del LLM (5 JSON) ........... 2,00 h
│       └── 2.3.3 Validación de mocks contra esquema ............ 1,00 h
├── 3. Web e integración con Azure DevOps ...................... 10,84 h
│   ├── 3.1 Conexión PAT + listado de proyectos/HU ★ ............ 7,67 h
│   │   ├── 3.1.1 Autenticación con PAT desde secreto ........... 2,00 h
│   │   ├── 3.1.2 Listado de proyectos .......................... 1,67 h
│   │   └── 3.1.3 HU por estado (sin "Ready for QA") + HTML→texto 4,00 h
│   └── 3.2 Panel de seguimiento por proyecto (recortado) ....... 3,17 h
│       ├── 3.2.1 Tabla estática por proyecto ................... 2,17 h
│       └── 3.2.2 Columnas "estado de claridad" y "PO respondió"  1,00 h
├── 4. Agente de evaluación de HU .............................. 11,67 h
│   ├── 4.1 Agente de evaluación (5 situaciones + preguntas) ★ .. 9,50 h
│   │   ├── 4.1.1 Prompt y esquema JSON de salida ............... 3,00 h
│   │   ├── 4.1.2 Detección de las 5 situaciones ................ 3,50 h
│   │   └── 4.1.3 Preguntas al PO con severidad ................. 3,00 h
│   └── 4.2 Registro de preguntas y respuesta del PO (recortado)  2,17 h
│       ├── 4.2.1 Persistencia de preguntas en JSON local ....... 1,17 h
│       └── 4.2.2 Marcar respuesta del PO ....................... 1,00 h
├── 5. Agente de propuesta de alcance de prueba ................. 7,67 h
│   └── 5.1 Agente de propuesta (G/W/T + casos base) ★ .......... 7,67 h
│       ├── 5.1.1 Criterios Given/When/Then con cita de origen .. 3,67 h
│       ├── 5.1.2 Casos base: feliz, negativos y límites ........ 3,00 h
│       └── 5.1.3 Etiqueta PROPUESTA; sin origen → pregunta ..... 1,00 h
├── 6. Diseño y ejecución de pruebas ........................... 25,50 h
│   ├── 6.1 Diseño de casos de los 5 flujos críticos ............ 5,17 h
│   │   ├── 6.1.1 Casos de los flujos 1–2 ....................... 2,17 h
│   │   ├── 6.1.2 Casos de los flujos 3–5 ....................... 2,00 h
│   │   └── 6.1.3 Matriz de trazabilidad con riesgos ............ 1,00 h
│   ├── 6.2 Automatización E2E/API con Playwright (recortado) ★ . 7,33 h
│   │   ├── 6.2.1 Pruebas unitarias (parseo, esquema) ........... 2,00 h
│   │   ├── 6.2.2 Pruebas API sobre el mock de ADO .............. 2,33 h
│   │   └── 6.2.3 E2E de los flujos 1–2 sobre mocks ............. 3,00 h
│   ├── 6.3 Evaluación del LLM contra el oráculo ................ 6,50 h
│   │   ├── 6.3.1 Script de evaluación contra el oráculo ........ 2,50 h
│   │   ├── 6.3.2 Corridas 5 HU × 3 y registro de M1 ............ 1,50 h
│   │   └── 6.3.3 Análisis de fallos e iteración del prompt ..... 2,50 h
│   └── 6.4 Ejecución, defectos y re-test ★ ..................... 6,50 h
│       ├── 6.4.1 Ciclo 1: ejecución + manual/exploratorias ..... 3,00 h
│       ├── 6.4.2 Registro de defectos .......................... 1,00 h
│       └── 6.4.3 Re-test y ciclo 2 ............................. 2,50 h
└── 7. Cierre .................................................. 9,17 h
    ├── 7.1 Informe final con métricas ★ ........................ 5,17 h
    │   ├── 7.1.1 Extracción de métricas M1–M5 .................. 1,67 h
    │   └── 7.1.2 Redacción del informe ......................... 3,50 h
    └── 7.2 Presentación y ensayo de la demo ★ .................. 4,00 h
        ├── 7.2.1 Diapositivas .................................. 2,50 h
        └── 7.2.2 Ensayo de la demo ............................. 1,50 h
```

Control de sumas (nivel 1): 7,17 + 14,16 + 10,84 + 11,67 + 7,67 + 25,50 + 9,17 = **86,18 h**. Es 0,01 h más que los **86,17 h** del CSV por el redondeo de cada E a 2 decimales.

## 2. Estimación de tres puntos por actividad

O = optimista · M = más probable · P = pesimista (horas)

| ID | Actividad | O | M | P | Supuesto principal de la estimación |
|---|---|---|---|---|---|
| 1.1 | Estrategia QA basada en riesgos | 2 | 3 | 5 | `riesgos.md` ya existe; solo falta completar `plan.md` (alcance, enfoque, criterios, métricas) |
| 1.2 | Seguimiento por hito y ajuste del plan | 2 | 4 | 6 | 4 revisiones (E2, E3, E4, Final) de ~1 h cada una |
| 2.1 | Org. Azure DevOps + HU sintéticas | 2 | 3 | 6 | Organización gratuita propia; 5 HU (una por situación) desde `hu-sinteticas.json`; P = si hay que cargarlas por API |
| 2.2 | Repo Playwright + TS + GitHub Actions | 3 | 5 | 10 | Plantilla estándar de Playwright; P = curva de aprendizaje de Actions y Secrets (RP-08) |
| 2.3 | Mocks de Azure DevOps y del LLM | 3 | 5 | 9 | Mock con `page.route` / servidor local con JSON fijos; un JSON por cada HU sintética |
| 3.1 | Conexión PAT + listado de proyectos/HU | 4 | 7 | 14 | API REST de Work Items (WIQL + `workitems`); P = diferencias de plantilla de proceso y HTML en los campos (RPR-04) |
| 3.2 | Panel de seguimiento por proyecto | 3 | 6 | 12 | Tabla simple con estado de claridad y "PO respondió sí/no"; sin gráficos |
| 4.1 | Agente de evaluación (5 situaciones + preguntas) | 5 | 9 | 16 | Un prompt con salida JSON estructurada, `temperature: 0`; P = varias iteraciones del prompt para alcanzar la precisión (RPR-01) |
| 4.2 | Registro de preguntas y respuesta del PO | 2 | 4 | 8 | Persistencia local (JSON o SQLite); P = si se escribe como comentario en Azure DevOps |
| 5.1 | Agente de propuesta (G/W/T + casos base) | 4 | 7 | 14 | Reutiliza la integración del 4.1; P = control de alucinaciones con cita de la frase de origen (RPR-02) |
| 6.1 | Diseño de casos de los 5 flujos críticos | 3 | 5 | 8 | ~20–25 casos con trazabilidad a riesgos; técnicas: partición, límites, tabla de decisión |
| 6.2 | Automatización E2E/API con Playwright | 6 | 10 | 18 | ~10–12 pruebas automatizadas sobre mocks; P = pruebas inestables o selectores frágiles |
| 6.3 | Evaluación del LLM contra el oráculo | 3 | 6 | 12 | 5 HU × N corridas, comparando clasificación y estructura (no texto exacto); P = rediseño del prompt |
| 6.4 | Ejecución, defectos y re-test | 3 | 6 | 12 | 2 ciclos de ejecución (E3 y E4); P = defectos bloqueantes que obligan a un 3.er ciclo |
| 7.1 | Informe final con métricas | 3 | 5 | 8 | Plantilla con 4–5 métricas de `plan.md`; datos ya extraídos del CI |
| 7.2 | Presentación y ensayo de la demo | 2 | 4 | 6 | ~10 diapositivas + 1 ensayo; demo sobre datos sintéticos |
| | **Suma** | **50** | **89** | **164** | |

## 3. Cálculo PERT

**Fórmulas**

- E = (O + 4M + P) / 6
- σ = (P − O) / 6
- σ² = (P − O)² / 36
- Total: E_total = Σ E · σ_total = √(Σ σ²), si las actividades son independientes (SG-6)
- Rango al 95 %: E_total ± 1,96 × σ_total

| ID | O + 4M + P | E (h) | P − O | σ (h) | σ² = (P − O)²/36 |
|---|---|---|---|---|---|
| 1.1 | 2 + 12 + 5 = 19 | 19/6 = 3,17 | 3 | 0,50 | 9/36 = 0,25 |
| 1.2 | 2 + 16 + 6 = 24 | 24/6 = 4,00 | 4 | 0,67 | 16/36 = 0,44 |
| 2.1 | 2 + 12 + 6 = 20 | 20/6 = 3,33 | 4 | 0,67 | 16/36 = 0,44 |
| 2.2 | 3 + 20 + 10 = 33 | 33/6 = 5,50 | 7 | 1,17 | 49/36 = 1,36 |
| 2.3 | 3 + 20 + 9 = 32 | 32/6 = 5,33 | 6 | 1,00 | 36/36 = 1,00 |
| 3.1 | 4 + 28 + 14 = 46 | 46/6 = 7,67 | 10 | 1,67 | 100/36 = 2,78 |
| 3.2 | 3 + 24 + 12 = 39 | 39/6 = 6,50 | 9 | 1,50 | 81/36 = 2,25 |
| 4.1 | 5 + 36 + 16 = 57 | 57/6 = 9,50 | 11 | 1,83 | 121/36 = 3,36 |
| 4.2 | 2 + 16 + 8 = 26 | 26/6 = 4,33 | 6 | 1,00 | 36/36 = 1,00 |
| 5.1 | 4 + 28 + 14 = 46 | 46/6 = 7,67 | 10 | 1,67 | 100/36 = 2,78 |
| 6.1 | 3 + 20 + 8 = 31 | 31/6 = 5,17 | 5 | 0,83 | 25/36 = 0,69 |
| 6.2 | 6 + 40 + 18 = 64 | 64/6 = 10,67 | 12 | 2,00 | 144/36 = 4,00 |
| 6.3 | 3 + 24 + 12 = 39 | 39/6 = 6,50 | 9 | 1,50 | 81/36 = 2,25 |
| 6.4 | 3 + 24 + 12 = 39 | 39/6 = 6,50 | 9 | 1,50 | 81/36 = 2,25 |
| 7.1 | 3 + 20 + 8 = 31 | 31/6 = 5,17 | 5 | 0,83 | 25/36 = 0,69 |
| 7.2 | 2 + 16 + 6 = 24 | 24/6 = 4,00 | 4 | 0,67 | 16/36 = 0,44 |
| **Total** | **570** | **570/6 = 95,00** | | | **936/36 = 26,00** |

**Total del proyecto**

- E_total = (ΣO + 4·ΣM + ΣP) / 6 = (50 + 4 × 89 + 164) / 6 = (50 + 356 + 164) / 6 = 570 / 6 = **95,00 h**
- σ_total = √26,00 = **5,10 h**
- Rango al 95 % = 95,00 ± 1,96 × 5,10 = 95,00 ± 9,99 → **85,0 h a 105,0 h**

Por subtotal (nivel 1):

| Paquete | E (h) | % del total |
|---|---|---|
| 1. Gestión y estrategia | 3,17 + 4,00 = 7,17 | 7,5 % |
| 2. Entorno y datos | 3,33 + 5,50 + 5,33 = 14,17 | 14,9 % |
| 3. Web e integración | 7,67 + 6,50 = 14,17 | 14,9 % |
| 4. Agente de evaluación | 9,50 + 4,33 = 13,83 | 14,6 % |
| 5. Agente de propuesta | 7,67 | 8,1 % |
| 6. Diseño y ejecución de pruebas | 5,17 + 10,67 + 6,50 + 6,50 = 28,83 | 30,3 % |
| 7. Cierre | 5,17 + 4,00 = 9,17 | 9,6 % |
| **Total** | **95,00** | **100 %** (redondeo) |

## 4. Comparación con la capacidad (96 h)

> Análisis de la v1.0 con las 96 h sin origen confirmado. De aquí salen los recortes que usa `estimacion.csv` (columnas `_rec`). La holgura vigente, calculada con las horas por semana, está en §7.

| Indicador | Cálculo | Resultado |
|---|---|---|
| Holgura sobre E | 96 − 95,00 | **+1,00 h** (1 % de la capacidad) |
| Probabilidad de terminar en ≤ 96 h | z = (96 − 95,00) / 5,10 = 0,20 → Φ(0,20) | **≈ 58 %** |
| Extremo superior al 95 % | 105,0 h | Excede en 105,0 − 96 = **9,0 h** |

**Conclusión:** en valor esperado el alcance **cabe justo**, pero solo hay un 58 % de probabilidad de terminar dentro de las 96 h. Con un 95 % de confianza se necesitan hasta 105 h. Además, un solo fin de semana perdido (10 h, RP-06) sin recuperar deja el proyecto fuera de capacidad. **No alcanza con margen. Hay que recortar alrededor de 9 h.**

### Propuesta de recorte

El criterio es no tocar el núcleo de valor (flujos 1–4 y la evaluación del LLM contra el oráculo, 6.3) y recortar lo que tiene un sustituto más barato.

| ID | Recorte | O/M/P antes → después | E antes → después | Ahorro E |
|---|---|---|---|---|
| 3.2 | Panel como tabla estática por proyecto, sin filtros ni actualización en vivo | 3/6/12 → 2/3/5 | 6,50 → (2 + 12 + 5)/6 = 3,17 | 3,33 h |
| 6.2 | Automatizar solo los flujos 1–2 y la API con mocks; el panel (flujo 5) se prueba en manual | 6/10/18 → 4/7/12 | 10,67 → (4 + 28 + 12)/6 = 7,33 | 3,33 h |
| 4.2 | Guardar las respuestas del PO en un JSON local en lugar de comentarios en Azure DevOps (escribir en ADO pasa a la lista post-proyecto, RP-03) | 2/4/8 → 1/2/4 | 4,33 → (1 + 8 + 4)/6 = 2,17 | 2,17 h |
| | **Total ahorro** | | | **8,83 h** |

**Recalculo con los recortes**

- ΣO = 50 − 1 − 2 − 1 = 46 · ΣM = 89 − 3 − 3 − 2 = 81 · ΣP = 164 − 7 − 6 − 4 = 147
- E_total = (46 + 4 × 81 + 147) / 6 = (46 + 324 + 147) / 6 = 517 / 6 = **86,17 h**
- Σσ² × 36 = 936 − 81 + 9 (3.2: 9² → 3²) − 144 + 64 (6.2: 12² → 8²) − 36 + 9 (4.2: 6² → 3²) = **757** → σ² = 757 / 36 = 21,03
- σ_total = √21,03 = **4,59 h**
- Rango al 95 % = 86,17 ± 1,96 × 4,59 = 86,17 ± 8,99 → **77,2 h a 95,2 h** ✅ (≤ 96 h)
- Holgura sobre E: 96 − 86,17 = **9,83 h**, casi un fin de semana de colchón (RP-06)

**Recortes adicionales**, solo si se pierde un fin de semana:

| Prioridad | Recorte | Ahorro E aprox. |
|---|---|---|
| 1 | 7.2: presentación derivada directamente del informe (7.1), sin ensayo aparte | ~1,5 h |
| 2 | 6.4: un solo ciclo de ejecución completo + re-test solo de defectos Bloqueantes | ~2 h |
| 3 | 5.1: casos base solo de camino feliz y negativos (límites pasa a post-proyecto) | ~2 h |

> Las cifras de esta tabla son aproximadas y no están calculadas con PERT. Se recalculan si se aplican.

## 5. Cronograma de nivel 3 por hito

**Cómo se calcula.** Las jornadas son de 5 h (SG-9) y los paquetes se encadenan en serie, porque hay una sola persona. Cada tramo termina antes de su hito: los hitos caen en viernes y solo cuentan los fines de semana anteriores. Lo que sobra en un tramo no pasa al siguiente. "Inicio" y "Fin" indican el día en que cae la primera y la última hora del paquete. La actividad 1.2 se reparte en 1 h al final de cada tramo.

**Capacidad por tramo** (de `riesgos.md`, escenario con festivos):

| Tramo | Jornadas de 5 h | Cálculo | Capacidad |
|---|---|---|---|
| Hoy → E2 (vie 04/12) | sáb 28/11, dom 29/11 | 2 × 5 | **10 h** |
| E2 → E3 (vie 18/12) | 05/12, 06/12, 12/12, 13/12 | 4 × 5 | **20 h** |
| E3 → E4 (vie 22/01) | 19/12, 20/12, mar 29/12, mar 05/01, 09/01, 10/01, 16/01, 17/01 | 8 × 5 | **40 h** |
| E4 → Final (sáb 13/02) | 23/01, 24/01, 30/01, 31/01, 06/02, 07/02 | 6 × 5 | **30 h** |
| **Total** | **20 jornadas** | 20 × 5 | **100 h** |

### 5.1 Tramo E2 – entrega vie 04/12

| ID | Paquete de nivel 3 | E (h) | Inicio | Fin | RC |
|---|---|---|---|---|---|
| 1.1.1 | Análisis de riesgos → enfoque por nivel | 1,00 | sáb 28/11 | sáb 28/11 | |
| 1.1.2 | Criterios de entrada/salida/suspensión y métricas | 1,17 | sáb 28/11 | sáb 28/11 | |
| 1.1.3 | Revisión y cierre de plan.md | 1,00 | sáb 28/11 | sáb 28/11 | |
| 2.2.1 | Repo + Playwright + TS (estructura base) | 1,50 | sáb 28/11 | sáb 28/11 | ★ |
| 2.2.2 | Pipeline GitHub Actions + Secrets | 2,50 | sáb 28/11 | dom 29/11 | ★ |
| 2.2.3 | Prueba de humo en verde en CI | 1,50 | dom 29/11 | dom 29/11 | ★ |
| 1.2.1 | Revisión del plan en E2 | 1,00 | dom 29/11 | dom 29/11 | |
| | **Total del tramo** | 3,17 + 5,50 + 1,00 = **9,67** | | | |

### 5.2 Tramo E3 – entrega vie 18/12

| ID | Paquete de nivel 3 | E (h) | Inicio | Fin | RC |
|---|---|---|---|---|---|
| 2.1.1 | Organización y proyecto ADO gratuitos | 1,00 | sáb 05/12 | sáb 05/12 | |
| 2.1.2 | 5 HU sintéticas + oráculo | 1,33 | sáb 05/12 | sáb 05/12 | |
| 2.1.3 | Carga de HU en ADO y verificación de campos | 1,00 | sáb 05/12 | sáb 05/12 | |
| 2.3.1 | Mock API ADO (WIQL + workitems) | 2,33 | sáb 05/12 | dom 06/12 | |
| 2.3.2 | Mock de respuestas del LLM (5 JSON) | 2,00 | dom 06/12 | dom 06/12 | |
| 2.3.3 | Validación de mocks contra esquema | 1,00 | dom 06/12 | dom 06/12 | |
| 3.1.1 | Autenticación con PAT desde secreto | 2,00 | dom 06/12 | sáb 12/12 | ★ |
| 3.1.2 | Listado de proyectos | 1,67 | sáb 12/12 | sáb 12/12 | ★ |
| 3.1.3 | HU por estado (sin "Ready for QA") + HTML→texto | 4,00 | sáb 12/12 | dom 13/12 | ★ |
| 1.2.2 | Revisión del plan en E3 | 1,00 | dom 13/12 | dom 13/12 | |
| | **Total del tramo** | 3,33 + 5,33 + 7,67 + 1,00 = **17,33** | | | |

### 5.3 Tramo E4 – entrega vie 22/01

| ID | Paquete de nivel 3 | E (h) | Inicio | Fin | RC |
|---|---|---|---|---|---|
| 4.1.1 | Prompt y esquema JSON de salida | 3,00 | sáb 19/12 | sáb 19/12 | ★ |
| 4.1.2 | Detección de las 5 situaciones | 3,50 | sáb 19/12 | dom 20/12 | ★ |
| 4.1.3 | Preguntas al PO con severidad | 3,00 | dom 20/12 | dom 20/12 | ★ |
| 4.2.1 | Persistencia de preguntas en JSON local | 1,17 | dom 20/12 | mar 29/12 | |
| 4.2.2 | Marcar respuesta del PO | 1,00 | mar 29/12 | mar 29/12 | |
| 5.1.1 | Criterios G/W/T con cita de origen | 3,67 | mar 29/12 | mar 05/01 | ★ |
| 5.1.2 | Casos base: feliz, negativos y límites | 3,00 | mar 05/01 | mar 05/01 | ★ |
| 5.1.3 | Etiqueta PROPUESTA; sin origen → pregunta | 1,00 | mar 05/01 | mar 05/01 | ★ |
| 3.2.1 | Tabla estática por proyecto | 2,17 | mar 05/01 | sáb 09/01 | |
| 3.2.2 | Columnas "estado de claridad" y "PO respondió" | 1,00 | sáb 09/01 | sáb 09/01 | |
| 6.1.1 | Casos de los flujos 1–2 | 2,17 | sáb 09/01 | sáb 09/01 | |
| 6.1.2 | Casos de los flujos 3–5 | 2,00 | sáb 09/01 | dom 10/01 | |
| 6.1.3 | Matriz de trazabilidad con riesgos | 1,00 | dom 10/01 | dom 10/01 | |
| 6.2.1 | Pruebas unitarias (parseo, esquema) | 2,00 | dom 10/01 | dom 10/01 | ★ |
| 6.2.2 | Pruebas API sobre el mock de ADO | 2,33 | dom 10/01 | sáb 16/01 | ★ |
| 6.2.3 | E2E de los flujos 1–2 sobre mocks | 3,00 | sáb 16/01 | dom 17/01 | ★ |
| 1.2.3 | Revisión del plan en E4 | 1,00 | dom 17/01 | dom 17/01 | |
| | **Total del tramo** | 9,50 + 2,17 + 7,67 + 3,17 + 5,17 + 7,33 + 1,00 = **36,01** | | | |

### 5.4 Tramo Final – entrega sáb 13/02

| ID | Paquete de nivel 3 | E (h) | Inicio | Fin | RC |
|---|---|---|---|---|---|
| 6.3.1 | Script de evaluación contra el oráculo | 2,50 | sáb 23/01 | sáb 23/01 | |
| 6.3.2 | Corridas 5 HU × 3 y registro de M1 | 1,50 | sáb 23/01 | sáb 23/01 | |
| 6.3.3 | Análisis de fallos e iteración del prompt | 2,50 | sáb 23/01 | dom 24/01 | |
| 6.4.1 | Ciclo 1: ejecución + manual/exploratorias | 3,00 | dom 24/01 | dom 24/01 | ★ |
| 6.4.2 | Registro de defectos | 1,00 | dom 24/01 | sáb 30/01 | ★ |
| 6.4.3 | Re-test y ciclo 2 | 2,50 | sáb 30/01 | sáb 30/01 | ★ |
| 7.1.1 | Extracción de métricas M1–M5 | 1,67 | sáb 30/01 | sáb 30/01 | ★ |
| 7.1.2 | Redacción del informe | 3,50 | sáb 30/01 | dom 31/01 | ★ |
| 7.2.1 | Diapositivas | 2,50 | dom 31/01 | sáb 06/02 | ★ |
| 7.2.2 | Ensayo de la demo | 1,50 | sáb 06/02 | sáb 06/02 | ★ |
| 1.2.4 | Revisión del plan en Final | 1,00 | sáb 06/02 | sáb 06/02 | |
| | **Total del tramo** | 6,50 + 6,50 + 5,17 + 4,00 + 1,00 = **23,17** | | | |

El trabajo planificado termina el **sáb 06/02**. Quedan libres 1,83 h ese día y el dom 07/02 completo, que es el colchón que pide RP-06.

## 6. Ruta crítica

### 6.1 Red de dependencias y cálculo CPM

Es un cálculo CPM en horas de trabajo con pasada hacia adelante y hacia atrás. Supone recursos ilimitados para mostrar la cadena lógica más larga. La actividad 1.2 es de nivel de esfuerzo, repartida en los 4 tramos, y queda fuera de la red.

- ES = máx(EF de las predecesoras) · EF = ES + E
- LF = mín(LS de las sucesoras) · LS = LF − E
- Holgura total = LS − ES. La actividad es crítica si su holgura es 0.

| ID | Actividad | E (h) | Predecesoras (SUPUESTO) | ES | EF | LS | LF | Holgura | Crítica |
|---|---|---|---|---|---|---|---|---|---|
| 1.1 | Estrategia QA | 3,17 | — | 0,00 | 3,17 | 22,00 | 25,17 | 22,00 | |
| 2.1 | ADO + HU sintéticas | 3,33 | — | 0,00 | 3,33 | 2,17 | 5,50 | 2,17 | |
| 2.2 | Repo + CI | 5,50 | — | 0,00 | 5,50 | 0,00 | 5,50 | **0,00** | ★ |
| 2.3 | Mocks | 5,33 | 2.1, 2.2 | 5,50 | 10,83 | 25,01 | 30,34 | 19,51 | |
| 3.1 | Conexión + listado | 7,67 | 2.1, 2.2 | 5,50 | 13,17 | 5,50 | 13,17 | **0,00** | ★ |
| 4.1 | Agente de evaluación | 9,50 | 3.1 | 13,17 | 22,67 | 13,17 | 22,67 | **0,00** | ★ |
| 4.2 | Registro del PO | 2,17 | 4.1 | 22,67 | 24,84 | 28,17 | 30,34 | 5,50 | |
| 5.1 | Agente de propuesta | 7,67 | 4.1 | 22,67 | 30,34 | 22,67 | 30,34 | **0,00** | ★ |
| 3.2 | Panel | 3,17 | 3.1, 4.2 | 24,84 | 28,01 | 34,50 | 37,67 | 9,66 | |
| 6.1 | Diseño de casos | 5,17 | 1.1, 2.1 | 3,33 | 8,50 | 25,17 | 30,34 | 21,84 | |
| 6.2 | Automatización | 7,33 | 2.3, 4.2, 5.1, 6.1 | 30,34 | 37,67 | 30,34 | 37,67 | **0,00** | ★ |
| 6.3 | Evaluación del LLM | 6,50 | 4.1, 6.1 | 22,67 | 29,17 | 31,17 | 37,67 | 8,50 | |
| 6.4 | Ejecución y re-test | 6,50 | 3.2, 6.2, 6.3 | 37,67 | 44,17 | 37,67 | 44,17 | **0,00** | ★ |
| 7.1 | Informe final | 5,17 | 6.4 | 44,17 | 49,34 | 44,17 | 49,34 | **0,00** | ★ |
| 7.2 | Presentación y demo | 4,00 | 7.1 | 49,34 | 53,34 | 49,34 | 53,34 | **0,00** | ★ |

**Ruta crítica:** 2.2 → 3.1 → 4.1 → 5.1 → 6.2 → 6.4 → 7.1 → 7.2

- Duración = 5,50 + 7,67 + 9,50 + 7,67 + 7,33 + 6,50 + 5,17 + 4,00 = **53,34 h**
- Varianza (σ²_rec del CSV) = 1,36 + 2,78 + 3,36 + 2,78 + 1,78 + 2,25 + 0,69 + 0,44 = 15,44 → σ_RC = √15,44 = **3,93 h**
- La ruta crítica acumula 15,44 / 21,03 = **73 %** de la varianza del proyecto. Ahí está la incertidumbre que hay que vigilar.

### 6.2 Qué significa con una sola persona

Con un solo recurso, las actividades no se hacen en paralelo y la duración real es la **suma de todas**: 86,17 h, no los 53,34 h de la ruta crítica. Por eso:

1. **Cualquier** atraso, crítico o no, consume la holgura de capacidad (§7). La holgura de la red de §6.1 no es tiempo libre: solo indica cuánto se puede **reordenar** una actividad sin bloquear la cadena crítica. Por ejemplo, 6.1 (21,84 h de holgura) puede pasar al tramo E3 si sobra tiempo, y 2.3 (19,51 h) puede esperar hasta antes de 6.2.
2. Las actividades críticas son las que **bloquean** a las siguientes. Si 3.1 se atrasa, no se puede empezar 4.1, 5.1 ni 6.2. Por eso van primero dentro de cada tramo y se les dedican las jornadas completas.
3. Las 3 actividades críticas con mayor σ_rec (4.1: 1,83 · 3.1 y 5.1: 1,67) concentran el riesgo técnico: RP-08 (curva de aprendizaje), RPR-01 y RPR-02 (calidad del LLM).

## 7. Holgura frente a la capacidad

### 7.1 Total del proyecto

| Capacidad | Cálculo | Holgura sobre E (86,17 h) | % de la capacidad | P(terminar ≤ capacidad) con σ = 4,59 |
|---|---|---|---|---|
| **100 h** (planificación, con festivos) | 100 − 86,17 | **13,83 h** | 13,83 / 100 = 13,8 % | z = 13,83 / 4,59 = 3,01 → **≈ 99,9 %** |
| 110 h (nominal, 10 h × 11) | 110 − 86,17 | 23,83 h | 23,83 / 110 = 21,7 % | z = 23,83 / 4,59 = 5,19 → ≈ 100 % |
| 96 h (referencia v1.0, sin origen) | 96 − 86,17 | 9,83 h | 9,83 / 96 = 10,2 % | z = 9,83 / 4,59 = 2,14 → ≈ 98,4 % |

Con el extremo superior al 95 % (95,2 h, §4) y capacidad de 100 h: 100 − 95,2 = **4,8 h** de holgura. Es menos que una jornada.

### 7.2 Por tramo (la holgura no se traslada de un tramo a otro)

| Hito | Fecha | E planificado (h) | Capacidad (h) | Holgura (h) | % del tramo | Lectura |
|---|---|---|---|---|---|---|
| E2 | 04/12 | 9,67 | 10 | 10 − 9,67 = **0,33** | 3,3 % | **Crítico**: 2.2 está en la ruta crítica y no hay margen. Si se excede, se usa el martes 01/12 (RP-02) |
| E3 | 18/12 | 17,33 | 20 | 20 − 17,33 = **2,67** | 13,4 % | Ajustado: cubre un desvío de 3.1 hasta su σ (1,67 h), pero no 2σ (3,34 h) |
| E4 | 22/01 | 36,01 | 40 | 40 − 36,01 = **3,99** | 10,0 % | Ajustado: 3 actividades críticas (4.1, 5.1, 6.2 = 24,50 h) y depende de los martes 29/12 y 05/01 |
| Final | 13/02 | 23,17 | 30 | 30 − 23,17 = **6,83** | 22,8 % | Cómodo: incluye el colchón del 06-07/02 |
| **Total** | | **86,18** | **100** | **13,82** | 13,8 % | (86,18 vs 86,17 por redondeo) |

**Conclusión.** Con las horas por semana, el alcance recortado **cabe con 13,83 h de holgura (13,8 %)** sobre 100 h. Pero la holgura está concentrada al final (6,83 h en el tramo Final) y es mínima al inicio (0,33 h en E2). El punto débil es la cadena crítica 2.2 → 3.1 → 4.1 → 5.1: si se pierde un fin de semana (−10 h, RP-06) y solo se recupera un martes (+5 h), el tramo queda en negativo: E3 con 2,67 − 5 = **−2,33 h** y E4 con 3,99 − 5 = **−1,01 h**. En ese caso hay que aplicar el recorte adicional de prioridad 3 de §4 (5.1 sin casos límite, ~2 h) o adelantar 6.1 al tramo E3 aprovechando sus 2,67 h de holgura.

## 8. Información que necesito para afinar la estimación

| # | Pregunta | Qué afina | Actividades |
|---|---|---|---|
| 1 | ¿De dónde salen las 96 h (110 en `CLAUDE.md`, 100 en el escenario con festivos)? ¿Ya se descontaron horas consumidas? | La capacidad de referencia | Todas |
| 2 | ¿El curso evalúa solo las actividades de QA o también la construcción de la web y los agentes? | Si los paquetes 3–5 (35,7 h) entran o salen del cómputo | 3.x, 4.x, 5.1 |
| 3 | Rúbrica de E2, E3, E4 y Final | Qué entregable exige cada hito y el nivel de detalle del informe | 1.2, 7.1, 7.2 |
| 4 | Experiencia previa con Playwright, TypeScript y la API de Azure DevOps (RP-08) | Reduce o amplía P en 2.2, 3.1 y 6.2 | 2.2, 3.1, 6.2 |
| 5 | Plantilla de proceso (Agile, Scrum, Basic, personalizada) y si los criterios vienen en HTML (RPR-04) | Complejidad del parseo | 3.1, 2.1 |
| 6 | Umbral de precisión aceptable frente al oráculo y número de corridas por HU | Esfuerzo de iteración del prompt | 4.1, 6.3 |
| 7 | ¿Bastan 5 HU sintéticas o se necesitan variantes (HTML, campos vacíos, textos largos)? | Volumen de datos y de casos | 2.1, 6.1, 6.3 |
| 8 | ¿La web debe estar desplegada (URL pública) o basta con ejecutarla en local para la demo? | Esfuerzo de despliegue, que hoy no está en la WBS | 2.2, 7.2 |
| 9 | ¿El panel necesita persistencia entre sesiones y autenticación de usuarios? | Alcance real del 3.2 y del 4.2 | 3.2, 4.2 |
| 10 | Horas reales registradas en E1 y en el fin de semana 28-29/11 | Calibrar O/M/P con datos propios en lugar de juicio experto | Todas |

## Historial de cambios

| Versión | Fecha | Cambio |
|---|---|---|
| 1.0 | 28/11/2026 | WBS inicial: 7 paquetes, 16 actividades, PERT y propuesta de recorte |
| 1.1 | 28/11/2026 | WBS a nivel 3 con E_rec de `estimacion.csv`, cronograma por hito con 10 h/semana, ruta crítica (CPM) y holgura frente a 100/110 h |
