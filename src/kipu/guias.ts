import type { Guia } from "./motor";

// Cada paso lleva a una pantalla y resalta el elemento con data-guia="objetivo".
export type Paso = { ruta: string; objetivo: string; texto: string };

export const GUIAS: Record<Guia, Paso[]> = {
  venta: [
    { ruta: "/ventas", objetivo: "nueva-venta", texto: "Pulsa «Nueva venta» para abrir el formulario." },
    { ruta: "/ventas/nueva", objetivo: "cliente", texto: "Elige el cliente. A «Cliente varios» solo se le vende al contado." },
    {
      ruta: "/ventas/nueva",
      objetivo: "productos",
      texto: "Agrega los productos y la cantidad. No puedes vender más de lo que hay en stock.",
    },
    {
      ruta: "/ventas/nueva",
      objetivo: "condicion",
      texto: "Elige contado o crédito. Si es crédito, pon la fecha de vencimiento.",
    },
    { ruta: "/ventas/nueva", objetivo: "totales", texto: "La base, el IGV y el total se calculan solos mientras escribes." },
    {
      ruta: "/ventas/nueva",
      objetivo: "guardar",
      texto: "Pulsa «Guardar venta». Verás qué cambió en el ERP: comprobante, stock y caja o deuda.",
    },
  ],
  cobro: [
    {
      ruta: "/cuentas-por-cobrar",
      objetivo: "deuda-clientes",
      texto: "Aquí ves cuánto te debe cada cliente y cuántos días de atraso lleva.",
    },
    {
      ruta: "/cuentas-por-cobrar",
      objetivo: "boton-cobro",
      texto: "Pulsa «Registrar cobro» en la deuda que te pagaron. Puedes cobrar todo o una parte.",
    },
    { ruta: "/", objetivo: "caja", texto: "Cada cobro se suma aquí, en Dinero en caja." },
  ],
};
