"use client";

import { startTransition, useActionState, useEffect, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import { guardarCobro } from "@/app/acciones";
import { claseBoton, claseBotonSecundario } from "@/components/ui";
import { soles } from "@/lib/dinero";

type Props = { ventaId: number; comprobante: string; cliente: string; saldo: number; guia?: boolean };

export function BotonCobro({ ventaId, comprobante, cliente, saldo, guia }: Props) {
  const [abierto, setAbierto] = useState(false);
  const [monto, setMonto] = useState((saldo / 100).toFixed(2));
  const [estado, enviar, guardando] = useActionState(guardarCobro, null);

  useEffect(() => {
    if (!abierto) return;
    const alPulsar = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [abierto]);

  function alEnviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const datos = new FormData(e.currentTarget);
    startTransition(() => enviar(datos));
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMonto((saldo / 100).toFixed(2));
          setAbierto(true);
        }}
        className={`${claseBoton} h-10 px-4 text-[0.9375rem]`}
        data-guia={guia ? "boton-cobro" : undefined}
      >
        Registrar cobro
      </button>

      {abierto && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-marino/45 p-4" onClick={() => setAbierto(false)}>
          <form
            onSubmit={alEnviar}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby={`cobro-${ventaId}`}
            className="w-full max-w-md rounded-2xl bg-white text-left shadow-2xl"
          >
            <header className="flex items-start justify-between gap-3 border-b border-linea px-5 py-4">
              <div>
                <h2 id={`cobro-${ventaId}`} className="text-lg font-semibold">
                  Registrar cobro
                </h2>
                <p className="text-[0.9375rem] text-suave">
                  {cliente} · {comprobante}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAbierto(false)}
                aria-label="Cerrar"
                className="grid size-10 place-items-center rounded-lg text-suave hover:bg-fila"
              >
                <X className="size-5" />
              </button>
            </header>

            <div className="space-y-4 px-5 py-4">
              <p className="flex justify-between rounded-lg bg-fila px-3.5 py-2.5 tabular-nums">
                <span className="text-suave">Saldo pendiente</span>
                <span className="font-semibold">{soles(saldo)}</span>
              </p>
              <input type="hidden" name="ventaId" value={ventaId} />
              <div>
                <label htmlFor={`monto-${ventaId}`} className="mb-1.5 block text-[0.875rem] font-medium">
                  Monto que te pagaron (S/)
                </label>
                <div className="flex gap-2">
                  <input
                    id={`monto-${ventaId}`}
                    name="monto"
                    type="number"
                    min="0.01"
                    step="0.01"
                    inputMode="decimal"
                    value={monto}
                    onChange={(e) => setMonto(e.target.value)}
                    autoFocus
                    className="campo text-right text-lg tabular-nums"
                  />
                  <button type="button" onClick={() => setMonto((saldo / 100).toFixed(2))} className={claseBotonSecundario}>
                    Todo
                  </button>
                </div>
                <p className="mt-1.5 text-[0.875rem] text-suave">Puedes cobrar todo o una parte. El monto se suma a la caja.</p>
              </div>

              {estado?.errores && (
                <div role="alert" className="rounded-lg border border-peligro/25 bg-peligro-suave px-3.5 py-3 text-[0.9375rem]">
                  {estado.errores.map((e) => (
                    <p key={e}>{e}</p>
                  ))}
                </div>
              )}
            </div>

            <footer className="flex justify-end gap-2 border-t border-linea px-5 py-4">
              <button type="button" onClick={() => setAbierto(false)} className={claseBotonSecundario}>
                Cancelar
              </button>
              <button type="submit" disabled={guardando} className={claseBoton}>
                {guardando ? "Guardando…" : "Registrar cobro"}
              </button>
            </footer>
          </form>
        </div>
      )}
    </>
  );
}
