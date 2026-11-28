# Contexto del proyecto final
ClarifyAI – Agente centrado en el resultado de negocio
- Obtener claridad y preguntas accionables para el PO sin esperar al pase a QA

## Caso
**Sistema bajo prueba:** ClarifyAI (aplicación web). Fuente de datos: Azure DevOps (API REST de Work Items).

**Problema de calidad:** Se realizan entregas al equipo de QA cuando las historias de usuario (HU) no están bien definidas o tienen ambigüedades. Esto retrasa la certificación, porque en ese momento el PO refina criterios de aceptación y, en el peor caso, agrega nuevos. Entonces el entregable regresa al equipo de desarrollo.

**Resultado de negocio esperado:** Detectar HU ambiguas, incompletas o sin criterios de aceptación *antes* de que pasen a QA. Además, dar al PO preguntas accionables y propuestas de criterios y casos de prueba que sirvan como base para la certificación.

**Flujos críticos:**
1. **Conexión y descubrimiento:** autenticarse en Azure DevOps (token guardado como secreto, nunca en el código) y listar proyectos e HU según su estado (p. ej. "New", "Active"; se excluyen las ya en "Ready for QA").
2. **Evaluación de la HU:** leer la descripción y compararla con los criterios de aceptación redactados. Detectar cinco situaciones: criterios ausentes, ambigüedad (términos no medibles), contradicción entre descripción y criterios, cobertura parcial y HU bien definida.
3. **Preguntas accionables para el PO:** por cada hallazgo, generar preguntas concretas y respondibles (no genéricas), con una severidad (Bloqueante / Mayor / Menor).
4. **Propuestas de base para certificación:** sugerir criterios de aceptación en formato Given/When/Then y casos de prueba base (camino feliz, negativos y límites) para que el PO y QA los validen.
5. **Seguimiento:** mostrar un panel por proyecto con las HU evaluadas, su estado de claridad y si el PO ya respondió, para hacer visible la responsabilidad del PO.

**Datos de ejemplo:** HU sintéticas en `proyecto/datos/hu-sinteticas.json` (dominio ficticio "TiendaDemo"), una por cada situación del flujo 2, con su resultado esperado para usarlo como oráculo en las pruebas.

**Modalidad:** individual · **Integrantes:** Jhamir

## Restricciones
- **Horas por semana:** 10 · 
- **Semanas hasta el 13/02/2027:** 11 (cálculo: 80 días ÷ 7 = 11,4; desde el 25/11/2026)
- **Horas totales disponibles:** 10 × 11 = 110
- **SUPUESTO:** el avance será realizados los fines de semana en jornadas de 5 horas
- **Hitos:** E1 23/11 (estado: pendiente de confirmar) · E2 04/12 · E3 18/12 · E4 22/01 · Final 13/02
- **Stack:** Playwright + TypeScript, GitHub Actions
- **Datos:** solo sintéticos o anonimizados. Nunca datos reales de clientes ni secretos. El token de Azure DevOps se guarda en GitHub Secrets. En CI, la API de Azure DevOps se simula con datos sintéticos.

## Como quiero que trabajes

- Escribe en español, en Markdown, en la carpeta proyecto/.
- Muestra los cálculos. No inventes cifras: si te falta un dato, pregúntalo o márcalo como SUPUESTO.
- Antes de crear o cambiar un archivo, dime qué vas a hacer.
