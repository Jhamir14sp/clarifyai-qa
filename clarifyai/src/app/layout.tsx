import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PatBanner } from "@/components/pat-banner";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClarifyAI",
  description: "Detecta historias de usuario ambiguas antes de que su release pase a QA.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>
        <header className="cabecera">
          <div className="contenedor cabecera-interior">
            <Link href="/proyectos" className="marca">
              ClarifyAI
            </Link>
            <span className="lema">¿Este release está listo para pasar a QA?</span>
          </div>
        </header>
        <div className="contenedor">
          <Suspense fallback={null}>
            <PatBanner />
          </Suspense>
        </div>
        <main className="contenedor">{children}</main>
      </body>
    </html>
  );
}
