# Guía de instalación de NOVA ERP

Esta guía te lleva desde cero hasta tener NOVA ERP funcionando en tu computadora.
Toma unos 10 minutos. Solo necesitas internet para los pasos 1 a 3; después la app funciona sin conexión.

> ¿Usas un asistente de IA (Claude Code, Copilot, Cursor u otro)? Copia el prompt de la sección [Instalación con ayuda de una IA](#instalación-con-ayuda-de-una-ia) y pégalo en su chat: hará estos pasos por ti.

---

## 1. Instala lo necesario

| Programa | Versión | Para qué |
|---|---|---|
| [Node.js](https://nodejs.org/es) | **22.18 o superior** (recomendado: la versión LTS más reciente) | Ejecuta la app. Trae `npm` y la base de datos SQLite integrada |
| [Git](https://git-scm.com/downloads) | Cualquiera reciente | Descarga el proyecto desde GitHub |
| Un editor (opcional) | Por ejemplo [VS Code](https://code.visualstudio.com/) | Ver y modificar el código |

Al instalar Node.js en Windows, deja marcadas las opciones por defecto.

### Comprueba que quedaron instalados

Abre una terminal **nueva** (en Windows: PowerShell o la terminal de VS Code) y escribe:

```bash
node --version
npm --version
git --version
```

Debes ver algo como `v24.x.x` o `v26.x.x` para Node. Si la versión de Node es menor que **v22.18**, instala la versión LTS desde nodejs.org y vuelve a abrir la terminal.

---

## 2. Descarga el proyecto

Elige una carpeta para tus proyectos (mejor **fuera de OneDrive**, porque OneDrive intenta sincronizar miles de archivos de `node_modules` y todo se vuelve lento) y ejecuta:

```bash
git clone https://github.com/Zero2-28/ERP_Mypes.git
cd ERP_Mypes
```

---

## 3. Instala las dependencias

Dentro de la carpeta `ERP_Mypes`:

```bash
npm install
```

Tarda uno o dos minutos y crea la carpeta `node_modules`. Es normal ver algunos avisos (`npm warn`); solo importa que no termine con `npm error`.

---

## 4. Carga los datos de ejemplo

```bash
npm run db:reset
```

Debe terminar con el mensaje `Datos de ejemplo cargados en ...data/erp.db`.

Esto crea la base de datos en `data/erp.db` con datos ficticios: 10 productos, 6 clientes y ventas de los últimos 14 días, con fechas relativas a **hoy**. Si te saltas este paso, la base se crea sola la primera vez que abras la app.

---

## 5. Ejecuta la app

### Opción A: para presentar (recomendada)

```bash
npm run build
npm start
```

`npm run build` prepara la versión optimizada (unos 30 segundos). `npm start` la abre. Cuando veas `Ready`, entra en:

**<http://localhost:3000>**

### Opción B: para programar

```bash
npm run dev
```

Abre <http://localhost:3000>. Los cambios que hagas en el código se ven al instante, sin volver a compilar.

Para detener la app en cualquiera de los dos modos, pulsa `Ctrl + C` en la terminal.

---

## 6. Comprueba que todo funciona

Haz este recorrido corto:

1. **Inicio**: aparece una alerta roja de stock bajo del «Aceite vegetal 1 L».
2. **Ventas → Nueva venta**: elige «Bodega Rosita», el producto «Cocina de mesa 2 hornillas», cantidad 10 y forma de pago «Crédito». El resumen debe decir base **S/ 1,000.00**, IGV **S/ 180.00** y total **S/ 1,180.00**. Pulsa «Guardar venta».
3. El bloque «Qué cambió en el ERP» muestra el stock de cocinas de **24 → 14**.
4. Abre a **Kipu** (el personaje abajo a la derecha) y pulsa «¿Quién me debe?»: aparece Bodega Rosita con S/ 1,180.00.
5. **Cuentas por cobrar → Registrar cobro** en la fila de Bodega Rosita: la deuda queda en cero y la caja sube S/ 1,180.00.

Si todo eso funciona, la instalación está completa. Para dejar los datos como al inicio, ejecuta `npm run db:reset`.

---

## Comandos del día a día

| Comando | Qué hace |
|---|---|
| `npm run dev` | Abre la app en modo desarrollo |
| `npm run build` | Prepara la versión optimizada (hazlo después de cambiar código si usarás `npm start`) |
| `npm start` | Abre la versión optimizada |
| `npm run db:reset` | Vuelve a los datos de ejemplo. Funciona con la app abierta: luego recarga la página |
| `npm run lint` | Revisa el código en busca de errores comunes |

Antes de una exposición: `npm run db:reset`, así las ventas de ejemplo quedan con fechas de ese día.

---

## Problemas comunes

**`node` o `npm` «no se reconoce como nombre de un cmdlet»**
Node.js no está instalado o la terminal se abrió antes de instalarlo. Instálalo y abre una terminal nueva.

**PowerShell dice «la ejecución de scripts está deshabilitada en este sistema»**
Ejecuta una sola vez en PowerShell:
```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```
Responde «S» (sí) y vuelve a intentar. También puedes usar `npm.cmd` en lugar de `npm`.

**Error `No such built-in module: node:sqlite` o `ERR_UNKNOWN_FILE_EXTENSION ".ts"`**
Tu versión de Node es antigua. Instala la versión LTS más reciente (mínimo 22.18) y repite desde el paso 3.

**Aviso `ExperimentalWarning: SQLite is an experimental feature`**
Es normal en algunas versiones de Node. No afecta el funcionamiento.

**`Port 3000 is in use` (el puerto está ocupado)**
Otra app usa ese puerto. Ciérrala o usa otro puerto:
```bash
npm start -- -p 3001
```
y entra en <http://localhost:3001>.

**Cambié el código y no veo el cambio**
Con `npm start` hay que volver a ejecutar `npm run build`. Con `npm run dev` los cambios se ven solos.

**Los datos se ven raros o quiero empezar de cero**
Ejecuta `npm run db:reset`. Si aun así falla, cierra la app, borra la carpeta `data` y vuelve a abrirla: la base se crea de nuevo.

**`npm install` falla a medias**
Borra la carpeta `node_modules` y vuelve a ejecutar `npm install`. Si sigue fallando, revisa tu conexión a internet.

---

## Qué no está en el repositorio (y por qué)

| Carpeta o archivo | Motivo |
|---|---|
| `node_modules/` | Se descarga con `npm install` |
| `.next/` | Se genera con `npm run build` o `npm run dev` |
| `data/` | La base de datos local; se crea con `npm run db:reset` o al abrir la app |
| `.env*` | Variables privadas (este proyecto no las necesita) |
| `.claude/`, `skills-lock.json`, `.github/modernize/` | Herramientas locales de IA y del editor; no hacen falta para ejecutar la app |
| Otros archivos `.md` | Notas internas del equipo; solo se suben este archivo y el README |

## Instalación con ayuda de una IA

Si usas un asistente de programación con acceso a la terminal (Claude Code, Copilot, Cursor u otro), copia todo el bloque de abajo y pégalo en su chat. La IA hará los pasos 1 a 6 de esta guía, te pedirá permiso antes de instalar algo en el sistema y no modificará el código.

```text
Necesito que instales y ejecutes en esta computadora el proyecto NOVA ERP, una maqueta de ERP web para mipymes peruanas que está en GitHub. Hazlo tú paso a paso, ejecutando los comandos, y avísame solo si necesitas una decisión mía.

DATOS DEL PROYECTO
- Repositorio: https://github.com/Zero2-28/ERP_Mypes.git
- Hecho con Next.js 16 (App Router), React 19, TypeScript y Tailwind 4.
- La base de datos es SQLite con el módulo integrado de Node (node:sqlite). Se guarda en data/erp.db, que está fuera de git y se crea sola.
- No necesita archivo .env, cuentas ni servicios externos. Después de npm install funciona sin internet.
- El repositorio incluye INSTALACION.md, una guía con más detalle. Úsala como referencia.

REGLAS
- No modifiques el código del proyecto, no hagas commits y no hagas push.
- No instales nada globalmente ni cambies la configuración del sistema sin preguntarme antes.
- No registres ventas ni cobros de prueba. Las comprobaciones deben ser solo de lectura.
- Si un paso falla, lee el error, intenta la solución de la tabla de abajo y, si no se resuelve, detente y explícame qué pasó.

PASOS
1. Detecta el sistema operativo y la terminal (en Windows suele ser PowerShell).
2. Comprueba las versiones con `node --version`, `npm --version` y `git --version`. Node debe ser 22.18 o superior.
   - Si Node falta o es más antiguo, detente y dime que instale la versión LTS desde https://nodejs.org/es. En Windows, ofréceme hacerlo con `winget install OpenJS.NodeJS.LTS`, pero solo con mi permiso. Después habrá que abrir una terminal nueva.
   - Si falta Git, haz lo mismo con https://git-scm.com/downloads (o `winget install Git.Git`).
3. Pregúntame en qué carpeta quiero el proyecto y sugiéreme una fuera de OneDrive, porque OneDrive vuelve lento `node_modules`. Por ejemplo, `C:\Proyectos` en Windows o `~/Proyectos` en macOS o Linux.
   - Si ya existe una carpeta ERP_Mypes con este repositorio, entra en ella y ejecuta `git pull` en lugar de clonar.
   - Si no existe, ejecuta `git clone https://github.com/Zero2-28/ERP_Mypes.git` y entra en `ERP_Mypes`.
4. Ejecuta `npm install`. Los avisos `npm warn` son normales; solo importa que no termine con `npm error`.
5. Ejecuta `npm run db:reset`. Debe terminar con «Datos de ejemplo cargados en ...data/erp.db».
6. Ejecuta `npm run build`. Debe terminar sin errores y listar las rutas /, /ventas, /inventario, /cuentas-por-cobrar y /mapa.
7. Inicia la app con `npm start` como proceso en segundo plano (o en una terminal aparte) y espera el mensaje «Ready». Si el puerto 3000 está ocupado, usa `npm start -- -p 3001`.
8. Comprueba con peticiones HTTP de solo lectura (por ejemplo curl o Invoke-WebRequest):
   - GET / responde 200. El HTML contiene «NOVA ERP» y «Aceite vegetal 1 L», que es la alerta de stock bajo de los datos de ejemplo.
   - GET /ventas, /ventas/nueva, /inventario, /cuentas-por-cobrar y /mapa responden 200.
9. Deja la app corriendo y entrégame un informe corto con:
   - las versiones de Node, npm y Git;
   - la carpeta donde quedó el proyecto;
   - la URL para abrirla (http://localhost:3000, o el puerto que usaste);
   - el resultado de cada comprobación del paso 8;
   - cómo detenerla (Ctrl + C en su terminal, o el proceso que iniciaste) y cómo volver a abrirla otro día: entrar en la carpeta y ejecutar `npm start`; si cambié código, antes `npm run build`;
   - el recorrido manual para probarla en el navegador:
     a) En Inicio se ve la alerta roja del «Aceite vegetal 1 L».
     b) En Ventas → Nueva venta: cliente «Bodega Rosita», producto «Cocina de mesa 2 hornillas», cantidad 10, forma de pago «Crédito». Debe mostrar base S/ 1,000.00, IGV S/ 180.00 y total S/ 1,180.00. Luego pulso «Guardar venta».
     c) El bloque «Qué cambió en el ERP» muestra el stock de cocinas de 24 → 14.
     d) En Kipu (el personaje abajo a la derecha) pregunto «¿Quién me debe?» y aparece Bodega Rosita con S/ 1,180.00.
     e) En Cuentas por cobrar → «Registrar cobro» en Bodega Rosita: la deuda queda en cero y la caja sube S/ 1,180.00.
     f) Para volver a los datos iniciales: `npm run db:reset` y recargar la página.

PROBLEMAS CONOCIDOS Y SOLUCIÓN
- «No such built-in module: node:sqlite» o «ERR_UNKNOWN_FILE_EXTENSION ".ts"»: Node es más antiguo que 22.18. Pídeme actualizarlo y repite desde el paso 4.
- PowerShell dice «la ejecución de scripts está deshabilitada»: usa `npm.cmd` en lugar de `npm`. Si no basta, pregúntame si puedes ejecutar `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- «ExperimentalWarning: SQLite is an experimental feature»: es un aviso normal y no afecta el funcionamiento.
- «Port 3000 is in use»: usa `npm start -- -p 3001`.
- `npm install` falla a medias o da EBUSY o EPERM: borra `node_modules` y vuelve a ejecutar `npm install`. Si la carpeta está en OneDrive, recomiéndame moverla fuera.
- Errores raros de datos: detén la app, ejecuta `npm run db:reset` y vuelve a iniciarla. Si sigue fallando, detén la app, borra la carpeta `data` e iníciala de nuevo: la base se crea sola.
```

---

Más información del proyecto en el [README](README.md).
