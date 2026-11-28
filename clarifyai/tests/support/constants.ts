/** Valores compartidos entre playwright.config.ts y las pruebas. Todo es sintético. */
export const TEST_ADO_PAT = "pat-sintetico-de-prueba";
export const ADO_MOCK_PORT = Number(process.env.TEST_ADO_PORT ?? 4010);
export const ADO_MOCK_URL = `http://localhost:${ADO_MOCK_PORT}`;

/** IDs de los proyectos sintéticos (datos/hu-sinteticas.json). */
export const PROJECT = {
  ESTRATEGICO: "6f1c2a90-1b3d-4c5e-9a10-5d2e8b7c4f01",
  MANTENIMIENTO: "a3e5b7c9-2d4f-4a6b-8c0d-1e3f5a7b9c02",
  LIBRE: "c4d6e8f0-3a5b-4c7d-9e1f-2a4b6c8d0e03",
} as const;

/** Nombres completos: NO deben aparecer en ninguna respuesta ni pantalla. */
export const FULL_PROJECT_NAMES = [
  "2026-T3-P12-TiendaDemo",
  "SSI-2026-048-MantenimientoTiendaDemo",
  "Proyecto Libre",
  "TiendaDemo",
  "MantenimientoTiendaDemo",
];

export const RELEASE = { REL1: 1001, REL2: 1002, REL3: 1003 } as const;
