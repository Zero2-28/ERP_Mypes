// Crea las tablas y carga los datos de ejemplo (ficticios), con fechas relativas a hoy.
import type { DatabaseSync } from "node:sqlite";
import { ahoraLima, hoyLima, sumarDias } from "./fechas.ts";
import { registrarCobro, registrarVenta } from "./operaciones.ts";

const ESQUEMA = `
DROP VIEW IF EXISTS deudas;
DROP TABLE IF EXISTS movimientos_caja;
DROP TABLE IF EXISTS movimientos_stock;
DROP TABLE IF EXISTS cobros;
DROP TABLE IF EXISTS venta_items;
DROP TABLE IF EXISTS ventas;
DROP TABLE IF EXISTS productos;
DROP TABLE IF EXISTS clientes;

CREATE TABLE clientes (
  id INTEGER PRIMARY KEY,
  nombre TEXT NOT NULL,
  documento TEXT NOT NULL,          -- RUC (11 dígitos) o DNI (8)
  telefono TEXT NOT NULL DEFAULT '',
  es_varios INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE productos (
  id INTEGER PRIMARY KEY,
  codigo TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  unidad TEXT NOT NULL,
  precio INTEGER NOT NULL CHECK (precio > 0),   -- céntimos, IGV incluido
  stock INTEGER NOT NULL CHECK (stock >= 0),
  stock_minimo INTEGER NOT NULL
);

CREATE TABLE ventas (
  id INTEGER PRIMARY KEY,
  fecha TEXT NOT NULL,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id),
  tipo TEXT NOT NULL,                -- Boleta | Factura
  comprobante TEXT NOT NULL UNIQUE,  -- F001-000001
  condicion TEXT NOT NULL CHECK (condicion IN ('contado', 'credito')),
  vencimiento TEXT,
  base INTEGER NOT NULL,
  igv INTEGER NOT NULL,
  total INTEGER NOT NULL
);

CREATE TABLE venta_items (
  id INTEGER PRIMARY KEY,
  venta_id INTEGER NOT NULL REFERENCES ventas(id),
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio INTEGER NOT NULL,
  importe INTEGER NOT NULL
);

CREATE TABLE cobros (
  id INTEGER PRIMARY KEY,
  venta_id INTEGER NOT NULL REFERENCES ventas(id),
  fecha TEXT NOT NULL,
  monto INTEGER NOT NULL CHECK (monto > 0)
);

CREATE TABLE movimientos_stock (
  id INTEGER PRIMARY KEY,
  fecha TEXT NOT NULL,
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  tipo TEXT NOT NULL CHECK (tipo IN ('entrada', 'salida')),
  cantidad INTEGER NOT NULL,
  stock_despues INTEGER NOT NULL,
  motivo TEXT NOT NULL,
  venta_id INTEGER REFERENCES ventas(id)
);

CREATE TABLE movimientos_caja (
  id INTEGER PRIMARY KEY,
  fecha TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('ingreso', 'egreso')),
  monto INTEGER NOT NULL,
  concepto TEXT NOT NULL,
  venta_id INTEGER REFERENCES ventas(id),
  cobro_id INTEGER REFERENCES cobros(id)
);

-- Saldo de cada venta al crédito.
CREATE VIEW deudas AS
SELECT v.id AS venta_id, v.cliente_id, v.comprobante, v.fecha, v.vencimiento, v.total,
       COALESCE((SELECT SUM(monto) FROM cobros WHERE venta_id = v.id), 0) AS cobrado,
       v.total - COALESCE((SELECT SUM(monto) FROM cobros WHERE venta_id = v.id), 0) AS saldo
FROM ventas v
WHERE v.condicion = 'credito';
`;

const CLIENTES = [
  { nombre: "Cliente varios", documento: "00000000", telefono: "", esVarios: true },
  { nombre: "Bodega Rosita", documento: "10400000011", telefono: "900 000 101" },
  { nombre: "Minimarket Don Lucho", documento: "10400000022", telefono: "900 000 102" },
  { nombre: "Restaurante Sabor Norteño E.I.R.L.", documento: "20600000033", telefono: "900 000 103" },
  { nombre: "Librería y Bazar San Martín S.R.L.", documento: "20600000044", telefono: "900 000 104" },
  { nombre: "Juana Quispe Mamani", documento: "40000005", telefono: "900 000 105" },
];

// stock = stock final después de las ventas de ejemplo.
const PRODUCTOS = [
  { codigo: "P001", nombre: "Arroz extra 5 kg", unidad: "bolsa", precio: 2450, stock: 40, minimo: 10 },
  { codigo: "P002", nombre: "Azúcar rubia 1 kg", unidad: "bolsa", precio: 420, stock: 60, minimo: 15 },
  { codigo: "P003", nombre: "Aceite vegetal 1 L", unidad: "botella", precio: 980, stock: 6, minimo: 12 },
  { codigo: "P004", nombre: "Fideo spaghetti 500 g", unidad: "paquete", precio: 350, stock: 80, minimo: 20 },
  { codigo: "P005", nombre: "Leche evaporada 400 g", unidad: "lata", precio: 390, stock: 96, minimo: 24 },
  { codigo: "P006", nombre: "Atún en trozos 170 g", unidad: "lata", precio: 620, stock: 45, minimo: 12 },
  { codigo: "P007", nombre: "Detergente en polvo 900 g", unidad: "bolsa", precio: 1150, stock: 30, minimo: 8 },
  { codigo: "P008", nombre: "Papel higiénico x4", unidad: "paquete", precio: 790, stock: 35, minimo: 10 },
  { codigo: "P009", nombre: "Cocina de mesa 2 hornillas", unidad: "unidad", precio: 11800, stock: 24, minimo: 5 },
  { codigo: "P010", nombre: "Balde plástico 12 L", unidad: "unidad", precio: 1490, stock: 18, minimo: 6 },
];

// [días atrás, hora, cliente (posición en CLIENTES), productos, plazo de crédito en días]
// En las ventas de hoy, la hora es "hace N minutos".
type VentaEjemplo = [number, string | number, number, [string, number][], number?];
const VENTAS: VentaEjemplo[] = [
  [13, "09:20", 0, [["P001", 2], ["P002", 3]]],
  [13, "16:10", 5, [["P005", 6], ["P006", 2]]],
  [12, "10:05", 2, [["P001", 4], ["P003", 6], ["P004", 12]], 7],
  [12, "17:30", 0, [["P007", 1], ["P008", 2]]],
  [11, "11:15", 4, [["P010", 2], ["P008", 3]]],
  [11, "18:00", 0, [["P003", 2], ["P002", 2]]],
  [10, "09:40", 3, [["P001", 6], ["P003", 8], ["P005", 12]], 7],
  [10, "15:20", 0, [["P004", 4], ["P006", 3]]],
  [9, "10:30", 5, [["P009", 1]]],
  [9, "17:45", 0, [["P005", 4], ["P002", 2]]],
  [8, "12:10", 4, [["P007", 3], ["P008", 4]]],
  [8, "16:30", 1, [["P005", 12], ["P002", 6]]],
  [7, "09:15", 0, [["P001", 1], ["P003", 1], ["P004", 3]]],
  [7, "16:40", 3, [["P006", 6], ["P004", 10]]],
  [6, "11:50", 0, [["P010", 1], ["P007", 1]]],
  [6, "18:20", 5, [["P005", 6]]],
  [5, "10:00", 0, [["P001", 2], ["P002", 4]]],
  [5, "15:35", 4, [["P008", 6], ["P010", 2]]],
  [4, "09:25", 0, [["P009", 1]]],
  [4, "17:05", 0, [["P003", 2], ["P006", 2]]],
  [3, "11:30", 5, [["P004", 6], ["P005", 6]]],
  [3, "16:15", 0, [["P007", 2]]],
  [2, "10:45", 3, [["P001", 3], ["P002", 5]]],
  [2, "17:55", 0, [["P008", 2], ["P004", 4]]],
  [1, "09:35", 4, [["P010", 3]]],
  [1, "12:20", 0, [["P006", 4], ["P005", 4]]],
  [1, "18:10", 0, [["P001", 1], ["P003", 1]]],
  [0, 150, 0, [["P002", 2], ["P004", 3], ["P005", 2]]],
  [0, 80, 5, [["P001", 1], ["P003", 1]]],
  [0, 25, 0, [["P007", 1], ["P008", 1]]],
];

export function crearBaseConDatos(db: DatabaseSync): void {
  db.exec(ESQUEMA);
  const hoy = hoyLima();
  const apertura = `${sumarDias(hoy, -14)} 08:00:00`;

  for (const c of CLIENTES) {
    db.prepare("INSERT INTO clientes (nombre, documento, telefono, es_varios) VALUES (?, ?, ?, ?)").run(
      c.nombre,
      c.documento,
      c.telefono,
      c.esVarios ? 1 : 0,
    );
  }

  // Stock inicial = stock final + lo que se vende en las ventas de ejemplo.
  const vendido = new Map<string, number>();
  for (const [, , , items] of VENTAS) {
    for (const [codigo, cantidad] of items) vendido.set(codigo, (vendido.get(codigo) ?? 0) + cantidad);
  }
  const idPorCodigo = new Map<string, number>();
  for (const p of PRODUCTOS) {
    const inicial = p.stock + (vendido.get(p.codigo) ?? 0);
    const r = db
      .prepare(
        "INSERT INTO productos (codigo, nombre, unidad, precio, stock, stock_minimo) VALUES (?, ?, ?, ?, ?, ?)",
      )
      .run(p.codigo, p.nombre, p.unidad, p.precio, inicial, p.minimo);
    const id = Number(r.lastInsertRowid);
    idPorCodigo.set(p.codigo, id);
    db.prepare(
      `INSERT INTO movimientos_stock (fecha, producto_id, tipo, cantidad, stock_despues, motivo)
       VALUES (?, ?, 'entrada', ?, ?, 'Inventario inicial')`,
    ).run(apertura, id, inicial, inicial);
  }

  db.prepare("INSERT INTO movimientos_caja (fecha, tipo, monto, concepto) VALUES (?, 'ingreso', ?, ?)").run(
    apertura,
    30000,
    "Apertura de caja",
  );

  const ventaIds: number[] = [];
  for (const [diasAtras, hora, cliente, items, plazo] of VENTAS) {
    const dia = sumarDias(hoy, -diasAtras);
    let fecha = `${dia} ${hora}:00`;
    if (typeof hora === "number") {
      fecha = ahoraLima(new Date(Date.now() - hora * 60_000));
      if (!fecha.startsWith(hoy)) fecha = `${hoy} 00:00:00`;
    }
    const resultado = registrarVenta(
      db,
      {
        clienteId: cliente + 1,
        items: items.map(([codigo, cantidad]) => ({ productoId: idPorCodigo.get(codigo)!, cantidad })),
        condicion: plazo ? "credito" : "contado",
        vencimiento: plazo ? sumarDias(dia, plazo) : undefined,
      },
      fecha,
    );
    if (!resultado.ok) throw new Error(`Venta de ejemplo inválida: ${resultado.errores.join(" ")}`);
    ventaIds.push(resultado.id);
  }

  // Minimarket Don Lucho pagó una parte de su deuda.
  registrarCobro(db, ventaIds[2], 8000, `${sumarDias(hoy, -6)} 10:15:00`);
}
