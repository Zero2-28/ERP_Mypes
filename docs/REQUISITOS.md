# Requisitos de ejemploERP

Estados: **Listo** (funciona y se probó en el recorrido), **Básico** (funciona con lo mínimo)
y **Planificado** (todavía no está construido).

## Requisitos funcionales (RF)

| Código | Descripción | Estado |
|---|---|---|
| RF01 | Ver en Inicio las ventas de hoy, el dinero en caja, el total por cobrar y los productos con stock bajo | Listo |
| RF02 | Ver el gráfico de ventas de los últimos 14 días | Listo |
| RF03 | Registrar una venta con cliente, varios productos y cantidades, al contado o al crédito con fecha de vencimiento | Listo |
| RF04 | Mostrar la base, el IGV (18 %) y el total en vivo mientras se arma la venta | Listo |
| RF05 | Numerar la venta como boleta o factura según el documento del cliente (DNI o RUC) | Básico |
| RF06 | Mostrar el bloque «Qué cambió en el ERP» al guardar una venta: comprobante, stock que bajó y deuda o ingreso a caja | Listo |
| RF07 | Impedir vender más que el stock y dar crédito a «Cliente varios», con mensajes que dicen qué corregir | Listo |
| RF08 | Descontar el stock y guardar el movimiento de inventario de cada venta | Listo |
| RF09 | Ver los productos con stock, mínimo y estado | Listo |
| RF10 | Ver el historial de movimientos de inventario | Listo |
| RF11 | Registrar entradas de mercadería (compras y ajustes de stock) | Planificado |
| RF12 | Ver la deuda por cliente con vencimiento y días de atraso | Listo |
| RF13 | Registrar un cobro total o parcial que se suma a la caja | Listo |
| RF14 | Impedir cobrar más que la deuda | Listo |
| RF15 | Calcular el saldo de caja con ventas al contado y cobros | Básico |
| RF16 | Registrar egresos y hacer el cierre de caja diario | Planificado |
| RF17 | Usar clientes con RUC o DNI en las ventas | Básico |
| RF18 | Crear y editar clientes y productos desde la app | Planificado |
| RF19 | Kipu responde 8 preguntas con números leídos de la base en el momento | Listo |
| RF20 | Kipu guía paso a paso para registrar una venta y un cobro, resaltando cada botón | Listo |
| RF21 | Kipu sugiere acciones por reglas (stock bajo y deudas vencidas), con el motivo y un enlace | Listo |
| RF22 | Mapa del proyecto con los 20 módulos y su estado | Listo |
| RF23 | Anular una venta y revertir stock, caja o deuda | Planificado |
| RF24 | Emitir comprobantes electrónicos ante SUNAT | Planificado |
| RF25 | Iniciar sesión con usuario y permisos por rol | Planificado |

## Requisitos no funcionales (RNF)

| Código | Descripción | Estado |
|---|---|---|
| RNF01 | Funciona sin internet ni servicios externos; fuentes e íconos instalados por npm | Listo |
| RNF02 | Datos en SQLite con el módulo integrado `node:sqlite`, sin ORM; el archivo `data/erp.db` no se sube a git | Listo |
| RNF03 | Dinero guardado en céntimos (enteros); precios con IGV incluido | Listo |
| RNF04 | Cada venta y cada cobro se guardan en una sola transacción | Listo |
| RNF05 | Fechas en la zona horaria America/Lima | Listo |
| RNF06 | Reinicio de datos con `npm run db:reset` | Listo |
| RNF07 | Precios y totales calculados en el servidor a partir del producto, nunca desde el navegador | Listo |
| RNF08 | Se lee bien en proyector a 1920x1080 | Listo |
| RNF09 | Se puede usar en celular sin que la página se desborde (las tablas se deslizan de lado) | Básico |
| RNF10 | Todo en español simple; los errores explican qué corregir | Listo |
| RNF11 | Accesibilidad: etiquetas en los campos, uso con teclado y tabla alternativa del gráfico | Básico |
| RNF12 | La lógica de Kipu está en `src/kipu/motor.ts` (`responder`) para cambiarla por un modelo de IA | Básico |
| RNF13 | Revisión de seguridad (accesos, permisos, validaciones) | Planificado |
| RNF14 | Pruebas automatizadas del recorrido principal | Planificado |

## Siguiente paso

1. Hacer la revisión de seguridad con `AUDITOR.md` antes de usar datos reales (RNF13, RF25).
2. Compras (M05): registrar entradas de stock para reponer productos como el aceite (RF11).
3. Caja (M07): egresos y cierre diario (RF16).
4. Maestro de terceros (M03): pantalla para crear y editar clientes (RF18).
5. Anulación de ventas con reversa de stock, caja y deuda (RF23).
6. Kipu con IA: reemplazar `responder()` manteniendo que los números salgan de la base y que
   cualquier acción la decida el código de la app, no el modelo.
7. Pruebas automatizadas del recorrido de la exposición (RNF14).
