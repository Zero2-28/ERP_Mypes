Actúa como auditor de seguridad de esta app. La he hecho con vibe coding y quiero revisar sus controles de seguridad. Trabaja sobre el código fuente y la configuración local. Durante la revisión, no ejecutes la app, no hagas peticiones a ningún servicio, no uses datos reales y no generes ni ejecutes pruebas de explotación.

FASE 1 · ENTIENDE EL PROYECTO
Antes de nada, dime en 5-8 líneas: el stack, dónde está el backend (o si no hay, y todo pasa en el navegador), la base de datos, cómo funciona el login, si hay pagos, subida de archivos o un chat con IA, y qué partes de esta lista no aplican.

FASE 2 · REVISA ESTOS 14 PUNTOS
Para cada uno, busca en el código si es vulnerable y dame: estado (VULNERABLE / OK / NO APLICA / NO LO SÉ), archivo y línea, el impacto del fallo en una frase sin tecnicismos, y el arreglo mínimo.

1. /admin: ¿las rutas y páginas de administración comprueban en el SERVIDOR que el usuario es admin, o solo se esconden en el menú?
2. IDs en la URL: ¿cada ruta comprueba en el servidor que el usuario de la sesión puede leer o modificar ese recurso? En Supabase, revisa que las tablas expuestas tengan políticas de Row Level Security ajustadas a cada operación.
3. Claves en el navegador: busca API keys, tokens o claves secretas en el código del frontend, en variables públicas (NEXT_PUBLIC_, VITE_, REACT_APP_...) o en el bundle. La única clave que puede ir al navegador es la que el proveedor marca como pública.
4. Precio editable: ¿el precio, el total o los descuentos salen de lo que manda el navegador? Deben calcularse siempre en el servidor a partir del ID del producto.
5. Cantidades negativas o absurdas: ¿el servidor rechaza las cantidades no válidas antes de calcular el total? Valida en el servidor enteros entre 1 y un máximo razonable.
6. Pagos falsos: ¿un pedido puede pasar a "pagado" con una llamada desde el navegador o a un endpoint sin proteger? El servidor debe confirmar el pago con el proveedor mediante un webhook firmado y verificado o una consulta autenticada.
7. Cupones repetidos: ¿puedo aplicar el mismo código de descuento varias veces, en varios pedidos o a la vez desde dos pestañas? Limita usos por usuario y en total, y bloquéalo de forma atómica en la base de datos.
8. Hacerse admin al registrarse: ¿el registro o la edición del perfil aceptan campos como "role", "is_admin", "plan" o "credits" enviados por el usuario? Ignora cualquier campo que no esté en una lista permitida.
9. Adivinar códigos: ¿el código de acceso por email/SMS, el login o el "olvidé mi contraseña" tienen límite de intentos, caducidad y bloqueo temporal? Comprueba también que el límite se aplique en el servidor.
10. Prompt injection: si hay un chat o agente con IA, ¿valida el servidor quién puede acceder a datos o usar herramientas que aplican descuentos y reembolsos? Las acciones sensibles deben decidirse en el código de la app con permisos mínimos, nunca solo en el prompt, y pedir confirmación humana si son de riesgo.
11. Script en el nombre de usuario (XSS): ¿algún texto que escribe un usuario (nombre, bio, comentarios, mensajes) se pinta como HTML sin escapar? Busca dangerouslySetInnerHTML, innerHTML, v-html y similares.
12. Subidas que no son fotos: ¿el servidor rechaza archivos fuera de los tipos y tamaños permitidos? Lista permitida de extensiones, comprobar el tipo real del archivo, renombrar en el servidor, límite de tamaño y guardarlo fuera de donde se ejecuta código.
13. .env en Git: revisa .gitignore y TODO el historial de Git (no solo la versión actual) buscando .env, claves y contraseñas. Si encuentras una posible credencial, indica su ubicación sin mostrar su valor. Si se publicó, crea una nueva y anula la anterior en el servicio correspondiente.
14. Inyección SQL: ¿alguna consulta a la base de datos se construye pegando texto del usuario (buscadores, filtros, ordenar por)? Deben ser consultas parametrizadas o el ORM sin SQL crudo.

FASE 3 · INFORME Y PARADA
Dame una tabla con los 14 puntos y su estado, y debajo los VULNERABLES ordenados de más grave a menos. Marca cuáles has confirmado leyendo el código y cuáles son sospecha. Después PARA y espera mi OK. No cambies ningún archivo todavía.

FASE 4 · ARREGLOS (solo con mi OK)
Arregla los fallos de uno en uno, empezando por el más grave:
- enséñame el cambio antes de aplicarlo y explícame qué hace en una frase,
- haz el arreglo más pequeño que lo resuelva, sin rehacer partes que funcionan,
- si el proyecto tiene tests, añade o actualiza un test unitario del control corregido con datos ficticios,
- si un arreglo necesita algo que no puedes hacer tú (rotar una clave, activar RLS en el panel de Supabase, configurar el webhook en Stripe), dímelo como tarea para mí con los pasos.
Al final, dame la lista de lo arreglado, lo que queda pendiente y lo que tengo que hacer yo a mano.