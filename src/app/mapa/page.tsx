import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Encabezado, Insignia } from "@/components/ui";

type Estado = "Listo" | "Básico" | "Planificado";

const MODULOS: { codigo: string; nombre: string; estado: Estado; detalle: string; href?: string }[] = [
  { codigo: "M01", nombre: "Configuración general", estado: "Planificado", detalle: "Datos de la empresa, series de comprobantes y parámetros." },
  { codigo: "M02", nombre: "Seguridad y accesos", estado: "Planificado", detalle: "Usuarios, roles y permisos por pantalla." },
  { codigo: "M03", nombre: "Maestro de terceros", estado: "Básico", detalle: "Clientes con RUC o DNI, usados en las ventas.", href: "/ventas/nueva" },
  { codigo: "M04", nombre: "Ventas y facturación", estado: "Listo", detalle: "Boletas y facturas, contado o crédito, IGV en vivo.", href: "/ventas" },
  { codigo: "M05", nombre: "Compras y abastecimiento", estado: "Planificado", detalle: "Órdenes de compra y recepción de mercadería." },
  { codigo: "M06", nombre: "Inventarios y almacenes", estado: "Listo", detalle: "Stock, mínimos, alertas e historial de movimientos.", href: "/inventario" },
  { codigo: "M07", nombre: "Caja y tesorería", estado: "Básico", detalle: "Saldo de caja con ingresos por ventas y cobros.", href: "/" },
  { codigo: "M08", nombre: "Bancos", estado: "Planificado", detalle: "Cuentas bancarias, depósitos y conciliación." },
  { codigo: "M09", nombre: "Cuentas por cobrar", estado: "Listo", detalle: "Deuda por cliente, atrasos y cobros parciales.", href: "/cuentas-por-cobrar" },
  { codigo: "M10", nombre: "Cuentas por pagar", estado: "Planificado", detalle: "Deudas con proveedores y calendario de pagos." },
  { codigo: "M11", nombre: "Producción y costos", estado: "Planificado", detalle: "Recetas, órdenes de producción y costo unitario." },
  { codigo: "M12", nombre: "Recursos humanos", estado: "Planificado", detalle: "Personal, asistencia y planilla." },
  { codigo: "M13", nombre: "Contabilidad", estado: "Planificado", detalle: "Asientos automáticos, libros y estados financieros." },
  { codigo: "M14", nombre: "Tributación", estado: "Planificado", detalle: "Registro de ventas y compras, declaraciones mensuales." },
  { codigo: "M15", nombre: "Finanzas y presupuesto", estado: "Planificado", detalle: "Flujo de caja proyectado y presupuesto anual." },
  { codigo: "M16", nombre: "Activos fijos", estado: "Planificado", detalle: "Registro de bienes y depreciación." },
  { codigo: "M17", nombre: "Gestión documentaria", estado: "Planificado", detalle: "Archivo digital de comprobantes y contratos." },
  { codigo: "M18", nombre: "Reportes e inteligencia de negocio", estado: "Básico", detalle: "Indicadores del día, gráfico de ventas y Kipu.", href: "/" },
  { codigo: "M19", nombre: "Auditoría y control interno", estado: "Planificado", detalle: "Bitácora de cambios y controles por usuario." },
  { codigo: "M20", nombre: "Integraciones", estado: "Planificado", detalle: "Facturación electrónica, bancos y tiendas en línea." },
];

const GRUPOS: { estado: Estado; tono: "exito" | "info" | "neutro"; descripcion: string }[] = [
  { estado: "Listo", tono: "exito", descripcion: "Funciona de punta a punta en esta maqueta." },
  { estado: "Básico", tono: "info", descripcion: "Tiene lo mínimo y se usa desde otras pantallas." },
  { estado: "Planificado", tono: "neutro", descripcion: "Diseñado en el alcance, todavía sin construir." },
];

const COLOR: Record<Estado, string> = { Listo: "bg-accion", Básico: "bg-marino", Planificado: "bg-[#cfd9e2]" };

export default function Mapa() {
  return (
    <>
      <Encabezado
        titulo="Mapa del proyecto"
        descripcion="Los 20 módulos del ERP y en qué estado está cada uno en esta maqueta"
      />

      {/* Avance: una barra con los tres estados */}
      <div className="mb-8 rounded-xl border border-linea bg-white px-5 py-4">
        <div className="flex h-3 gap-0.5 overflow-hidden rounded-full">
          {GRUPOS.map((g) => {
            const n = MODULOS.filter((m) => m.estado === g.estado).length;
            const color = COLOR[g.estado];
            return <div key={g.estado} className={color} style={{ width: `${(n / MODULOS.length) * 100}%` }} />;
          })}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-[0.9375rem]">
          {GRUPOS.map((g) => {
            const n = MODULOS.filter((m) => m.estado === g.estado).length;
            const color = COLOR[g.estado];
            return (
              <span key={g.estado} className="inline-flex items-center gap-2">
                <span className={`size-2.5 rounded-full ${color}`} />
                <span className="font-medium">{g.estado}</span>
                <span className="text-suave tabular-nums">{n} de 20</span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="space-y-8">
        {GRUPOS.map((g) => (
          <section key={g.estado}>
            <div className="mb-3 flex items-baseline gap-3">
              <h2 className="text-lg font-semibold">{g.estado}</h2>
              <p className="text-[0.9375rem] text-suave">{g.descripcion}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {MODULOS.filter((m) => m.estado === g.estado).map((m) => {
                const contenido = (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[0.875rem] font-medium text-suave tabular-nums">{m.codigo}</span>
                      <Insignia tono={g.tono}>{m.estado}</Insignia>
                    </div>
                    <p className="mt-2 font-semibold">{m.nombre}</p>
                    <p className="mt-1 text-[0.9375rem] text-suave">{m.detalle}</p>
                    {m.href && (
                      <span className="mt-2 inline-flex items-center gap-1 text-[0.9375rem] font-medium text-accion">
                        Abrir <ArrowRight className="size-4" />
                      </span>
                    )}
                  </>
                );
                const clase = `block h-full rounded-xl border bg-white px-4 py-3.5 ${
                  g.estado === "Planificado" ? "border-dashed border-[#c3d0db] bg-white/60" : "border-linea"
                }`;
                return (
                  <li key={m.codigo}>
                    {m.href ? (
                      <Link href={m.href} className={`${clase} transition-transform hover:-translate-y-0.5 hover:border-accion/50`}>
                        {contenido}
                      </Link>
                    ) : (
                      <div className={clase}>{contenido}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
