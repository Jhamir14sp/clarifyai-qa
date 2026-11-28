import { z } from "zod";

/**
 * Tipos del dominio de la Fase 1. No dependen de Azure DevOps ni del LLM.
 * Ningún esquema tiene campo para el nombre completo del proyecto: solo su código.
 */

export const ProjectSchema = z.object({
  id: z.uuid(),
  code: z.string().min(1),
});
export type Project = z.infer<typeof ProjectSchema>;

export const ReleaseSchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  state: z.string(),
  storyCount: z.number().int().min(0),
  changedDate: z.string().nullable(),
});
export type Release = z.infer<typeof ReleaseSchema>;

export const UserStorySchema = z.object({
  id: z.number().int().positive(),
  title: z.string(),
  state: z.string(),
  description: z.string().nullable(),
  /** null si el campo no existe en la plantilla o está vacío (nunca string vacío). */
  acceptanceCriteria: z.string().min(1).nullable(),
  changedDate: z.string().nullable(),
  /** SHA-256 de título + descripción + criterios: indica si la HU cambió desde la última evaluación. */
  contentHash: z.string().regex(/^[0-9a-f]{64}$/),
});
export type UserStory = z.infer<typeof UserStorySchema>;

export const ReleaseDetailSchema = z.object({
  project: ProjectSchema,
  release: ReleaseSchema,
  stories: z.array(UserStorySchema),
});
export type ReleaseDetail = z.infer<typeof ReleaseDetailSchema>;
