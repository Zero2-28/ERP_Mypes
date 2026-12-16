import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FormularioVenta } from "@/components/FormularioVenta";
import { Encabezado } from "@/components/ui";
import { clientes, productos } from "@/lib/consultas";
import { hoyLima } from "@/lib/fechas";

export default function NuevaVenta() {
  return (
    <>
      <Link href="/ventas" className="mb-3 inline-flex items-center gap-1.5 text-[0.9375rem] text-suave hover:text-tinta">
        <ArrowLeft className="size-4" />
        Ventas
      </Link>
      <Encabezado titulo="Nueva venta" descripcion="Los precios incluyen IGV. El stock y la caja se actualizan al guardar." />
      <FormularioVenta clientes={clientes()} productos={productos()} hoy={hoyLima()} />
    </>
  );
}
