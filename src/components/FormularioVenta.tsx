"use client";

import { startTransition, useActionState, useState, type FormEvent } from "react";
import { CircleAlert, Plus, Trash } from "lucide-react";
import { guardarVenta } from "@/app/acciones";
import { Tarjeta, claseBoton, claseBotonSecundario } from "@/components/ui";
import type { Cliente, Producto } from "@/lib/consultas";
import { desglosarIGV, soles } from "@/lib/dinero";
import { sumarDias } from "@/lib/fechas";

type Linea = { clave: number; productoId: string; cantidad: string };

export function FormularioVenta({ clientes, productos, hoy }: { clientes: Cliente[]; productos: Producto[]; hoy: string }) {
  const [clienteId, setClienteId] = useState(String(clientes.find((c) => c.es_varios)?.id ?? ""));
  const [lineas, setLineas] = useState<Linea[]>([{ clave: 1, productoId: "", cantidad: "1" }]);
  const [condicion, setCondicion] = useState<"contado" | "credito">("contado");
  const [vencimiento, setVencimiento] = useState(sumarDias(hoy, 15));
  const [estado, enviar, guardando] = useActionState(guardarVenta, null);

  const cliente = clientes.find((c) => String(c.id) === clienteId);
  const filas = lineas.map((l) => {
    const producto = productos.find((p) => String(p.id) === l.productoId);
    const cantidad = Number(l.cantidad);
    const valida = producto && Number.isInteger(cantidad) && cantidad > 0;
    return { ...l, producto, cantidad, importe: valida ? cantidad * producto.precio : 0 };
  });
  const { base, igv, total } = desglosarIGV(filas.reduce((s, f) => s + f.importe, 0));
  const creditoNoPermitido = condicion === "credito" && cliente?.es_varios === 1;

  function cambiarLinea(clave: number, cambios: Partial<Linea>) {
    setLineas((ls) => ls.map((l) => (l.clave === clave ? { ...l, ...cambios } : l)));
  }

  function alEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    startTransition(() => enviar(datos));
  }

  return (
    <form onSubmit={alEnviar} className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
      <div className="min-w-0 space-y-4">
        <Tarjeta titulo="Cliente" data-guia="cliente">
          <div className="px-5 py-4">
            <label htmlFor="cliente" className="mb-1.5 block text-[0.875rem] font-medium">
              ¿A quién le vendes?
            </label>
            <select
              id="cliente"
              name="clienteId"
              value={clienteId}
              onChange={(e) => setClienteId(e.target.value)}
              className="campo max-w-xl"
            >
              {clientes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                  {c.es_varios ? "" : ` · ${c.documento.length === 11 ? "RUC" : "DNI"} ${c.documento}`}
                </option>
              ))}
            </select>
            {cliente && (
              <p className="mt-1.5 text-[0.875rem] text-suave">
                Se emitirá una {cliente.documento.length === 11 ? "factura" : "boleta"}.
              </p>
            )}
          </div>
        </Tarjeta>

        <Tarjeta titulo="Productos" data-guia="productos">
          <div className="relative overflow-x-auto">
            <table className="tabla min-w-[40rem]">
              <thead>
                <tr>
                  <th className="w-[45%]">Producto</th>
                  <th className="num">Precio</th>
                  <th className="w-28">Cantidad</th>
                  <th className="num">Importe</th>
                  <th className="w-12">
                    <span className="sr-only">Quitar</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filas.map((f, i) => (
                  <tr key={f.clave} className="align-top">
                    <td>
                      <select
                        name="productoId"
                        aria-label={`Producto de la fila ${i + 1}`}
                        value={f.productoId}
                        onChange={(e) => cambiarLinea(f.clave, { productoId: e.target.value })}
                        className="campo"
                      >
                        <option value="">Elige un producto…</option>
                        {productos.map((p) => (
                          <option key={p.id} value={p.id} disabled={p.stock === 0}>
                            {p.nombre} ({p.stock === 0 ? "agotado" : `stock ${p.stock}`})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="num pt-5 text-suave">{f.producto ? soles(f.producto.precio) : "—"}</td>
                    <td>
                      <input
                        name="cantidad"
                        type="number"
                        min={1}
                        step={1}
                        inputMode="numeric"
                        aria-label={`Cantidad de la fila ${i + 1}`}
                        value={f.cantidad}
                        onChange={(e) => cambiarLinea(f.clave, { cantidad: e.target.value })}
                        className="campo text-right tabular-nums"
                      />
                      {f.producto && f.cantidad > f.producto.stock && (
                        <p className="mt-1 text-[0.8125rem] text-peligro">Solo hay {f.producto.stock}</p>
                      )}
                    </td>
                    <td className="num pt-5 font-medium">{soles(f.importe)}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => setLineas((ls) => ls.filter((l) => l.clave !== f.clave))}
                        disabled={lineas.length === 1}
                        aria-label={`Quitar la fila ${i + 1}`}
                        className="grid size-11 place-items-center rounded-lg text-suave hover:bg-peligro-suave hover:text-peligro disabled:opacity-30 disabled:hover:bg-transparent"
                      >
                        <Trash className="size-[1.125rem]" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-linea px-5 py-3">
            <button
              type="button"
              onClick={() =>
                setLineas((ls) => [...ls, { clave: Math.max(...ls.map((l) => l.clave)) + 1, productoId: "", cantidad: "1" }])
              }
              className={`${claseBotonSecundario} h-10 px-4`}
            >
              <Plus className="size-[1.125rem]" />
              Agregar producto
            </button>
          </div>
        </Tarjeta>

        <Tarjeta titulo="Forma de pago" data-guia="condicion">
          <div className="space-y-4 px-5 py-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <OpcionPago
                valor="contado"
                actual={condicion}
                alElegir={setCondicion}
                titulo="Contado"
                detalle="El dinero entra a caja ahora."
              />
              <OpcionPago
                valor="credito"
                actual={condicion}
                alElegir={setCondicion}
                titulo="Crédito"
                detalle="Se crea una deuda por cobrar."
              />
            </div>
            {condicion === "credito" && (
              <div>
                <label htmlFor="vencimiento" className="mb-1.5 block text-[0.875rem] font-medium">
                  Fecha de vencimiento
                </label>
                <input
                  id="vencimiento"
                  name="vencimiento"
                  type="date"
                  min={sumarDias(hoy, 1)}
                  value={vencimiento}
                  onChange={(e) => setVencimiento(e.target.value)}
                  className="campo max-w-56 tabular-nums"
                />
              </div>
            )}
            {creditoNoPermitido && (
              <p className="flex items-start gap-2 text-[0.9375rem] text-peligro">
                <CircleAlert className="mt-0.5 size-[1.125rem] shrink-0" />
                No se puede dar crédito a «Cliente varios». Elige un cliente registrado o cambia a contado.
              </p>
            )}
          </div>
        </Tarjeta>
      </div>

      <Tarjeta titulo="Resumen" className="lg:sticky lg:top-6" data-guia="totales">
        <dl className="space-y-2 px-5 py-4 tabular-nums">
          <div className="flex justify-between text-suave">
            <dt>Base imponible</dt>
            <dd>{soles(base)}</dd>
          </div>
          <div className="flex justify-between text-suave">
            <dt>IGV (18 %)</dt>
            <dd>{soles(igv)}</dd>
          </div>
          <div className="flex items-baseline justify-between border-t border-linea pt-3">
            <dt className="font-medium">Total</dt>
            <dd className="text-[1.75rem] font-semibold tracking-tight">{soles(total)}</dd>
          </div>
        </dl>

        <div className="space-y-3 border-t border-linea px-5 py-4">
          {estado?.errores && (
            <div role="alert" className="rounded-lg border border-peligro/25 bg-peligro-suave px-3.5 py-3 text-[0.9375rem]">
              <p className="font-medium text-peligro">Corrige esto para guardar:</p>
              <ul className="mt-1 list-disc space-y-1 pl-5">
                {estado.errores.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
            </div>
          )}
          <button type="submit" disabled={guardando} className={`${claseBoton} w-full`} data-guia="guardar">
            {guardando ? "Guardando…" : "Guardar venta"}
          </button>
        </div>
      </Tarjeta>
    </form>
  );
}

function OpcionPago({
  valor,
  actual,
  alElegir,
  titulo,
  detalle,
}: {
  valor: "contado" | "credito";
  actual: string;
  alElegir: (v: "contado" | "credito") => void;
  titulo: string;
  detalle: string;
}) {
  const elegido = valor === actual;
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors ${
        elegido ? "border-accion bg-accion-suave" : "border-[#c3d0db] hover:bg-fila"
      }`}
    >
      <input
        type="radio"
        name="condicion"
        value={valor}
        checked={elegido}
        onChange={() => alElegir(valor)}
        className="mt-1 size-4 accent-accion"
      />
      <span>
        <span className="block font-medium">{titulo}</span>
        <span className="block text-[0.875rem] text-suave">{detalle}</span>
      </span>
    </label>
  );
}
