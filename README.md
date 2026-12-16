# ejemploERP

Maqueta funcional de un **ERP web para mipymes peruanas**, con un asistente llamado **Kipu**.
Hecha para una exposición en clase: muestra cómo un sistema integrado conecta ventas, inventario,
cobranzas y caja, y cómo un asistente puede explicar los números del negocio en lenguaje simple.

Todos los datos son ficticios: la empresa de ejemplo es «Comercial Ejemplo S.A.C.», una bodega
que vende abarrotes y artículos de bazar.

> **¿Quieres instalarlo?** Sigue la [guía de instalación](INSTALACION.md), paso a paso desde cero.

---

## El problema que muestra

Muchas mipymes llevan sus ventas en cuaderno o en hojas de cálculo sueltas. Al vender, nadie descuenta
el stock; al fiar, la deuda queda anotada aparte; y la caja no cuadra con nada de lo anterior.
Un ERP resuelve eso con **una sola operación que actualiza todo a la vez**.

Por eso, al guardar una venta, la app muestra un bloque **«Qué cambió en el ERP»**: el comprobante
registrado, el stock que bajó y la deuda creada o el dinero que entró a caja.

## Qué se puede hacer

| Pantalla | Qué muestra |
|---|---|
| **Inicio** | Ventas de hoy, dinero en caja, total por cobrar, alertas de stock bajo, gráfico de ventas de 14 días y sugerencias de Kipu |
| **Ventas** | Lista de comprobantes y formulario de nueva venta (contado o crédito) con base, IGV y total en vivo |
| **Inventario** | Productos con stock, mínimo y estado, más el historial de movimientos |
| **Cuentas por cobrar** | Deuda por cliente, vencimientos, días de atraso y registro de cobros totales o parciales |
| **Mapa del proyecto** | Los 20 módulos de un ERP completo y el estado de cada uno en esta maqueta |

Validaciones incluidas: no se puede vender más que el stock, cobrar más que la deuda ni dar crédito
a «Cliente varios». Cada error explica qué corregir.

## Kipu, el asistente

Kipu es un personaje original con chullo andino, cuyos cordones tienen nudos de quipu. Flota en todas
las pantallas y responde 8 preguntas: cuánto vendí hoy, cuánto hay en caja, quién me debe, qué se está
acabando, qué es lo más vendido, qué me sugieres hoy, y cómo registrar una venta o un cobro
(estas dos inician una guía que resalta cada botón en pantalla).

En esta versión, Kipu **no usa inteligencia artificial**: responde con reglas. Los textos son plantillas,
pero todos los números se leen de la base de datos en el momento. Toda su lógica está en
`src/kipu/motor.ts`, en la función `responder(pregunta)`, pensada para cambiarla después por un modelo de IA.

## Alcance

De los 20 módulos de un ERP, esta maqueta tiene:

- **Listos:** M04 Ventas y facturación, M06 Inventarios y almacenes, M09 Cuentas por cobrar.
- **Básicos:** M03 Maestro de terceros, M07 Caja y tesorería, M18 Reportes e inteligencia de negocio.
- **Planificados:** los 14 restantes (compras, contabilidad, tributación, recursos humanos, seguridad y otros).

No tiene inicio de sesión ni emite comprobantes electrónicos ante SUNAT. El detalle de cada requisito
y el siguiente paso están en [docs/REQUISITOS.md](docs/REQUISITOS.md).

## Tecnologías

| Parte | Tecnología |
|---|---|
| Aplicación web | Next.js 16 (App Router), React 19, TypeScript |
| Estilos | Tailwind CSS 4, fuente Geist e íconos Lucide (instalados por npm, sin internet) |
| Base de datos | SQLite con el módulo integrado de Node.js `node:sqlite`, sin ORM |
| Datos | Dinero en céntimos (enteros), precios con IGV de 18 % incluido, fechas en hora de Lima |

## Inicio rápido

Necesitas Node.js 22.18 o superior.

```bash
npm install
npm run db:reset
npm run build
npm start
```

Abre <http://localhost:3000>. Antes de exponer, ejecuta `npm run db:reset` para que los datos de ejemplo
queden con fechas de ese día. Los detalles y la solución de problemas están en la [guía de instalación](INSTALACION.md).

## Recorrido para la exposición

1. **Inicio**: alerta de stock bajo del aceite, indicadores del día y sugerencias de Kipu.
2. **Ventas → Nueva venta**: Bodega Rosita, 10 «Cocina de mesa 2 hornillas», al crédito.
   Base S/ 1,000.00, IGV S/ 180.00, total S/ 1,180.00.
3. Al guardar, **Qué cambió en el ERP** muestra el stock de cocinas de 24 a 14 y la deuda creada.
4. **Kipu → ¿Quién me debe?** incluye a Bodega Rosita con S/ 1,180.00.
5. **Cuentas por cobrar → Registrar cobro**: la deuda queda en cero y la caja sube S/ 1,180.00.

## Estructura

| Carpeta | Qué hay |
|---|---|
| `src/app` | Pantallas y acciones del servidor (`acciones.ts`) |
| `src/components` | Formulario de venta, botón de cobro, gráfico y piezas visuales |
| `src/lib` | Base de datos, datos de ejemplo, operaciones (venta y cobro) y consultas |
| `src/kipu` | `motor.ts` con `responder(pregunta)`, guías paso a paso y el personaje |
| `scripts/db-reset.mjs` | Reinicio de los datos de ejemplo |
| `docs/REQUISITOS.md` | Requisitos funcionales y no funcionales con su estado |
| `INSTALACION.md` | Guía de instalación paso a paso |
