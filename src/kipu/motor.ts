// Motor de Kipu: respuestas por reglas. Los textos son plantillas,
// pero todos los números se leen de SQLite en el momento de responder.
// Para cambiarlo por un modelo de IA, basta con reemplazar responder().
import {
  caja,
  deudaPorCliente,
  masVendidos,
  productosStockBajo,
  ventasDeHoy,
} from "@/lib/consultas";
import { soles } from "@/lib/dinero";
import { fechaCorta } from "@/lib/fechas";

export const PREGUNTAS = [
  "¿Cuánto vendí hoy?",
  "¿Cuánto hay en caja?",
  "¿Quién me debe?",
  "¿Qué se está acabando?",
  "¿Qué es lo más vendido?",
  "¿Qué me sugieres hoy?",
  "¿Cómo registro una venta?",
  "¿Cómo registro un cobro?",
] as const;

export type Guia = "venta" | "cobro";

export type Respuesta = {
  texto: string;
  lista?: { texto: string; detalle?: string; href?: string }[];
  enlace?: { href: string; texto: string };
  guia?: Guia;
};

export type Sugerencia = {
  titulo: string;
  porque: string;
  href: string;
  accion: string;
};

function dias(n: number): string {
  return n === 1 ? "1 día" : `${n} días`;
}

function plural(n: number, singular: string, varios: string): string {
  return `${n} ${n === 1 ? singular : varios}`;
}

// Reglas: deudas vencidas y productos en su stock mínimo o debajo.
export function sugerencias(): Sugerencia[] {
  const lista: Sugerencia[] = [];

  for (const c of deudaPorCliente()) {
    if (c.atraso <= 0) continue;
    lista.push({
      titulo: `Cobrar a ${c.cliente}`,
      porque: `Tiene ${soles(c.vencido)} vencido hace ${dias(c.atraso)}.`,
      href: "/cuentas-por-cobrar",
      accion: "Ver cuentas por cobrar",
    });
  }

  for (const p of productosStockBajo()) {
    lista.push({
      titulo: `Reponer ${p.nombre}`,
      porque:
        p.stock === 0
          ? `Está agotado y el mínimo es ${p.stock_minimo}.`
          : `Quedan ${p.stock} y el mínimo es ${p.stock_minimo}.`,
      href: "/inventario",
      accion: "Ver inventario",
    });
  }

  return lista;
}

export function responder(pregunta: string): Respuesta {
  switch (pregunta) {
    case "¿Cuánto vendí hoy?": {
      const hoy = ventasDeHoy();
      if (hoy.cantidad === 0) return { texto: "Hoy todavía no hay ventas registradas." };
      return {
        texto: `Hoy vendiste ${soles(hoy.total)} en ${plural(hoy.cantidad, "venta", "ventas")}.`,
        lista: [
          { texto: `Al contado: ${soles(hoy.contado)}` },
          { texto: `Al crédito: ${soles(hoy.credito)}` },
        ],
        enlace: { href: "/ventas", texto: "Ver ventas" },
      };
    }

    case "¿Cuánto hay en caja?": {
      const c = caja();
      return {
        texto: `En caja hay ${soles(c.saldo)}.`,
        lista: [{ texto: `Hoy entraron ${soles(c.ingresosHoy)}`, detalle: "Ventas al contado y cobros de hoy" }],
      };
    }

    case "¿Quién me debe?": {
      const deudores = deudaPorCliente();
      if (deudores.length === 0) return { texto: "Nadie te debe: todas las ventas al crédito están pagadas." };
      const total = deudores.reduce((s, d) => s + d.saldo, 0);
      return {
        texto: `Te deben ${soles(total)} entre ${plural(deudores.length, "cliente", "clientes")}:`,
        lista: deudores.map((d) => ({
          texto: `${d.cliente}: ${soles(d.saldo)}`,
          detalle:
            d.atraso > 0
              ? `Vencida hace ${dias(d.atraso)}`
              : d.atraso === 0
                ? "Vence hoy"
                : `Vence el ${fechaCorta(d.proximoVencimiento)}`,
        })),
        enlace: { href: "/cuentas-por-cobrar", texto: "Ir a cuentas por cobrar" },
      };
    }

    case "¿Qué se está acabando?": {
      const bajos = productosStockBajo();
      if (bajos.length === 0) return { texto: "Ningún producto está en su stock mínimo." };
      return {
        texto: `${plural(bajos.length, "producto está", "productos están")} en su stock mínimo o debajo:`,
        lista: bajos.map((p) => ({ texto: `${p.nombre}: quedan ${p.stock}`, detalle: `Mínimo ${p.stock_minimo}` })),
        enlace: { href: "/inventario", texto: "Ir a inventario" },
      };
    }

    case "¿Qué es lo más vendido?": {
      const top = masVendidos(14, 3);
      if (top.length === 0) return { texto: "No hay ventas en los últimos 14 días." };
      return {
        texto: `En los últimos 14 días, lo más vendido es ${top[0].nombre}, con ${top[0].unidades} unidades.`,
        lista: top.map((p, i) => ({
          texto: `${i + 1}. ${p.nombre}: ${p.unidades} unidades`,
          detalle: `${soles(p.importe)} vendidos`,
        })),
      };
    }

    case "¿Qué me sugieres hoy?": {
      const lista = sugerencias();
      if (lista.length === 0) return { texto: "Todo en orden: no hay deudas vencidas ni productos en su mínimo." };
      return {
        texto: `Tengo ${plural(lista.length, "sugerencia", "sugerencias")} para hoy:`,
        lista: lista.map((s) => ({ texto: s.titulo, detalle: s.porque, href: s.href })),
      };
    }

    case "¿Cómo registro una venta?":
      return { texto: "Te llevo a Ventas y te marco cada paso en la pantalla.", guia: "venta" };

    case "¿Cómo registro un cobro?":
      return { texto: "Te llevo a Cuentas por cobrar y te marco cada paso en la pantalla.", guia: "cobro" };

    default:
      return { texto: "Todavía no sé responder eso. Elige una de las preguntas de abajo." };
  }
}
