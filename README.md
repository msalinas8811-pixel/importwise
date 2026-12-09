# ImportWise

Costeo y control de importaciones: cuánto te cuesta cada producto puesto en tu bodega, el seguimiento del embarque y los pagos al proveedor.

## Qué incluye (versión 1)
- **Costeo**: contenedor (20, 40, 40 HC u otra medida), flete y gastos locales repartidos por volumen, DAI por producto, IVA de importación, precio de venta sugerido, ganancia y margen. Usa las mismas fórmulas del módulo de importaciones de Importoys 360.
- **Tablas** sin descuento y con descuento del proveedor; copiar, enviar por WhatsApp o descargar en Excel. Informe en PDF (imprimir).
- **Seguimiento**: Costeo → Aprobada → Orden de compra → En tránsito → En aduana → Recibida, con naviera, BL, contenedor, ETD/ETA e historial.
- **Pagos** al proveedor: anticipos, saldo y avance.
- **Proveedores**: directorio con lo comprado y lo pendiente.
- **Ajustes**: empresa, moneda, IVA, pago a cuenta (1.75% en El Salvador; 0 si no aplica), tasas de DAI y capacidad de contenedores.
- Funciona como app instalable (PWA) y sin internet.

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
- js/calc.js (fórmulas) · js/store.js (datos) · js/app.js (pantallas)
- img/icon.svg
