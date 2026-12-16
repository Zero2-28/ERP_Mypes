import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ArrowLeft, CircleCheck, FileCheck, HandCoins, PackageMinus, Wallet } from "lucide-react";
import { Aviso, Encabezado, Insignia, Tarjeta } from "@/components/ui";
import { venta } from "@/lib/consultas";
import { soles } from "@/lib/dinero";
import { fechaCorta, fechaHora } from "@/lib/fechas";

export default async function DetalleVenta({ params, searchParams }: PageProps<"/ventas/[id]">) {
  const { id } = await params;
  const { nueva } = await searchParams;
  const v = venta(Number(id));
  if (!v) notFound();

  return (
    <>
      <Link href="/ventas" className="mb-3 inline-flex items-center gap-1.5 text-[0.9375rem] text-suave hover:text-tinta">
        <ArrowLeft className="size-4" />
        Ventas
      </Link>
      <Encabezado titulo={`${v.tipo} ${v.comprobante}`} descripcion={`${v.cliente} · ${fechaHora(v.fecha)}`}>
        <Insignia tono={v.condicion === "contado" ? "exito" : "info"}>
          {v.condicion === "contado" ? "Contado" : "Crédito"}
        </Insignia>
      </Encabezado>

      {nueva && (
        <Aviso tono="exito" icono={<CircleCheck className="size-5" />}>
          <p className="font-medium text-accion-oscuro">Venta registrada.</p>
          <p>Todo se guardó en una sola operación. Abajo ves qué cambió en el ERP.</p>
        </Aviso>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-[26rem_1fr]">
        <Tarjeta
          titulo="Qué cambió en el ERP"
          className={nueva ? "ring-2 ring-accion/40" : ""}
        >
          <ol className="divide-y divide-linea">
            <Cambio icono={<FileCheck />} titulo="Comprobante registrado">
              {v.tipo} {v.comprobante} por <strong className="font-medium">{soles(v.total)}</strong> a nombre de {v.cliente}.
            </Cambio>

            <Cambio icono={<PackageMinus />} titulo="Stock que bajó">
              <ul className="space-y-0.5">
                {v.items.map((i) => (
                  <li key={i.nombre}>
                    {i.nombre}:{" "}
                    <span className="font-medium whitespace-nowrap tabular-nums">
                      {i.stock_despues + i.cantidad} → {i.stock_despues}
                    </span>
                  </li>
                ))}
              </ul>
            </Cambio>

            {v.deuda ? (
              <Cambio icono={<HandCoins />} titulo="Deuda creada">
                {v.cliente} debe <strong className="font-medium">{soles(v.deuda.total)}</strong>, con vencimiento el{" "}
                {fechaCorta(v.vencimiento!)}.
                {v.deuda.cobrado > 0 && (
                  <span className="mt-1 block text-suave">
                    Ya pagó {soles(v.deuda.cobrado)}. Saldo pendiente: {soles(v.deuda.saldo)}.
                  </span>
                )}
              </Cambio>
            ) : (
              <Cambio icono={<Wallet />} titulo="Ingreso a caja">
                Entraron <strong className="font-medium">{soles(v.total)}</strong> a caja por esta venta.
              </Cambio>
            )}
          </ol>
        </Tarjeta>

        <Tarjeta titulo="Detalle del comprobante">
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th className="num">Cantidad</th>
                  <th className="num">Precio</th>
                  <th className="num">Importe</th>
                </tr>
              </thead>
              <tbody>
                {v.items.map((i) => (
                  <tr key={i.nombre}>
                    <td>{i.nombre}</td>
                    <td className="num">{i.cantidad}</td>
                    <td className="num">{soles(i.precio)}</td>
                    <td className="num font-medium">{soles(i.importe)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-linea px-5 py-4">
            <dl className="ml-auto max-w-xs space-y-1.5 tabular-nums">
              <div className="flex justify-between text-suave">
                <dt>Base imponible</dt>
                <dd>{soles(v.base)}</dd>
              </div>
              <div className="flex justify-between text-suave">
                <dt>IGV (18 %)</dt>
                <dd>{soles(v.igv)}</dd>
              </div>
              <div className="flex items-baseline justify-between pt-1">
                <dt className="font-medium">Total</dt>
                <dd className="text-xl font-semibold">{soles(v.total)}</dd>
              </div>
            </dl>
          </div>
          {v.cobros.length > 0 && (
            <div className="border-t border-linea px-5 py-4">
              <p className="mb-1.5 text-[0.875rem] font-medium text-suave">Cobros recibidos</p>
              <ul className="space-y-1 tabular-nums">
                {v.cobros.map((c, i) => (
                  <li key={i} className="flex justify-between">
                    <span>{fechaHora(c.fecha)}</span>
                    <span className="font-medium">{soles(c.monto)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </Tarjeta>
      </div>
    </>
  );
}

function Cambio({ icono, titulo, children }: { icono: ReactNode; titulo: string; children: ReactNode }) {
  return (
    <li className="flex gap-3 px-5 py-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accion-suave text-accion [&_svg]:size-[1.125rem]">
        {icono}
      </span>
      <div className="min-w-0">
        <p className="font-medium">{titulo}</p>
        <div className="text-[0.9375rem]">{children}</div>
      </div>
    </li>
  );
}
