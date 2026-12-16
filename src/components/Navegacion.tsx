"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HandCoins, LayoutDashboard, Map as IconoMapa, Package, ReceiptText } from "lucide-react";

const ENLACES = [
  { href: "/", texto: "Inicio", icono: LayoutDashboard },
  { href: "/ventas", texto: "Ventas", icono: ReceiptText },
  { href: "/inventario", texto: "Inventario", icono: Package },
  { href: "/cuentas-por-cobrar", texto: "Cuentas por cobrar", icono: HandCoins },
  { href: "/mapa", texto: "Mapa del proyecto", icono: IconoMapa },
];

export function Navegacion() {
  const ruta = usePathname();

  return (
    <aside className="bg-marino text-white md:fixed md:inset-y-0 md:left-0 md:flex md:w-64 md:flex-col">
      <div className="flex items-center gap-3 px-5 pt-5 pb-3 md:px-6 md:pt-7 md:pb-8">
        <span className="grid size-9 place-items-center rounded-lg bg-accion text-lg font-semibold">e</span>
        <div className="leading-tight">
          <p className="text-[1.0625rem] font-semibold tracking-tight">ejemploERP</p>
          <p className="text-[0.8125rem] text-white/65">Comercial Ejemplo S.A.C.</p>
        </div>
      </div>

      <nav aria-label="Principal" className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:px-3 md:pb-0">
        {ENLACES.map(({ href, texto, icono: Icono }) => {
          const activo = href === "/" ? ruta === "/" : ruta.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={activo ? "page" : undefined}
              className={`flex h-11 shrink-0 items-center gap-3 rounded-lg px-3 text-[0.9375rem] whitespace-nowrap transition-colors ${
                activo ? "bg-white/12 font-medium text-white" : "text-white/72 hover:bg-white/6 hover:text-white"
              }`}
            >
              <Icono className={`size-[1.125rem] ${activo ? "text-[#5fd3c9]" : ""}`} strokeWidth={1.8} />
              {texto}
            </Link>
          );
        })}
      </nav>

      <p className="mt-auto hidden px-6 pb-6 text-[0.8125rem] leading-snug text-white/55 md:block">
        Maqueta para exposición.
        <br />
        Todos los datos son ficticios.
      </p>
    </aside>
  );
}
