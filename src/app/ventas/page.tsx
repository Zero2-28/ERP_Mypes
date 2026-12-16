import Link from "next/link";
import { Plus } from "lucide-react";
import { Encabezado, Insignia, Tarjeta, claseBoton, claseEnlace } from "@/components/ui";
import { ventas, type VentaFila } from "@/lib/consultas";
import { soles } from "@/lib/dinero";
import { fechaHora, hoyLima } from "@/lib/fechas";

function estado(v: VentaFila) {
  if (v.condicion === "contado" || v.saldo === 0) return <Insignia tono="exito">Pagada</Insignia>;
  if (v.vencimiento! < hoyLima()) return <Insignia tono="peligro">Vencida</Insignia>;
  return <Insignia tono="info">Por cobrar</Insignia>;
}

export default function Ventas() {
  const lista = ventas();
  const total = lista.reduce((s, v) => s + v.total, 0);

  return (
    <>
      <Encabezado titulo="Ventas" descripcion={`${lista.length} comprobantes por ${soles(total)}`}>
        <Link href="/ventas/nueva" className={claseBoton} data-guia="nueva-venta">
          <Plus className="size-5" />
          Nueva venta
        </Link>
      </Encabezado>

      <Tarjeta>
        <div className="overflow-x-auto">
          <table className="tabla">
            <thead>
              <tr>
                <th>Comprobante</th>
                <th>Fecha</th>
                <th>Cliente</th>
                <th>Condición</th>
                <th>Estado</th>
                <th className="num">Total</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((v) => (
                <tr key={v.id}>
                  <td>
                    <Link href={`/ventas/${v.id}`} className={`tabular-nums ${claseEnlace}`}>
                      {v.comprobante}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap text-suave tabular-nums">{fechaHora(v.fecha)}</td>
                  <td>{v.cliente}</td>
                  <td>{v.condicion === "contado" ? "Contado" : "Crédito"}</td>
                  <td>{estado(v)}</td>
                  <td className="num font-medium">{soles(v.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tarjeta>
    </>
  );
}
