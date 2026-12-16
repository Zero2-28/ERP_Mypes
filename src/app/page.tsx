import Link from "next/link";
import type { ReactNode } from "react";
import { HandCoins, Package, ReceiptText, TriangleExclamationPoint, Wallet } from "lucide-react";
import { GraficoVentas } from "@/components/GraficoVentas";
import { Aviso, Encabezado, Tarjeta, claseEnlace } from "@/components/ui";
import { KipuFigura } from "@/kipu/KipuFigura";
import { sugerencias } from "@/kipu/motor";
import { caja, deudaPorCliente, productosStockBajo, ventasDeHoy, ventasPorDia } from "@/lib/consultas";
import { soles } from "@/lib/dinero";
import { fechaLarga } from "@/lib/fechas";

export default function Inicio() {
  const hoy = ventasDeHoy();
  const dinero = caja();
  const deudores = deudaPorCliente();
  const porCobrar = deudores.reduce((s, d) => s + d.saldo, 0);
  const vencido = deudores.reduce((s, d) => s + d.vencido, 0);
  const bajos = productosStockBajo();
  const serie = ventasPorDia(14);
  const ideas = sugerencias();

  return (
    <>
      <Encabezado titulo="Inicio" descripcion={`Resumen del negocio al ${fechaLarga()}`} />

      {bajos.length > 0 && (
        <Aviso tono="peligro" icono={<TriangleExclamationPoint className="size-5" />}>
          <p className="font-medium text-peligro">
            {bajos.length === 1 ? "1 producto con stock bajo" : `${bajos.length} productos con stock bajo`}
          </p>
          <ul className="mt-0.5">
            {bajos.map((p) => (
              <li key={p.id}>
                <strong className="font-medium">{p.nombre}</strong>: quedan {p.stock} y el mínimo es {p.stock_minimo}.{" "}
                <Link href="/inventario" className={claseEnlace}>
                  Ver inventario
                </Link>
              </li>
            ))}
          </ul>
        </Aviso>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Indicador
          icono={<ReceiptText />}
          titulo="Ventas de hoy"
          valor={soles(hoy.total)}
          detalle={hoy.cantidad === 1 ? "1 venta registrada" : `${hoy.cantidad} ventas registradas`}
        />
        <Indicador
          icono={<Wallet />}
          titulo="Dinero en caja"
          valor={soles(dinero.saldo)}
          detalle={`Hoy entraron ${soles(dinero.ingresosHoy)}`}
          data-guia="caja"
        />
        <Indicador
          icono={<HandCoins />}
          titulo="Total por cobrar"
          valor={soles(porCobrar)}
          detalle={vencido > 0 ? <span className="text-peligro">{soles(vencido)} vencido</span> : "Nada vencido"}
        />
        <Indicador
          icono={<Package />}
          titulo="Stock bajo"
          valor={bajos.length === 1 ? "1 producto" : `${bajos.length} productos`}
          detalle={bajos.length > 0 ? bajos.map((p) => p.nombre).join(", ") : "Todo en orden"}
          alerta={bajos.length > 0}
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Tarjeta
          titulo="Ventas de los últimos 14 días"
          descripcion="Total diario en soles, IGV incluido"
          className="xl:col-span-2"
        >
          <div className="px-5 pt-8 pb-5">
            <GraficoVentas serie={serie} />
          </div>
        </Tarjeta>

        <Tarjeta
          titulo="Sugerencias de Kipu"
          descripcion="Salen de reglas sobre tus datos"
          accion={
            <span className="grid size-11 place-items-center rounded-full bg-[#fdf3d6]">
              <KipuFigura className="size-10" quieto />
            </span>
          }
        >
          {ideas.length === 0 ? (
            <p className="px-5 py-6 text-suave">Todo en orden: no hay deudas vencidas ni productos en su mínimo.</p>
          ) : (
            <ul className="divide-y divide-linea">
              {ideas.map((s) => (
                <li key={s.titulo} className="flex gap-3 px-5 py-4">
                  <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-fila text-marino">
                    {s.href === "/inventario" ? <Package className="size-[1.125rem]" /> : <HandCoins className="size-[1.125rem]" />}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium">{s.titulo}</p>
                    <p className="text-[0.9375rem] text-suave">{s.porque}</p>
                    <Link href={s.href} className={`mt-1 inline-block text-[0.9375rem] ${claseEnlace}`}>
                      {s.accion} →
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>
    </>
  );
}

function Indicador({
  icono,
  titulo,
  valor,
  detalle,
  alerta = false,
  ...props
}: {
  icono: ReactNode;
  titulo: string;
  valor: string;
  detalle: ReactNode;
  alerta?: boolean;
  "data-guia"?: string;
}) {
  return (
    <section className="min-w-0 rounded-xl border border-linea bg-white px-5 py-4" {...props}>
      <div className="flex items-center gap-2 text-[0.875rem] font-medium text-suave [&_svg]:size-[1.125rem]">
        <span className={alerta ? "text-peligro" : "text-accion"}>{icono}</span>
        {titulo}
      </div>
      <p className={`mt-2 text-[1.75rem] font-semibold tracking-tight tabular-nums ${alerta ? "text-peligro" : ""}`}>
        {valor}
      </p>
      <p className="mt-0.5 truncate text-[0.875rem] text-suave">{detalle}</p>
    </section>
  );
}
