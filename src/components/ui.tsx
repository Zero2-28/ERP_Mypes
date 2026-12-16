// Piezas visuales que se repiten en varias pantallas.
import type { ComponentProps, ReactNode } from "react";

export const claseBoton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-accion px-5 font-medium text-white transition-colors hover:bg-accion-oscuro active:translate-y-px disabled:opacity-60";

export const claseBotonSecundario =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-[#c3d0db] bg-white px-5 font-medium text-tinta transition-colors hover:bg-fila active:translate-y-px";

export const claseEnlace = "font-medium text-accion underline-offset-4 hover:underline";

export function Encabezado({
  titulo,
  descripcion,
  children,
}: {
  titulo: string;
  descripcion?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-[1.75rem] font-semibold tracking-tight">{titulo}</h1>
        {descripcion && <p className="mt-1 text-suave">{descripcion}</p>}
      </div>
      {children}
    </div>
  );
}

export function Tarjeta({
  titulo,
  descripcion,
  accion,
  children,
  className = "",
  ...props
}: {
  titulo?: string;
  descripcion?: ReactNode;
  accion?: ReactNode;
} & ComponentProps<"section">) {
  return (
    <section className={`min-w-0 rounded-xl border border-linea bg-white ${className}`} {...props}>
      {titulo && (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-linea px-5 py-4">
          <div>
            <h2 className="text-[1.0625rem] font-semibold">{titulo}</h2>
            {descripcion && <p className="mt-0.5 text-sm text-suave">{descripcion}</p>}
          </div>
          {accion}
        </header>
      )}
      {children}
    </section>
  );
}

const TONOS = {
  exito: "bg-accion-suave text-accion-oscuro",
  peligro: "bg-peligro-suave text-peligro",
  info: "bg-marino-claro text-marino",
  neutro: "bg-[#eef1f4] text-suave",
};

export function Insignia({ tono, children }: { tono: keyof typeof TONOS; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.8125rem] font-medium whitespace-nowrap ${TONOS[tono]}`}>
      {children}
    </span>
  );
}

export function Aviso({ tono, icono, children }: { tono: "exito" | "peligro"; icono: ReactNode; children: ReactNode }) {
  const color =
    tono === "exito"
      ? "border-accion/30 bg-accion-suave text-accion-oscuro"
      : "border-peligro/25 bg-peligro-suave text-peligro";
  return (
    <div className={`mb-6 flex items-start gap-3 rounded-xl border px-4 py-3 ${color}`}>
      <span className="mt-0.5 shrink-0">{icono}</span>
      <div className="min-w-0 text-tinta">{children}</div>
    </div>
  );
}
