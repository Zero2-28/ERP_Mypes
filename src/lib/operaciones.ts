// Operaciones que escriben en la base. Cada una corre en una sola transacción:
// si algo falla o no pasa una validación, no se guarda nada.
import type { DatabaseSync } from "node:sqlite";
import { desglosarIGV, soles } from "./dinero.ts";
import { ahoraLima } from "./fechas.ts";

export type Resultado = { ok: true; id: number } | { ok: false; errores: string[] };

export type DatosVenta = {
  clienteId: number;
  items: { productoId: number; cantidad: number }[];
  condicion: string; // "contado" | "credito"
  vencimiento?: string; // "AAAA-MM-DD", solo para crédito
};

const CANTIDAD_MAXIMA = 10_000;

type Cliente = { id: number; nombre: string; documento: string; es_varios: number };
type Producto = { id: number; nombre: string; precio: number; stock: number };

function enTransaccion(db: DatabaseSync, operacion: () => Resultado): Resultado {
  db.exec("BEGIN IMMEDIATE");
  try {
    const resultado = operacion();
    db.exec(resultado.ok ? "COMMIT" : "ROLLBACK");
    return resultado;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export function registrarVenta(db: DatabaseSync, datos: DatosVenta, fecha = ahoraLima()): Resultado {
  return enTransaccion(db, () => {
    const errores: string[] = [];

    const cliente = db
      .prepare("SELECT id, nombre, documento, es_varios FROM clientes WHERE id = ?")
      .get(datos.clienteId) as Cliente | undefined;
    if (!cliente) errores.push("Elige un cliente de la lista.");

    // Cantidad total por producto (si el mismo producto está en dos filas, se suman).
    const pedido = new Map<number, { producto: Producto; cantidad: number }>();
    if (datos.items.length === 0) errores.push("Agrega al menos un producto a la venta.");
    datos.items.forEach((item, i) => {
      const producto = db
        .prepare("SELECT id, nombre, precio, stock FROM productos WHERE id = ?")
        .get(item.productoId) as Producto | undefined;
      if (!producto) {
        errores.push(`Elige un producto en la fila ${i + 1}.`);
      } else if (!Number.isInteger(item.cantidad) || item.cantidad < 1) {
        errores.push(`La cantidad de ${producto.nombre} debe ser un número entero mayor que cero.`);
      } else if (item.cantidad > CANTIDAD_MAXIMA) {
        errores.push(`La cantidad de ${producto.nombre} es demasiado alta. Revísala.`);
      } else {
        const actual = pedido.get(producto.id)?.cantidad ?? 0;
        pedido.set(producto.id, { producto, cantidad: actual + item.cantidad });
      }
    });

    for (const { producto, cantidad } of pedido.values()) {
      if (cantidad <= producto.stock) continue;
      errores.push(
        producto.stock === 0
          ? `${producto.nombre} está agotado. Quítalo de la venta.`
          : `Solo hay ${producto.stock} unidades de ${producto.nombre}. Baja la cantidad a ${producto.stock} o menos.`,
      );
    }

    if (datos.condicion === "credito") {
      if (cliente?.es_varios) {
        errores.push("No se puede dar crédito a «Cliente varios». Elige un cliente registrado o cambia a contado.");
      }
      const vencimiento = datos.vencimiento ?? "";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(vencimiento)) {
        errores.push("Pon la fecha de vencimiento del crédito.");
      } else if (vencimiento <= fecha.slice(0, 10)) {
        errores.push("La fecha de vencimiento debe ser posterior al día de la venta.");
      }
    } else if (datos.condicion !== "contado") {
      errores.push("Elige si la venta es al contado o al crédito.");
    }

    if (errores.length > 0 || !cliente) return { ok: false, errores };

    // El precio siempre sale de la base, nunca del formulario.
    const lineas = [...pedido.values()];
    const { base, igv, total } = desglosarIGV(
      lineas.reduce((suma, l) => suma + l.cantidad * l.producto.precio, 0),
    );

    const tipo = cliente.documento.length === 11 ? "Factura" : "Boleta";
    const { n } = db.prepare("SELECT COUNT(*) AS n FROM ventas WHERE tipo = ?").get(tipo) as { n: number };
    const comprobante = `${tipo === "Factura" ? "F001" : "B001"}-${String(n + 1).padStart(6, "0")}`;

    const venta = db
      .prepare(
        `INSERT INTO ventas (fecha, cliente_id, tipo, comprobante, condicion, vencimiento, base, igv, total)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        fecha,
        cliente.id,
        tipo,
        comprobante,
        datos.condicion,
        datos.condicion === "credito" ? (datos.vencimiento ?? null) : null,
        base,
        igv,
        total,
      );
    const ventaId = Number(venta.lastInsertRowid);

    for (const { producto, cantidad } of lineas) {
      db.prepare(
        "INSERT INTO venta_items (venta_id, producto_id, cantidad, precio, importe) VALUES (?, ?, ?, ?, ?)",
      ).run(ventaId, producto.id, cantidad, producto.precio, cantidad * producto.precio);
      db.prepare("UPDATE productos SET stock = stock - ? WHERE id = ?").run(cantidad, producto.id);
      db.prepare(
        `INSERT INTO movimientos_stock (fecha, producto_id, tipo, cantidad, stock_despues, motivo, venta_id)
         VALUES (?, ?, 'salida', ?, ?, ?, ?)`,
      ).run(fecha, producto.id, cantidad, producto.stock - cantidad, `Venta ${comprobante}`, ventaId);
    }

    if (datos.condicion === "contado") {
      db.prepare(
        "INSERT INTO movimientos_caja (fecha, tipo, monto, concepto, venta_id) VALUES (?, 'ingreso', ?, ?, ?)",
      ).run(fecha, total, `Venta al contado ${comprobante}`, ventaId);
    }

    return { ok: true, id: ventaId };
  });
}

export function registrarCobro(db: DatabaseSync, ventaId: number, monto: number, fecha = ahoraLima()): Resultado {
  return enTransaccion(db, () => {
    const deuda = db
      .prepare(
        `SELECT d.comprobante, d.saldo, c.nombre AS cliente
         FROM deudas d JOIN clientes c ON c.id = d.cliente_id WHERE d.venta_id = ?`,
      )
      .get(ventaId) as { comprobante: string; saldo: number; cliente: string } | undefined;

    if (!deuda) return { ok: false, errores: ["No encontramos esa venta al crédito."] };
    if (deuda.saldo <= 0) return { ok: false, errores: [`${deuda.comprobante} ya está pagada.`] };
    if (!Number.isInteger(monto) || monto <= 0) {
      return { ok: false, errores: ["Escribe un monto mayor que cero."] };
    }
    if (monto > deuda.saldo) {
      return {
        ok: false,
        errores: [
          `El monto supera la deuda. El saldo de ${deuda.comprobante} es ${soles(deuda.saldo)}: escribe ese monto o uno menor.`,
        ],
      };
    }

    const cobro = db.prepare("INSERT INTO cobros (venta_id, fecha, monto) VALUES (?, ?, ?)").run(ventaId, fecha, monto);
    const cobroId = Number(cobro.lastInsertRowid);
    db.prepare(
      "INSERT INTO movimientos_caja (fecha, tipo, monto, concepto, venta_id, cobro_id) VALUES (?, 'ingreso', ?, ?, ?, ?)",
    ).run(fecha, monto, `Cobro ${deuda.comprobante} · ${deuda.cliente}`, ventaId, cobroId);

    return { ok: true, id: cobroId };
  });
}
