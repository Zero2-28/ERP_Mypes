// Lecturas de la base para las pantallas y para Kipu.
import type { SQLInputValue } from "node:sqlite";
import { db } from "./db.ts";
import { diasEntre, hoyLima, sumarDias } from "./fechas.ts";

// node:sqlite devuelve filas sin prototipo; se copian a objetos normales
// para poder pasarlas a componentes de cliente.
function todas<T>(sql: string, ...params: SQLInputValue[]): T[] {
  return db()
    .prepare(sql)
    .all(...params)
    .map((fila) => ({ ...fila }) as T);
}

function una<T>(sql: string, ...params: SQLInputValue[]): T | undefined {
  const fila = db().prepare(sql).get(...params);
  return fila ? ({ ...fila } as T) : undefined;
}

export type Producto = {
  id: number;
  codigo: string;
  nombre: string;
  unidad: string;
  precio: number;
  stock: number;
  stock_minimo: number;
};

export type Cliente = { id: number; nombre: string; documento: string; es_varios: number };

export type Deuda = {
  venta_id: number;
  comprobante: string;
  cliente_id: number;
  cliente: string;
  fecha: string;
  vencimiento: string;
  total: number;
  cobrado: number;
  saldo: number;
  atraso: number; // días desde el vencimiento (0 o menos: aún no vence)
};

export function productos(): Producto[] {
  return todas("SELECT * FROM productos ORDER BY codigo");
}

export function productosStockBajo(): Producto[] {
  return todas("SELECT * FROM productos WHERE stock <= stock_minimo ORDER BY stock * 1.0 / stock_minimo");
}

export function clientes(): Cliente[] {
  return todas("SELECT id, nombre, documento, es_varios FROM clientes ORDER BY es_varios DESC, nombre");
}

export function ventasDeHoy() {
  return una<{ total: number; cantidad: number; contado: number; credito: number }>(
    `SELECT COALESCE(SUM(total), 0) AS total, COUNT(*) AS cantidad,
            COALESCE(SUM(CASE WHEN condicion = 'contado' THEN total END), 0) AS contado,
            COALESCE(SUM(CASE WHEN condicion = 'credito' THEN total END), 0) AS credito
     FROM ventas WHERE substr(fecha, 1, 10) = ?`,
    hoyLima(),
  )!;
}

export function caja() {
  return una<{ saldo: number; ingresosHoy: number }>(
    `SELECT COALESCE(SUM(CASE WHEN tipo = 'ingreso' THEN monto ELSE -monto END), 0) AS saldo,
            COALESCE(SUM(CASE WHEN tipo = 'ingreso' AND substr(fecha, 1, 10) = ? THEN monto END), 0) AS ingresosHoy
     FROM movimientos_caja`,
    hoyLima(),
  )!;
}

export function deudasPendientes(): Deuda[] {
  const hoy = hoyLima();
  return todas<Omit<Deuda, "atraso">>(
    `SELECT d.*, c.nombre AS cliente FROM deudas d JOIN clientes c ON c.id = d.cliente_id
     WHERE d.saldo > 0 ORDER BY d.vencimiento`,
  ).map((d) => ({ ...d, atraso: diasEntre(d.vencimiento, hoy) }));
}

export type DeudaCliente = {
  cliente_id: number;
  cliente: string;
  saldo: number;
  documentos: number;
  vencido: number;
  atraso: number; // el mayor atraso entre sus documentos
  proximoVencimiento: string;
};

export function deudaPorCliente(): DeudaCliente[] {
  const porCliente = new Map<number, DeudaCliente>();
  for (const d of deudasPendientes()) {
    const actual = porCliente.get(d.cliente_id) ?? {
      cliente_id: d.cliente_id,
      cliente: d.cliente,
      saldo: 0,
      documentos: 0,
      vencido: 0,
      atraso: -Infinity,
      proximoVencimiento: d.vencimiento,
    };
    actual.saldo += d.saldo;
    actual.documentos += 1;
    if (d.atraso > 0) actual.vencido += d.saldo;
    actual.atraso = Math.max(actual.atraso, d.atraso);
    if (d.vencimiento < actual.proximoVencimiento) actual.proximoVencimiento = d.vencimiento;
    porCliente.set(d.cliente_id, actual);
  }
  return [...porCliente.values()].sort((a, b) => b.saldo - a.saldo);
}

export function ventasPorDia(dias = 14): { dia: string; total: number; cantidad: number }[] {
  const desde = sumarDias(hoyLima(), -(dias - 1));
  const filas = todas<{ dia: string; total: number; cantidad: number }>(
    `SELECT substr(fecha, 1, 10) AS dia, SUM(total) AS total, COUNT(*) AS cantidad
     FROM ventas WHERE substr(fecha, 1, 10) >= ? GROUP BY dia`,
    desde,
  );
  return Array.from({ length: dias }, (_, i) => {
    const dia = sumarDias(desde, i);
    return filas.find((f) => f.dia === dia) ?? { dia, total: 0, cantidad: 0 };
  });
}

export function masVendidos(dias = 14, limite = 3) {
  return todas<{ nombre: string; unidades: number; importe: number }>(
    `SELECT p.nombre, SUM(i.cantidad) AS unidades, SUM(i.importe) AS importe
     FROM venta_items i JOIN ventas v ON v.id = i.venta_id JOIN productos p ON p.id = i.producto_id
     WHERE substr(v.fecha, 1, 10) >= ?
     GROUP BY p.id ORDER BY unidades DESC, importe DESC LIMIT ?`,
    sumarDias(hoyLima(), -(dias - 1)),
    limite,
  );
}

export type VentaFila = {
  id: number;
  fecha: string;
  comprobante: string;
  cliente: string;
  condicion: "contado" | "credito";
  vencimiento: string | null;
  total: number;
  saldo: number | null;
};

export function ventas(): VentaFila[] {
  return todas(
    `SELECT v.id, v.fecha, v.comprobante, c.nombre AS cliente, v.condicion, v.vencimiento, v.total, d.saldo
     FROM ventas v JOIN clientes c ON c.id = v.cliente_id LEFT JOIN deudas d ON d.venta_id = v.id
     ORDER BY v.fecha DESC, v.id DESC`,
  );
}

export function venta(id: number) {
  const cabecera = una<Omit<VentaFila, "saldo"> & { tipo: string; documento: string; base: number; igv: number }>(
    `SELECT v.*, c.nombre AS cliente, c.documento
     FROM ventas v JOIN clientes c ON c.id = v.cliente_id WHERE v.id = ?`,
    id,
  );
  if (!cabecera) return undefined;

  const items = todas<{ nombre: string; cantidad: number; precio: number; importe: number; stock_despues: number }>(
    `SELECT p.nombre, i.cantidad, i.precio, i.importe, m.stock_despues
     FROM venta_items i
     JOIN productos p ON p.id = i.producto_id
     JOIN movimientos_stock m ON m.venta_id = i.venta_id AND m.producto_id = i.producto_id
     WHERE i.venta_id = ? ORDER BY i.id`,
    id,
  );
  const deuda = una<{ total: number; cobrado: number; saldo: number }>(
    "SELECT total, cobrado, saldo FROM deudas WHERE venta_id = ?",
    id,
  );
  const cobros = todas<{ fecha: string; monto: number }>(
    "SELECT fecha, monto FROM cobros WHERE venta_id = ? ORDER BY fecha",
    id,
  );
  return { ...cabecera, items, deuda, cobros };
}

export function movimientosStock(limite = 40) {
  return todas<{
    id: number;
    fecha: string;
    producto: string;
    tipo: "entrada" | "salida";
    cantidad: number;
    stock_despues: number;
    motivo: string;
    venta_id: number | null;
  }>(
    `SELECT m.id, m.fecha, p.nombre AS producto, m.tipo, m.cantidad, m.stock_despues, m.motivo, m.venta_id
     FROM movimientos_stock m JOIN productos p ON p.id = m.producto_id
     ORDER BY m.fecha DESC, m.id DESC LIMIT ?`,
    limite,
  );
}

export function cobro(id: number) {
  return una<{ monto: number; comprobante: string; saldo: number; cliente: string }>(
    `SELECT co.monto, d.comprobante, d.saldo, c.nombre AS cliente
     FROM cobros co JOIN deudas d ON d.venta_id = co.venta_id JOIN clientes c ON c.id = d.cliente_id
     WHERE co.id = ?`,
    id,
  );
}
