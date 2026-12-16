import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { Encabezado, Insignia, Tarjeta, claseEnlace } from "@/components/ui";
import { movimientosStock, productos } from "@/lib/consultas";
import { soles } from "@/lib/dinero";
import { fechaHora } from "@/lib/fechas";

export default function Inventario() {
  const lista = productos();
  const bajos = lista.filter((p) => p.stock <= p.stock_minimo).length;
  const movimientos = movimientosStock(40);

  return (
    <>
      <Encabezado
        titulo="Inventario"
        descripcion={`${lista.length} productos · ${bajos === 1 ? "1 con stock bajo" : `${bajos} con stock bajo`}`}
      />

      <Tarjeta titulo="Productos" descripcion="El estado compara el stock con el mínimo de cada producto">
        <div className="overflow-x-auto">
          <table className="tabla">
            <thead>
              <tr>
                <th>Código</th>
                <th>Producto</th>
                <th>Unidad</th>
                <th className="num">Precio</th>
                <th className="num">Stock</th>
                <th className="num">Mínimo</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {lista.map((p) => {
                const bajo = p.stock <= p.stock_minimo;
                return (
                  <tr key={p.id}>
                    <td className="text-suave tabular-nums">{p.codigo}</td>
                    <td className="font-medium">{p.nombre}</td>
                    <td className="text-suave">{p.unidad}</td>
                    <td className="num">{soles(p.precio)}</td>
                    <td className={`num font-semibold ${bajo ? "text-peligro" : ""}`}>{p.stock}</td>
                    <td className="num text-suave">{p.stock_minimo}</td>
                    <td>
                      {p.stock === 0 ? (
                        <Insignia tono="peligro">Agotado</Insignia>
                      ) : bajo ? (
                        <Insignia tono="peligro">Stock bajo</Insignia>
                      ) : (
                        <Insignia tono="exito">Normal</Insignia>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Tarjeta>

      <Tarjeta titulo="Historial de movimientos" descripcion="Los 40 más recientes" className="mt-4">
        <div className="overflow-x-auto">
          <table className="tabla">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Producto</th>
                <th>Movimiento</th>
                <th className="num">Cantidad</th>
                <th className="num">Stock después</th>
                <th>Motivo</th>
              </tr>
            </thead>
            <tbody>
              {movimientos.map((m) => (
                <tr key={m.id}>
                  <td className="whitespace-nowrap text-suave tabular-nums">{fechaHora(m.fecha)}</td>
                  <td>{m.producto}</td>
                  <td>
                    {m.tipo === "entrada" ? (
                      <span className="inline-flex items-center gap-1.5 text-accion-oscuro">
                        <ArrowDownLeft className="size-4" /> Entrada
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-marino">
                        <ArrowUpRight className="size-4" /> Salida
                      </span>
                    )}
                  </td>
                  <td className="num font-medium">{m.tipo === "entrada" ? `+${m.cantidad}` : `−${m.cantidad}`}</td>
                  <td className="num">{m.stock_despues}</td>
                  <td>
                    {m.venta_id ? (
                      <Link href={`/ventas/${m.venta_id}`} className={claseEnlace}>
                        {m.motivo}
                      </Link>
                    ) : (
                      m.motivo
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tarjeta>
    </>
  );
}
