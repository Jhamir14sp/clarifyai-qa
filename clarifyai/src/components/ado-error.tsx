import { notFound } from "next/navigation";
import { AdoError } from "@/ado/errors";
import { ConfigError } from "@/config/env";

/**
 * Muestra un error de Azure DevOps con su mensaje seguro (sin token ni nombres de proyecto).
 * NO_ENCONTRADO → página 404. Errores desconocidos se relanzan al error boundary.
 */
export function AdoErrorMessage({ error }: { error: unknown }) {
  if (error instanceof AdoError) {
    if (error.kind === "NO_ENCONTRADO") notFound();
    return (
      <div role="alert" className="aviso aviso-error">
        {error.message}
      </div>
    );
  }
  if (error instanceof ConfigError) {
    return (
      <div role="alert" className="aviso aviso-error">
        La configuración de ClarifyAI no es válida. Revisa las variables de entorno.
      </div>
    );
  }
  throw error;
}
