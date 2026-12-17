# ImportWise

Costeo y control de importaciones: cuánto te cuesta cada producto puesto en tu bodega, el seguimiento del embarque y los pagos al proveedor.

## Qué incluye (versión 3)
- **Compras**: cada importación aprobada crea su compra internacional «por registrar». Cuando la importación queda «Recibida», se registra la compra. También compras locales a proveedores del país.
- **Inventario**: al registrar una compra, los productos entran con su costo puesto en bodega y el origen de cada ingreso (compra, importación, orden de compra, contenedor, BL, proveedor). Existencias, costo promedio, valor, existencia mínima, salidas y ajustes.
- **Español e inglés**: botón ES / EN en el menú y en Ajustes.
- **Simulador de contenedores**: 20' DV, 20' HC, 40' DV, 40' HC, 45' HC, refrigerados (20' RF, 40' RH) y techo abierto (20' OT, 40' OT). Contenedor 3D que se llena por producto, volumen y peso, cuántas cajas caben (prueba las 6 posiciones), comparación entre tamaños y recomendación del más pequeño donde cabe.
- **Costeo**: contenedor (cualquiera de los anteriores u otra medida), con vista 3D del espacio ocupado, flete y gastos locales repartidos por volumen, DAI por producto, IVA de importación, precio de venta sugerido, ganancia y margen. Usa las mismas fórmulas del módulo de importaciones de Importoys 360.
- **Tablas** sin descuento y con descuento del proveedor; copiar, enviar por WhatsApp o descargar en Excel. Informe en PDF (imprimir).
- **Seguimiento**: Costeo → Aprobada → Orden de compra → En tránsito → En aduana → Recibida, con naviera, BL, contenedor, ETD/ETA e historial.
- **Pagos** al proveedor: anticipos, saldo y avance.
- **Proveedores**: directorio con lo comprado y lo pendiente.
- **Ajustes**: empresa, moneda, IVA, pago a cuenta (1.75% en El Salvador; 0 si no aplica), tasas de DAI y capacidad de contenedores.
- Diseño con paneles de cristal, escena animada del puerto y animaciones suaves (respeta «reducir movimiento» del sistema).
- Funciona como app instalable (PWA) y sin internet; las fuentes van incluidas.

## Datos
En esta versión todo se guarda en el equipo donde se usa (navegador). En Ajustes hay copia de seguridad para descargar y restaurar.
Siguiente fase para venderla: cuentas por empresa en la nube (Firebase) con varios usuarios y suscripción mensual.

## Probar en la PC
Abre una terminal en esta carpeta y ejecuta:
    npx serve .
y abre la dirección que muestra. (También se puede publicar en Cloudflare Pages o Firebase Hosting como sitio estático.)

## Archivos
- index.html · manifest.json · sw.js (sin internet)
- css/app.css
- js/calc.js (fórmulas) · js/i18n.js (idiomas) · js/ops.js (compras e inventario) · js/store.js (datos y medidas de contenedores) · js/app.js (pantallas)
- img/icon.svg · icon-192.png · icon-512.png (logo)
- fonts/ (Bricolage Grotesque y Plus Jakarta Sans, licencia SIL OFL)
