"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { X } from "lucide-react";
import { preguntarAKipu } from "@/app/acciones";
import { GUIAS } from "./guias";
import { KipuFigura } from "./KipuFigura";
import type { Guia, Respuesta } from "./motor";

type Mensaje = { de: "kipu"; respuesta: Respuesta } | { de: "usuario"; texto: string };

const SALUDO: Mensaje = {
  de: "kipu",
  respuesta: { texto: "Hola, soy Kipu. Te ayudo con los números de tu negocio. Elige una pregunta." },
};

export function KipuWidget({ preguntas }: { preguntas: readonly string[] }) {
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([SALUDO]);
  const [pensando, setPensando] = useState(false);
  const [guia, setGuia] = useState<{ tipo: Guia; paso: number } | null>(null);
  const listaRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    listaRef.current?.scrollTo({ top: listaRef.current.scrollHeight, behavior: "smooth" });
  }, [mensajes, pensando, abierto]);

  async function preguntar(pregunta: string) {
    setMensajes((m) => [...m, { de: "usuario", texto: pregunta }]);
    setPensando(true);
    let respuesta: Respuesta;
    try {
      respuesta = await preguntarAKipu(pregunta);
    } catch {
      respuesta = { texto: "No pude leer los datos en este momento. Intenta otra vez." };
    }
    setPensando(false);
    setMensajes((m) => [...m, { de: "kipu", respuesta }]);
    if (respuesta.guia) {
      const tipo = respuesta.guia;
      setTimeout(() => {
        setAbierto(false);
        irAPaso(tipo, 0);
      }, 900);
    }
  }

  function irAPaso(tipo: Guia, paso: number) {
    setGuia({ tipo, paso });
    const ruta = GUIAS[tipo][paso].ruta;
    if (window.location.pathname !== ruta) router.push(ruta);
  }

  return (
    <>
      {guia && <GuiaEnPantalla tipo={guia.tipo} paso={guia.paso} irAPaso={irAPaso} cerrar={() => setGuia(null)} />}

      {abierto && (
        <div
          role="dialog"
          aria-label="Chat con Kipu"
          className="fixed right-3 bottom-24 left-3 z-40 flex max-h-[calc(100dvh-8rem)] flex-col overflow-hidden rounded-2xl border border-linea bg-white shadow-2xl shadow-marino/20 sm:left-auto sm:w-100 md:right-6 md:max-h-[min(42rem,calc(100dvh-8rem))]"
        >
          <header className="flex items-center gap-3 border-b border-linea px-4 py-3">
            <span className="grid size-11 place-items-center rounded-full bg-[#fdf3d6]">
              <KipuFigura className="size-10" quieto />
            </span>
            <div className="flex-1 leading-tight">
              <p className="font-semibold">Kipu</p>
              <p className="text-[0.8125rem] text-suave">Tu asistente del ERP</p>
            </div>
            <button
              onClick={() => setAbierto(false)}
              aria-label="Cerrar chat"
              className="grid size-10 place-items-center rounded-lg text-suave hover:bg-fila hover:text-tinta"
            >
              <X className="size-5" />
            </button>
          </header>

          <div ref={listaRef} className="flex-1 space-y-3 overflow-y-auto bg-fila px-4 py-4" aria-live="polite">
            {mensajes.map((m, i) =>
              m.de === "usuario" ? (
                <p key={i} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-accion px-3.5 py-2 text-white">
                  {m.texto}
                </p>
              ) : (
                <BurbujaKipu key={i} respuesta={m.respuesta} />
              ),
            )}
            {pensando && (
              <p className="w-fit rounded-2xl rounded-bl-md border border-linea bg-white px-3.5 py-2 text-suave">
                Revisando los datos…
              </p>
            )}
          </div>

          <div className="border-t border-linea px-4 pt-3 pb-2">
            <div className="flex flex-wrap gap-1.5">
              {preguntas.map((p) => (
                <button
                  key={p}
                  onClick={() => preguntar(p)}
                  disabled={pensando}
                  className="rounded-full border border-accion/35 px-3 py-1.5 text-[0.875rem] text-accion-oscuro transition-colors hover:bg-accion-suave disabled:opacity-50"
                >
                  {p}
                </button>
              ))}
            </div>
            <p className="mt-2.5 text-center text-[0.75rem] text-suave">
              Versión demo: respuestas por reglas sobre datos del ERP
            </p>
          </div>
        </div>
      )}

      <button
        onClick={() => setAbierto((a) => !a)}
        aria-label={abierto ? "Cerrar chat con Kipu" : "Abrir chat con Kipu"}
        aria-expanded={abierto}
        className="fixed right-4 bottom-4 z-40 grid size-18 place-items-center rounded-full border-2 border-kipu bg-white shadow-lg shadow-marino/20 transition-transform hover:-translate-y-0.5 md:right-6 md:bottom-6"
      >
        <KipuFigura className="size-16" />
      </button>
    </>
  );
}

function BurbujaKipu({ respuesta }: { respuesta: Respuesta }) {
  return (
    <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-linea bg-white px-3.5 py-2.5">
      <p>{respuesta.texto}</p>
      {respuesta.lista && (
        <ul className="mt-2 space-y-1.5">
          {respuesta.lista.map((item, i) => (
            <li key={i} className="border-l-2 border-kipu pl-2.5 leading-snug">
              {item.href ? (
                <Link href={item.href} className="font-medium text-accion hover:underline">
                  {item.texto}
                </Link>
              ) : (
                <span className="font-medium">{item.texto}</span>
              )}
              {item.detalle && <span className="block text-[0.875rem] text-suave">{item.detalle}</span>}
            </li>
          ))}
        </ul>
      )}
      {respuesta.enlace && (
        <Link href={respuesta.enlace.href} className="mt-2 inline-block font-medium text-accion hover:underline">
          {respuesta.enlace.texto} →
        </Link>
      )}
    </div>
  );
}

// Resalta el elemento del paso actual y muestra la indicación de Kipu al lado.
function GuiaEnPantalla({
  tipo,
  paso,
  irAPaso,
  cerrar,
}: {
  tipo: Guia;
  paso: number;
  irAPaso: (tipo: Guia, paso: number) => void;
  cerrar: () => void;
}) {
  const ruta = usePathname();
  const pasos = GUIAS[tipo];
  // Si el usuario pulsó el botón resaltado y cambió de pantalla, seguimos desde el paso de esa pantalla.
  const actual =
    pasos[paso].ruta !== ruta ? Math.max(paso, pasos.findIndex((p, i) => i >= paso && p.ruta === ruta)) : paso;
  const { objetivo, texto } = pasos[actual];
  const [caja, setCaja] = useState<DOMRect | null>(null);

  useEffect(() => {
    let elemento: Element | null = null;
    let intentos = 0;
    const medir = () => setCaja(elemento ? elemento.getBoundingClientRect() : null);
    const buscar = setInterval(() => {
      elemento = document.querySelector(`[data-guia="${objetivo}"]`);
      if (elemento || ++intentos > 30) {
        clearInterval(buscar);
        elemento?.scrollIntoView({ block: "center", behavior: "smooth" });
        setTimeout(medir, 350);
        medir();
      }
    }, 100);
    window.addEventListener("scroll", medir, true);
    window.addEventListener("resize", medir);
    return () => {
      clearInterval(buscar);
      window.removeEventListener("scroll", medir, true);
      window.removeEventListener("resize", medir);
    };
  }, [objetivo, ruta]);

  const ultimo = actual === pasos.length - 1;
  const margen = 8;
  const debajo = caja ? caja.bottom + 200 < window.innerHeight : true;
  const estiloNota: CSSProperties = caja
    ? {
        left: Math.max(12, Math.min(caja.left, window.innerWidth - 400)),
        top: debajo ? caja.bottom + margen + 10 : undefined,
        bottom: debajo ? undefined : window.innerHeight - caja.top + margen + 10,
      }
    : { left: "50%", bottom: 112, transform: "translateX(-50%)" };

  return (
    <>
      {caja && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-30 rounded-xl transition-all duration-300"
          style={{
            left: caja.left - margen,
            top: caja.top - margen,
            width: caja.width + margen * 2,
            height: caja.height + margen * 2,
            // Anillo amarillo de Kipu y el resto de la pantalla oscurecido.
            boxShadow: "0 0 0 4px var(--color-kipu), 0 0 0 9999px rgb(17 45 66 / 0.35)",
          }}
        />
      )}
      <div
        role="status"
        className="fixed z-50 w-[min(21rem,calc(100vw-1.5rem))] rounded-2xl border border-linea bg-white p-4 shadow-2xl shadow-marino/25"
        style={estiloNota}
      >
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#fdf3d6]">
            <KipuFigura className="size-9" quieto />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[0.8125rem] font-medium text-suave">
              Paso {actual + 1} de {pasos.length}
            </p>
            <p className="mt-0.5 leading-snug">{texto}</p>
          </div>
          <button onClick={cerrar} aria-label="Salir de la guía" className="-mt-1 -mr-1 grid size-8 place-items-center rounded-lg text-suave hover:bg-fila">
            <X className="size-4" />
          </button>
        </div>
        <div className="mt-3 flex justify-end gap-2">
          {actual > 0 && (
            <button
              onClick={() => irAPaso(tipo, actual - 1)}
              className="h-9 rounded-lg border border-[#c3d0db] px-3 text-[0.875rem] font-medium hover:bg-fila"
            >
              Anterior
            </button>
          )}
          <button
            onClick={() => (ultimo ? cerrar() : irAPaso(tipo, actual + 1))}
            className="h-9 rounded-lg bg-accion px-4 text-[0.875rem] font-medium text-white hover:bg-accion-oscuro"
          >
            {ultimo ? "Terminar" : "Siguiente"}
          </button>
        </div>
      </div>
    </>
  );
}
