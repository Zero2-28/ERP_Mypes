// Ventas por día (una sola serie): columnas con tooltip al pasar el mouse o con el teclado.
import { soles } from "@/lib/dinero";
import { diaMes, diaSemana, hoyLima } from "@/lib/fechas";

const PASOS = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 50000]; // en soles

export function GraficoVentas({ serie }: { serie: { dia: string; total: number; cantidad: number }[] }) {
  const hoy = hoyLima();
  const maximo = Math.max(...serie.map((d) => d.total), 1);
  // Eje con 4 líneas en números redondos.
  const paso = PASOS.find((p) => p * 4 * 100 >= maximo) ?? PASOS[PASOS.length - 1];
  const tope = paso * 4 * 100;
  const marcas = [4, 3, 2, 1, 0].map((i) => i * paso);
  const diaMaximo = serie.find((d) => d.total === maximo)?.dia;

  return (
    <div>
      <div className="flex gap-3">
        {/* Eje Y */}
        <div className="relative h-60 w-14 shrink-0 text-right text-[0.8125rem] text-suave tabular-nums">
          {marcas.map((m) => (
            <span key={m} className="absolute right-0 -translate-y-1/2" style={{ top: `${100 - (m * 100 * 100) / tope}%` }}>
              {m.toLocaleString("en-US")}
            </span>
          ))}
        </div>

        <div className="relative flex-1">
          {/* Líneas guía */}
          <div className="absolute inset-x-0 top-0 h-60">
            {marcas.map((m) => (
              <div
                key={m}
                className={`absolute inset-x-0 border-t ${m === 0 ? "border-[#b9c7d3]" : "border-linea"}`}
                style={{ top: `${100 - (m * 100 * 100) / tope}%` }}
              />
            ))}
          </div>

          {/* Columnas */}
          <div className="relative flex h-60 items-end">
            {serie.map((d) => {
              const esHoy = d.dia === hoy;
              const etiqueta = esHoy || d.dia === diaMaximo;
              return (
                <div
                  key={d.dia}
                  tabIndex={0}
                  aria-label={`${diaSemana(d.dia)} ${diaMes(d.dia)}: ${soles(d.total)} en ${d.cantidad} ventas`}
                  className="group relative flex h-full flex-1 items-end justify-center outline-none"
                >
                  <div
                    className={`w-[min(1.5rem,60%)] rounded-t-sm transition-colors ${
                      esHoy ? "bg-marino" : "bg-accion group-hover:bg-accion-oscuro"
                    }`}
                    style={{ height: `${(d.total / tope) * 100}%` }}
                  />
                  {etiqueta && d.total > 0 && (
                    <span
                      className="absolute -translate-y-1.5 text-[0.8125rem] font-medium whitespace-nowrap tabular-nums"
                      style={{ bottom: `${(d.total / tope) * 100}%` }}
                    >
                      {soles(d.total).replace("S/ ", "")}
                    </span>
                  )}
                  {/* Tooltip */}
                  <div
                    className="pointer-events-none absolute z-10 hidden rounded-lg bg-marino px-3 py-2 text-[0.8125rem] whitespace-nowrap text-white shadow-lg group-hover:block group-focus-visible:block"
                    style={{ bottom: `calc(${(d.total / tope) * 100}% + 0.5rem)` }}
                  >
                    <p className="font-medium">
                      {esHoy ? "Hoy" : diaSemana(d.dia)} {diaMes(d.dia)}
                    </p>
                    <p className="tabular-nums">{soles(d.total)}</p>
                    <p className="text-white/70">
                      {d.cantidad} {d.cantidad === 1 ? "venta" : "ventas"}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Eje X */}
          <div className="mt-2 flex">
            {serie.map((d) => {
              const esHoy = d.dia === hoy;
              return (
                <div key={d.dia} className="min-w-0 flex-1 text-center text-[0.8125rem] leading-tight">
                  <span className={`hidden sm:block ${esHoy ? "font-semibold text-tinta" : "text-suave"}`}>
                    {esHoy ? "Hoy" : diaSemana(d.dia)}
                  </span>
                  <span className={`block tabular-nums ${esHoy ? "font-semibold text-tinta" : "text-suave"}`}>
                    {Number(d.dia.slice(8, 10))}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Versión en tabla para lectores de pantalla */}
      <table className="sr-only">
        <caption>Ventas por día</caption>
        <thead>
          <tr>
            <th>Día</th>
            <th>Total</th>
            <th>Ventas</th>
          </tr>
        </thead>
        <tbody>
          {serie.map((d) => (
            <tr key={d.dia}>
              <td>{diaMes(d.dia)}</td>
              <td>{soles(d.total)}</td>
              <td>{d.cantidad}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
