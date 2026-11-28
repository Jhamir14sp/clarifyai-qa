import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { listReleases } from "@/ado/service";
import { AdoErrorMessage } from "@/components/ado-error";
import type { Project, Release } from "@/domain/types";

export const metadata: Metadata = { title: "Releases · ClarifyAI" };

export default function ReleasesPage({ params }: PageProps<"/proyectos/[projectId]">) {
  return (
    <section>
      <nav aria-label="Ruta" className="migas">
        <Link href="/proyectos">Proyectos</Link>
      </nav>
      <h1>Releases del proyecto</h1>
      <Suspense fallback={<p className="nota">Cargando releases…</p>}>
        {params.then(({ projectId }) => (
          <ReleaseTable projectId={projectId} />
        ))}
      </Suspense>
    </section>
  );
}

async function ReleaseTable({ projectId }: { projectId: string }) {
  await connection();
  let data: { project: Project; releases: Release[] };
  try {
    data = await listReleases(projectId);
  } catch (err) {
    return <AdoErrorMessage error={err} />;
  }
  const { project, releases } = data;

  return (
    <>
      <p>
        Proyecto: <strong data-testid="codigo-proyecto">{project.code}</strong>
      </p>
      {releases.length === 0 ? (
        <p>Este proyecto no tiene releases.</p>
      ) : (
        <table>
          <caption>Releases (todos los estados)</caption>
          <thead>
            <tr>
              <th scope="col">ID</th>
              <th scope="col">Título</th>
              <th scope="col">Estado</th>
              <th scope="col">HU</th>
              <th scope="col">Claridad</th>
              <th scope="col">Preguntas pendientes</th>
            </tr>
          </thead>
          <tbody>
            {releases.map((r) => (
              <tr key={r.id} data-testid={`release-${r.id}`}>
                <td>{r.id}</td>
                <td>
                  <Link href={`/proyectos/${project.id}/releases/${r.id}`}>{r.title}</Link>
                </td>
                <td>{r.state}</td>
                <td>{r.storyCount}</td>
                {/* Evaluación y preguntas: Fase 2 */}
                <td>
                  <span className="etiqueta">Sin evaluar</span>
                </td>
                <td>—</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
