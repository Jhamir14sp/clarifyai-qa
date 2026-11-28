import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClarifyAI",
  description: "Detecta historias de usuario ambiguas antes de que su release pase a QA.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
