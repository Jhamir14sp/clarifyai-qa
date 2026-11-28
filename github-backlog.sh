#!/usr/bin/env bash
# =============================================================================
# github-backlog.sh – Crea en GitHub los milestones E1–E4 y Final, las etiquetas
# de la WBS y un issue por actividad de nivel 2 (16) con su estimación E_rec.
#
# Fuente: wbs.md v1.1 (§1 WBS, §5 cronograma, §6.1 CPM) y estimacion.csv (_rec).
# Uso (Git Bash):   bash github-backlog.sh usuario/repo
# Requisitos:       gh autenticado (gh auth login) con permiso de escritura.
# Ejecutar UNA sola vez: si se repite, falla al crear milestones o etiquetas
# duplicados y se detiene antes de duplicar issues.
#
# Decisión pendiente de confirmar: 1.2 (Seguimiento) abarca los 4 tramos y se
# asigna al milestone Final, con una revisión por hito en el checklist.
# =============================================================================
set -euo pipefail

REPO="${1:-}"
if [[ -z "$REPO" || "$REPO" != */* ]]; then
  echo "Uso: bash $0 usuario/repo" >&2
  exit 1
fi

echo ">> Comprobando autenticación y acceso a $REPO"
gh auth status
gh repo view "$REPO" --json nameWithOwner --jq .nameWithOwner

# -----------------------------------------------------------------------------
# 1. Milestones
# -----------------------------------------------------------------------------
echo ">> Creando milestones"
gh api -X POST "repos/$REPO/milestones" -f title="E1" -f due_on="2026-11-23T23:59:59Z" \
  -f description="Ficha del proyecto. Estado pendiente de confirmar. Sin actividades de la WBS." >/dev/null
gh api -X POST "repos/$REPO/milestones" -f title="E2" -f due_on="2026-12-04T23:59:59Z" \
  -f description="Tramo E2: 1.1, 2.2 (+1.2.1). E = 9,67 h / capacidad 10 h / holgura 0,33 h" >/dev/null
gh api -X POST "repos/$REPO/milestones" -f title="E3" -f due_on="2026-12-18T23:59:59Z" \
  -f description="Tramo E3: 2.1, 2.3, 3.1 (+1.2.2). E = 17,33 h / capacidad 20 h / holgura 2,67 h" >/dev/null
gh api -X POST "repos/$REPO/milestones" -f title="E4" -f due_on="2027-01-22T23:59:59Z" \
  -f description="Tramo E4: 4.1, 4.2, 5.1, 3.2, 6.1, 6.2 (+1.2.3). E = 36,01 h / capacidad 40 h / holgura 3,99 h" >/dev/null
gh api -X POST "repos/$REPO/milestones" -f title="Final" -f due_on="2027-02-13T23:59:59Z" \
  -f description="Tramo Final: 6.3, 6.4, 7.1, 7.2 (+1.2.4). E = 23,17 h / capacidad 30 h / holgura 6,83 h" >/dev/null

# -----------------------------------------------------------------------------
# 2. Etiquetas
# -----------------------------------------------------------------------------
echo ">> Creando etiquetas"
gh label create "wbs:1-gestion"    -R "$REPO" --color 5319e7 --description "1. Gestión y estrategia QA"
gh label create "wbs:2-entorno"    -R "$REPO" --color 1d76db --description "2. Entorno y datos de prueba"
gh label create "wbs:3-web-ado"    -R "$REPO" --color 0e8a16 --description "3. Web e integración con Azure DevOps"
gh label create "wbs:4-evaluacion" -R "$REPO" --color fbca04 --description "4. Agente de evaluación de HU"
gh label create "wbs:5-propuesta"  -R "$REPO" --color c5def5 --description "5. Agente de propuesta de alcance de prueba"
gh label create "wbs:6-pruebas"    -R "$REPO" --color d93f0b --description "6. Diseño y ejecución de pruebas"
gh label create "wbs:7-cierre"     -R "$REPO" --color 006b75 --description "7. Cierre"
gh label create "ruta-critica"     -R "$REPO" --color b60205 --description "Actividad en la ruta crítica (wbs.md §6)"

# -----------------------------------------------------------------------------
# 3. Issues (16)
# -----------------------------------------------------------------------------
echo ">> Creando issues"

# ---------- Milestone E2 ----------
gh issue create -R "$REPO" --milestone "E2" --label "wbs:1-gestion" \
  --title "1.1 Estrategia QA basada en riesgos · E = 3,17 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 2 · M 3 · P 5 → **E = 3,17 h** · σ = 0,50 h
**Predecesoras:** — · **Holgura CPM:** 22,00 h

**Subtareas (nivel 3)**
- [ ] 1.1.1 Análisis de riesgos → enfoque por nivel · 1,00 h · sáb 28/11
- [ ] 1.1.2 Criterios de entrada/salida/suspensión y métricas · 1,17 h · sáb 28/11
- [ ] 1.1.3 Revisión y cierre de plan.md · 1,00 h · sáb 28/11

Fuente: wbs.md v1.1 §1, §5.1, §6.1
EOF

gh issue create -R "$REPO" --milestone "E2" --label "wbs:2-entorno,ruta-critica" \
  --title "2.2 Repo Playwright + TS + GitHub Actions · E = 5,50 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 3 · M 5 · P 10 → **E = 5,50 h** · σ = 1,17 h
**Predecesoras:** — · **Holgura CPM:** 0,00 h ★ ruta crítica

**Subtareas (nivel 3)**
- [ ] 2.2.1 Repo + Playwright + TS (estructura base) · 1,50 h · sáb 28/11
- [ ] 2.2.2 Pipeline GitHub Actions + Secrets · 2,50 h · sáb 28/11 → dom 29/11
- [ ] 2.2.3 Prueba de humo en verde en CI · 1,50 h · dom 29/11

Fuente: wbs.md v1.1 §1, §5.1, §6.1
EOF

# ---------- Milestone E3 ----------
gh issue create -R "$REPO" --milestone "E3" --label "wbs:2-entorno" \
  --title "2.1 Organización Azure DevOps + HU sintéticas · E = 3,33 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 2 · M 3 · P 6 → **E = 3,33 h** · σ = 0,67 h
**Predecesoras:** — · **Holgura CPM:** 2,17 h

**Subtareas (nivel 3)**
- [ ] 2.1.1 Organización y proyecto ADO gratuitos · 1,00 h · sáb 05/12
- [ ] 2.1.2 5 HU sintéticas + oráculo en proyecto/datos/hu-sinteticas.json · 1,33 h · sáb 05/12
- [ ] 2.1.3 Carga de HU en ADO y verificación de campos · 1,00 h · sáb 05/12

Solo datos sintéticos (dominio "TiendaDemo"). Fuente: wbs.md v1.1 §1, §5.2, §6.1
EOF

gh issue create -R "$REPO" --milestone "E3" --label "wbs:2-entorno" \
  --title "2.3 Mocks de Azure DevOps y del LLM · E = 5,33 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 3 · M 5 · P 9 → **E = 5,33 h** · σ = 1,00 h
**Predecesoras:** 2.1, 2.2 · **Holgura CPM:** 19,51 h

**Subtareas (nivel 3)**
- [ ] 2.3.1 Mock API ADO (WIQL + workitems) · 2,33 h · sáb 05/12 → dom 06/12
- [ ] 2.3.2 Mock de respuestas del LLM (5 JSON) · 2,00 h · dom 06/12
- [ ] 2.3.3 Validación de mocks contra esquema · 1,00 h · dom 06/12

Fuente: wbs.md v1.1 §1, §5.2, §6.1
EOF

gh issue create -R "$REPO" --milestone "E3" --label "wbs:3-web-ado,ruta-critica" \
  --title "3.1 Conexión PAT + listado de proyectos/HU · E = 7,67 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 4 · M 7 · P 14 → **E = 7,67 h** · σ = 1,67 h
**Predecesoras:** 2.1, 2.2 · **Holgura CPM:** 0,00 h ★ ruta crítica

**Subtareas (nivel 3)**
- [ ] 3.1.1 Autenticación con PAT desde secreto (nunca en el código) · 2,00 h · dom 06/12 → sáb 12/12
- [ ] 3.1.2 Listado de proyectos · 1,67 h · sáb 12/12
- [ ] 3.1.3 HU por estado (excluye "Ready for QA") + HTML→texto · 4,00 h · sáb 12/12 → dom 13/12

Fuente: wbs.md v1.1 §1, §5.2, §6.1
EOF

# ---------- Milestone E4 ----------
gh issue create -R "$REPO" --milestone "E4" --label "wbs:4-evaluacion,ruta-critica" \
  --title "4.1 Agente de evaluación (5 situaciones + preguntas) · E = 9,50 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 5 · M 9 · P 16 → **E = 9,50 h** · σ = 1,83 h
**Predecesoras:** 3.1 · **Holgura CPM:** 0,00 h ★ ruta crítica

**Subtareas (nivel 3)**
- [ ] 4.1.1 Prompt y esquema JSON de salida · 3,00 h · sáb 19/12
- [ ] 4.1.2 Detección de las 5 situaciones · 3,50 h · sáb 19/12 → dom 20/12
- [ ] 4.1.3 Preguntas al PO con severidad (Bloqueante/Mayor/Menor) · 3,00 h · dom 20/12

Fuente: wbs.md v1.1 §1, §5.3, §6.1
EOF

gh issue create -R "$REPO" --milestone "E4" --label "wbs:4-evaluacion" \
  --title "4.2 Registro de preguntas y respuesta del PO · E = 2,17 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 1 · M 2 · P 4 → **E = 2,17 h** · σ = 0,50 h (recortado)
**Predecesoras:** 4.1 · **Holgura CPM:** 5,50 h

**Subtareas (nivel 3)**
- [ ] 4.2.1 Persistencia de preguntas en JSON local · 1,17 h · dom 20/12 → mar 29/12
- [ ] 4.2.2 Marcar respuesta del PO · 1,00 h · mar 29/12

Fuente: wbs.md v1.1 §1, §4 (recorte), §5.3, §6.1
EOF

gh issue create -R "$REPO" --milestone "E4" --label "wbs:5-propuesta,ruta-critica" \
  --title "5.1 Agente de propuesta (G/W/T + casos base) · E = 7,67 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 4 · M 7 · P 14 → **E = 7,67 h** · σ = 1,67 h
**Predecesoras:** 4.1 · **Holgura CPM:** 0,00 h ★ ruta crítica

**Subtareas (nivel 3)**
- [ ] 5.1.1 Criterios Given/When/Then con cita de origen · 3,67 h · mar 29/12 → mar 05/01
- [ ] 5.1.2 Casos base: feliz, negativos y límites · 3,00 h · mar 05/01
- [ ] 5.1.3 Etiqueta PROPUESTA; sin origen → pregunta · 1,00 h · mar 05/01

Fuente: wbs.md v1.1 §1, §5.3, §6.1
EOF

gh issue create -R "$REPO" --milestone "E4" --label "wbs:3-web-ado" \
  --title "3.2 Panel de seguimiento por proyecto · E = 3,17 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 2 · M 3 · P 5 → **E = 3,17 h** · σ = 0,50 h (recortado)
**Predecesoras:** 3.1, 4.2 · **Holgura CPM:** 9,66 h

**Subtareas (nivel 3)**
- [ ] 3.2.1 Tabla estática por proyecto · 2,17 h · mar 05/01 → sáb 09/01
- [ ] 3.2.2 Columnas "estado de claridad" y "PO respondió" · 1,00 h · sáb 09/01

Fuente: wbs.md v1.1 §1, §4 (recorte), §5.3, §6.1
EOF

gh issue create -R "$REPO" --milestone "E4" --label "wbs:6-pruebas" \
  --title "6.1 Diseño de casos de los 5 flujos críticos · E = 5,17 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 3 · M 5 · P 8 → **E = 5,17 h** · σ = 0,83 h
**Predecesoras:** 1.1, 2.1 · **Holgura CPM:** 21,84 h (se puede adelantar al tramo E3)

**Subtareas (nivel 3)**
- [ ] 6.1.1 Casos de los flujos 1–2 · 2,17 h · sáb 09/01
- [ ] 6.1.2 Casos de los flujos 3–5 · 2,00 h · sáb 09/01 → dom 10/01
- [ ] 6.1.3 Matriz de trazabilidad con riesgos · 1,00 h · dom 10/01

Fuente: wbs.md v1.1 §1, §5.3, §6.1
EOF

gh issue create -R "$REPO" --milestone "E4" --label "wbs:6-pruebas,ruta-critica" \
  --title "6.2 Automatización E2E/API con Playwright · E = 7,33 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 4 · M 7 · P 12 → **E = 7,33 h** · σ = 1,33 h (recortado)
**Predecesoras:** 2.3, 4.2, 5.1, 6.1 · **Holgura CPM:** 0,00 h ★ ruta crítica

**Subtareas (nivel 3)**
- [ ] 6.2.1 Pruebas unitarias (parseo, esquema) · 2,00 h · dom 10/01
- [ ] 6.2.2 Pruebas API sobre el mock de ADO · 2,33 h · dom 10/01 → sáb 16/01
- [ ] 6.2.3 E2E de los flujos 1–2 sobre mocks · 3,00 h · sáb 16/01 → dom 17/01

⚠️ Alcance por alinear con plan.md §3.1, que habla de E2E de los flujos 1–4.
Fuente: wbs.md v1.1 §1, §4 (recorte), §5.3, §6.1
EOF

# ---------- Milestone Final ----------
gh issue create -R "$REPO" --milestone "Final" --label "wbs:6-pruebas" \
  --title "6.3 Evaluación del LLM contra el oráculo · E = 6,50 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 3 · M 6 · P 12 → **E = 6,50 h** · σ = 1,50 h
**Predecesoras:** 4.1, 6.1 · **Holgura CPM:** 8,50 h

**Subtareas (nivel 3)**
- [ ] 6.3.1 Script de evaluación contra el oráculo · 2,50 h · sáb 23/01
- [ ] 6.3.2 Corridas 5 HU × 3 y registro de M1 · 1,50 h · sáb 23/01
- [ ] 6.3.3 Análisis de fallos e iteración del prompt · 2,50 h · sáb 23/01 → dom 24/01

Fuente: wbs.md v1.1 §1, §5.4, §6.1
EOF

gh issue create -R "$REPO" --milestone "Final" --label "wbs:6-pruebas,ruta-critica" \
  --title "6.4 Ejecución, defectos y re-test · E = 6,50 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 3 · M 6 · P 12 → **E = 6,50 h** · σ = 1,50 h
**Predecesoras:** 3.2, 6.2, 6.3 · **Holgura CPM:** 0,00 h ★ ruta crítica

**Subtareas (nivel 3)**
- [ ] 6.4.1 Ciclo 1: ejecución + pruebas manuales/exploratorias · 3,00 h · dom 24/01
- [ ] 6.4.2 Registro de defectos · 1,00 h · dom 24/01 → sáb 30/01
- [ ] 6.4.3 Re-test y ciclo 2 · 2,50 h · sáb 30/01

Fuente: wbs.md v1.1 §1, §5.4, §6.1
EOF

gh issue create -R "$REPO" --milestone "Final" --label "wbs:7-cierre,ruta-critica" \
  --title "7.1 Informe final con métricas · E = 5,17 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 3 · M 5 · P 8 → **E = 5,17 h** · σ = 0,83 h
**Predecesoras:** 6.4 · **Holgura CPM:** 0,00 h ★ ruta crítica

**Subtareas (nivel 3)**
- [ ] 7.1.1 Extracción de métricas M1–M5 · 1,67 h · sáb 30/01
- [ ] 7.1.2 Redacción del informe · 3,50 h · sáb 30/01 → dom 31/01

Fuente: wbs.md v1.1 §1, §5.4, §6.1
EOF

gh issue create -R "$REPO" --milestone "Final" --label "wbs:7-cierre,ruta-critica" \
  --title "7.2 Presentación y ensayo de la demo · E = 4,00 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 2 · M 4 · P 6 → **E = 4,00 h** · σ = 0,67 h
**Predecesoras:** 7.1 · **Holgura CPM:** 0,00 h ★ ruta crítica

**Subtareas (nivel 3)**
- [ ] 7.2.1 Diapositivas · 2,50 h · dom 31/01 → sáb 06/02
- [ ] 7.2.2 Ensayo de la demo · 1,50 h · sáb 06/02

Fuente: wbs.md v1.1 §1, §5.4, §6.1
EOF

gh issue create -R "$REPO" --milestone "Final" --label "wbs:1-gestion" \
  --title "1.2 Seguimiento por hito y ajuste del plan · E = 4,00 h" --body-file - <<'EOF'
**Estimación (E_rec):** O 2 · M 4 · P 6 → **E = 4,00 h** · σ = 0,67 h
**Tipo:** nivel de esfuerzo, repartido en los 4 tramos (fuera de la red CPM)

**Subtareas (nivel 3)**
- [ ] 1.2.1 Revisión del plan en E2 · 1,00 h · dom 29/11
- [ ] 1.2.2 Revisión del plan en E3 · 1,00 h · dom 13/12
- [ ] 1.2.3 Revisión del plan en E4 · 1,00 h · dom 17/01
- [ ] 1.2.4 Revisión del plan en Final · 1,00 h · sáb 06/02

En cada revisión: comparar horas reales con E del tramo (métrica M5 de plan.md).
Fuente: wbs.md v1.1 §1, §5, §6.1
EOF

# -----------------------------------------------------------------------------
# 4. Verificación
# Esperado: 5 milestones y 16 issues (E1: 0 · E2: 2 · E3: 3 · E4: 6 · Final: 5)
# -----------------------------------------------------------------------------
echo ">> Milestones creados"
gh api "repos/$REPO/milestones?state=all" --jq '.[] | "\(.title)\t\(.due_on)\t\(.open_issues) issues"'
echo ">> Issues creados"
gh issue list -R "$REPO" --limit 50 --json number,title,milestone \
  --jq '.[] | "\(.milestone.title)\t#\(.number)\t\(.title)"'
