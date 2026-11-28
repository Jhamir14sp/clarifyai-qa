"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section>
      <h1>Ocurrió un error</h1>
      <div role="alert" className="aviso aviso-error">
        Ocurrió un error inesperado. Intenta de nuevo.
      </div>
      <button type="button" onClick={reset}>
        Reintentar
      </button>
    </section>
  );
}
