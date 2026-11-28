import { createHash } from "node:crypto";
import { htmlToText } from "@/domain/html-to-text";
import type { Release, UserStory } from "@/domain/types";
import type { RawRelation, RawWorkItem } from "./client";
import { FIELD, RELEASE_CHILD_LINK, STORY_TYPE } from "./constants";

/** Función que enmascara el nombre del proyecto dentro de un texto (P1: se aplica al leer la HU). */
export type Redactor = (text: string) => string;

const WORK_ITEM_ID_IN_URL = /\/workItems\/(\d+)\/?$/i;

/**
 * IDs de los hijos de un work item: SOLO vínculos `System.LinkTypes.Hierarchy-Forward`.
 * Cualquier otro tipo de vínculo (Related, Predecessor, padre, etc.) se ignora.
 */
export function extractChildIds(relations: RawRelation[] | null | undefined): number[] {
  const ids = new Set<number>();
  for (const r of relations ?? []) {
    if (r.rel !== RELEASE_CHILD_LINK) continue;
    const m = WORK_ITEM_ID_IN_URL.exec(r.url);
    if (m) ids.add(Number(m[1]));
  }
  return [...ids];
}

export function fieldString(item: RawWorkItem, field: string): string | null {
  const v = item.fields[field];
  return typeof v === "string" ? v : null;
}

/** Solo work items de tipo `User Story`; el resto se descarta sin error. */
export function onlyUserStories(items: RawWorkItem[]): RawWorkItem[] {
  return items.filter((i) => fieldString(i, FIELD.TYPE) === STORY_TYPE);
}

export function contentHash(title: string, description: string | null, criteria: string | null): string {
  return createHash("sha256")
    .update(JSON.stringify([title, description, criteria]))
    .digest("hex");
}

const identity: Redactor = (t) => t;

function cleanText(html: string | null, redact: Redactor): string | null {
  const text = htmlToText(html);
  if (text == null) return null;
  const redacted = redact(text).trim();
  return redacted.length > 0 ? redacted : null;
}

/**
 * Convierte un work item de ADO en una HU del dominio.
 * - HTML → texto plano.
 * - Criterios ausentes (campo inexistente en la plantilla, p. ej. Basic) o vacíos → null.
 * - El nombre del proyecto se enmascara en título, descripción y criterios.
 */
export function toUserStory(
  item: RawWorkItem,
  acceptanceField: string,
  redact: Redactor = identity,
): UserStory {
  const title = redact(fieldString(item, FIELD.TITLE) ?? "");
  const description = cleanText(fieldString(item, FIELD.DESCRIPTION), redact);
  const acceptanceCriteria = cleanText(fieldString(item, acceptanceField), redact);
  return {
    id: item.id,
    title,
    state: fieldString(item, FIELD.STATE) ?? "",
    description,
    acceptanceCriteria,
    changedDate: fieldString(item, FIELD.CHANGED_DATE),
    contentHash: contentHash(title, description, acceptanceCriteria),
  };
}

export function toRelease(item: RawWorkItem, storyCount: number, redact: Redactor = identity): Release {
  return {
    id: item.id,
    title: redact(fieldString(item, FIELD.TITLE) ?? ""),
    state: fieldString(item, FIELD.STATE) ?? "",
    storyCount,
    changedDate: fieldString(item, FIELD.CHANGED_DATE),
  };
}
