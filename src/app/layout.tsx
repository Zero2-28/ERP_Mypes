import type { Metadata } from "next";
import "@fontsource-variable/geist";
import "./globals.css";
import { Navegacion } from "@/components/Navegacion";
import { KipuWidget } from "@/kipu/KipuWidget";
import { PREGUNTAS } from "@/kipu/motor";

// Los datos salen de SQLite en cada petición.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ejemploERP · Comercial Ejemplo S.A.C.",
  description: "Maqueta de ERP web para mipymes peruanas, con el asistente Kipu.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es">
      <body className="min-h-dvh bg-fondo font-sans text-tinta antialiased">
        <Navegacion />
        <main className="md:pl-64">
          <div className="mx-auto max-w-384 px-4 pt-6 pb-28 md:px-8 md:pt-8">{children}</div>
        </main>
        <KipuWidget preguntas={PREGUNTAS} />
      </body>
    </html>
  );
}
