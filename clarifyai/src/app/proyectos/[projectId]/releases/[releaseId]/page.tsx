import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { getReleaseDetail } from "@/ado/service";
import { AdoErrorMessage } from "@/components/ado-error";
import type { ReleaseDetail } from "@/domain/types";
import { parseWorkItemId } from "@/lib/http";

export const metadata: Metadata = { title: "Detalle del release · ClarifyAI" };

export default function ReleaseDetailPage({
  params,
}: PageProps<"/proyectos/[projectId]/releases/[releaseId]">) {
  return (
    <section>
      <Suspense fallback={<p className="nota">Cargando historias de usuario…</p>}>
        {params.then(({ projectId, releaseId }) => (
          <Detail projectId={projectId} releaseId={releaseId} />
        ))}
      </Suspense>
    </section>
  );
}

async function Detail({ projectId, releaseId }: { projectId: string; releaseId: string }) {
  await connection();
  const id = parseWorkItemId(releaseId);
  if (id === null) notFound();

  let data: ReleaseDetail;
  try {
    data = await getReleaseDetail(projectId, id);
  } catch (err) {
    return <AdoErrorMessage error={err} />;
  }
  const { project, release, stories } = data;

  return (
    <>
      <nav aria-label="Ruta" className="migas">
        <Link href="/proyectos">Proyectos</Link> ›{" "}
        <Link href={`/proyectos/${project.id}`}>{project.code}</Link>
      </nav>
      <h1>{release.title}</h1>
      <p>
        Release <strong>{release.id}</strong> · Estado: <strong data-testid="estado-release">{release.state}</strong> ·{" "}
        {stories.length} HU
      </p>

      {stories.length === 0 ? (
        <p>Este release no tiene historias de usuario vinculadas como hijas.</p>
      ) : (
        <table>
          <caption>Historias de usuario del release</caption>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Título</th>
              <th scope="col">Estado</th>
              <th scope="col">Criterios de aceptación</th>
              <th scope="col">Claridad</th>
            </tr>
          </thead>
          <tbody>
            {stories.map((s) => (
              <tr key={s.id} data-testid={`hu-${s.id}`}>
                <td>{s.id}</td>
                <td>
                  <details>
                    <summary>{s.title}</summary>
                    <h3>Descripción</h3>
                    <p className="texto-hu">{s.description ?? "(sin descripción)"}</p>
                    <h3>Criterios de aceptación</h3>
                    <p className="texto-hu">{s.acceptanceCriteria ?? "(sin criterios)"}</p>
                  </details>
                </td>
                <td>{s.state}</td>
                <td>{s.acceptanceCriteria ? "Sí" : "No"}</td>
                {/* Evaluación: Fase 2 */}
                <td>
                  <span className="etiqueta">Sin evaluar</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
