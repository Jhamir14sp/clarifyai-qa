import Link from "next/link";

export default function NotFound() {
  return (
    <section>
      <h1>No encontrado</h1>
      <p>El proyecto o release que buscas no existe en Azure DevOps.</p>
      <p>
        <Link href="/proyectos">Volver a proyectos</Link>
      </p>
    </section>
  );
}
