// npm run db:reset — vuelve a los datos de ejemplo (funciona aunque la app esté abierta).
import { abrirDb, RUTA_DB } from "../src/lib/db.ts";
import { crearBaseConDatos } from "../src/lib/datos-iniciales.ts";

const db = abrirDb();
crearBaseConDatos(db);
db.close();
console.log(`Datos de ejemplo cargados en ${RUTA_DB}`);
