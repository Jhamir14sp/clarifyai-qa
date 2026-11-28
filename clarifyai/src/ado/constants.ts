/** Reglas fijas del negocio (no configurables). */
export const RELEASE_TYPE = "Release";
export const STORY_TYPE = "User Story";
export const RELEASE_CHILD_LINK = "System.LinkTypes.Hierarchy-Forward";

/** Máximo de IDs por llamada a workitemsbatch (límite de la API de Azure DevOps). */
export const BATCH_MAX_IDS = 200;

/** Reintentos ante 429 (Too Many Requests). */
export const MAX_RETRIES_429 = 3;
export const BACKOFF_BASE_MS = 500;
export const BACKOFF_MAX_MS = 5_000;

export const FIELD = {
  ID: "System.Id",
  TITLE: "System.Title",
  STATE: "System.State",
  TYPE: "System.WorkItemType",
  DESCRIPTION: "System.Description",
  CHANGED_DATE: "System.ChangedDate",
  TEAM_PROJECT: "System.TeamProject",
} as const;
