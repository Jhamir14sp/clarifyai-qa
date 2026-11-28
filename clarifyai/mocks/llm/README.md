# Respuestas fijas del MockProvider

El `MockProvider` (`src/llm/mock-provider.ts`) lee de esta carpeta un archivo por HU y agente:

    <huId>.<agente>.json      # agente: evaluacion | propuesta

- Es el **único** proveedor que se usa en CI (`LLM_PROVIDER=mock`).
- El contenido se valida con el mismo esquema Zod que la salida del LLM real. Si no valida,
  la llamada falla con `LlmValidationError`.
- Solo datos sintéticos del dominio ficticio "TiendaDemo". Sin nombres completos de proyecto.
- Las respuestas de las HU sintéticas se agregan en la Fase 2, cuando existan los esquemas
  `Evaluation` y `Proposal`.
- La carpeta se puede cambiar con `LLM_MOCK_DIR`.
