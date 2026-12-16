import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { BotonCobro } from "@/components/BotonCobro";
import { Aviso, Encabezado, Insignia, Tarjeta, claseEnlace } from "@/components/ui";
import { caja, cobro, deudaPorCliente, deudasPendientes } from "@/lib/consultas";
import { soles } from "@/lib/dinero";
import { fechaCorta } from "@/lib/fechas";

function Atraso({ dias }: { dias: number }) {
  if (dias > 0) return <Insignia tono="peligro">{dias === 1 ? "1 día" : `${dias} días`}</Insignia>;
  if (dias === 0) return <Insignia tono="info">Vence hoy</Insignia>;
  return <span className="text-suave">Al día</span>;
}

export default async function CuentasPorCobrar({ searchParams }: PageProps<"/cuentas-por-cobrar">) {
  const { cobro: cobroId } = await searchParams;
  const registrado = cobroId ? cobro(Number(cobroId)) : undefined;
  const porCliente = deudaPorCliente();
  const documentos = deudasPendientes();
  const total = porCliente.reduce((s, c) => s + c.saldo, 0);
  const vencido = porCliente.reduce((s, c) => s + c.vencido, 0);

  return (
    <>
      <Encabezado
        titulo="Cuentas por cobrar"
        descripcion={
          total > 0 ? `Te deben ${soles(total)} · ${soles(vencido)} vencido` : "No hay deudas pendientes"
        }
      />

      {registrado && (
        <Aviso tono="exito" icono={<CircleCheck className="size-5" />}>
          <p className="font-medium text-accion-oscuro">
            Cobro registrado: {soles(registrado.monto)} de {registrado.cliente} ({registrado.comprobante}).
          </p>
          <p>
            {registrado.saldo === 0
              ? "La deuda de este comprobante quedó en cero."
              : `Saldo pendiente: ${soles(registrado.saldo)}.`}{" "}
            Caja ahora: <strong className="font-medium">{soles(caja().saldo)}</strong>.
          </p>
        </Aviso>
      )}

      <Tarjeta titulo="Deuda por cliente" data-guia="deuda-clientes">
        {porCliente.length === 0 ? (
          <p className="px-5 py-6 text-suave">Nadie te debe: todas las ventas al crédito están pagadas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th className="num">Comprobantes</th>
                  <th>Próximo vencimiento</th>
                  <th>Días de atraso</th>
                  <th className="num">Debe</th>
                </tr>
              </thead>
              <tbody>
                {porCliente.map((c) => (
                  <tr key={c.cliente_id}>
                    <td className="font-medium">{c.cliente}</td>
                    <td className="num">{c.documentos}</td>
                    <td className="tabular-nums">{fechaCorta(c.proximoVencimiento)}</td>
                    <td>
                      <Atraso dias={c.atraso} />
                    </td>
                    <td className="num font-semibold">{soles(c.saldo)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Tarjeta>

      {documentos.length > 0 && (
        <Tarjeta titulo="Comprobantes por cobrar" descripcion="Cobra el total o una parte de cada uno" className="mt-4">
          <div className="relative overflow-x-auto">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Comprobante</th>
                  <th>Cliente</th>
                  <th>Vence</th>
                  <th>Días de atraso</th>
                  <th className="num">Total</th>
                  <th className="num">Cobrado</th>
                  <th className="num">Saldo</th>
                  <th>
                    <span className="sr-only">Acción</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {documentos.map((d, i) => (
                  <tr key={d.venta_id}>
                    <td>
                      <Link href={`/ventas/${d.venta_id}`} className={`tabular-nums ${claseEnlace}`}>
                        {d.comprobante}
                      </Link>
                    </td>
                    <td>{d.cliente}</td>
                    <td className="tabular-nums">{fechaCorta(d.vencimiento)}</td>
                    <td>
                      <Atraso dias={d.atraso} />
                    </td>
                    <td className="num">{soles(d.total)}</td>
                    <td className="num text-suave">{soles(d.cobrado)}</td>
                    <td className="num font-semibold">{soles(d.saldo)}</td>
                    <td className="text-right">
                      <BotonCobro
                        ventaId={d.venta_id}
                        comprobante={d.comprobante}
                        cliente={d.cliente}
                        saldo={d.saldo}
                        guia={i === 0}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Tarjeta>
      )}
    </>
  );
}
