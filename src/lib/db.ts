import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { crearBaseConDatos } from "./datos-iniciales.ts";

export const RUTA_DB = path.join(process.cwd(), "data", "erp.db");

export function abrirDb(): DatabaseSync {
  fs.mkdirSync(path.dirname(RUTA_DB), { recursive: true });
  const db = new DatabaseSync(RUTA_DB);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
  return db;
}

// Una sola conexión para toda la app. Si la base no existe, se crea con los datos de ejemplo.
const compartido = globalThis as unknown as { erpDb?: DatabaseSync };

export function db(): DatabaseSync {
  if (!compartido.erpDb) {
    const esNueva = !fs.existsSync(RUTA_DB);
    compartido.erpDb = abrirDb();
    if (esNueva) crearBaseConDatos(compartido.erpDb);
  }
  return compartido.erpDb;
}
