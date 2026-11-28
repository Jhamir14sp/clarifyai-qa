import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { listProjects } from "@/ado/service";
import { AdoErrorMessage } from "@/components/ado-error";
import type { Project } from "@/domain/types";

export const metadata: Metadata = { title: "Proyectos · ClarifyAI" };

export default function ProyectosPage() {
  return (
    <section>
      <h1>Proyectos</h1>
      <p className="nota">Solo se muestra el código de cada proyecto (política de confidencialidad).</p>
      <Suspense fallback={<p className="nota">Cargando proyectos de Azure DevOps…</p>}>
        <ProjectTable />
      </Suspense>
    </section>
  );
}

async function ProjectTable() {
  await connection();
  let projects: Project[];
  try {
    projects = await listProjects();
  } catch (err) {
    return <AdoErrorMessage error={err} />;
  }

  if (projects.length === 0) return <p>La organización no tiene proyectos.</p>;

  return (
    <table>
      <caption>Proyectos de la organización</caption>
      <thead>
        <tr>
          <th scope="col">Código</th>
        </tr>
      </thead>
      <tbody>
        {projects.map((p) => (
          <tr key={p.id}>
            <td>
              <Link href={`/proyectos/${p.id}`}>{p.code}</Link>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
