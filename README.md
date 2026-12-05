# Casa del Borrego

Sitio web informativo y menú interactivo para Casa del Borrego, restaurante de desayunos en Corral de Barrancos, Aguascalientes. El proyecto busca que los visitantes conozcan el lugar, exploren la carta desde el teléfono o la computadora y preparen un pedido para recoger.

## Qué incluye

- Página adaptable a móvil y escritorio, con identidad visual basada en el logotipo del restaurante.
- Presentación del restaurante, acceso al menú, información de visita y enlaces a Google Maps.
- Carta de 18 productos con filtros por categoría, precios y fotografías.
- Carrito en el navegador para agregar productos, cambiar cantidades y revisar el total.
- Ticket térmico de revisión y campo obligatorio para el nombre del cliente.
- Confirmación que abre WhatsApp con el nombre, los productos y el total listos para revisar y enviar.
- Animaciones discretas para los encabezados, las tarjetas del menú y algunos controles; se respetan las preferencias de movimiento reducido.

El sitio prepara un borrador de pedido: no procesa pagos ni envía el mensaje automáticamente. El cliente revisa el pedido en WhatsApp y lo envía desde allí.

## Tecnologías

- Astro con salida estática.
- React para el menú, el carrito, el ticket y los encabezados animados.
- TypeScript, Tailwind CSS 4 y Motion.
- Playwright para las pruebas de navegador.

## Requisitos

- Node.js 22.23.4 o posterior.
- npm.

## Ejecutar localmente

```powershell
npm install
Copy-Item .env.example .env.local
npm run dev
```

En macOS o Linux, usa `cp .env.example .env.local` en lugar de `Copy-Item`. Astro sirve el sitio en `http://localhost:4321`.

### Configuración de WhatsApp

`PUBLIC_WHATSAPP_NUMBER` define el número internacional que recibe el borrador. `.env.example` ya contiene el número confirmado para Casa del Borrego. Si cambia, actualiza el valor en `.env.local` antes de ejecutar o compilar el sitio. El archivo `.env.local` es local y no se sube a Git.

## Comandos

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor local de Astro. |
| `npm run build` | Genera el sitio estático en `dist/`. |
| `npm run preview` | Sirve localmente el resultado de `dist/`. |
| `npm test` | Ejecuta las pruebas de Playwright. |
| `npx playwright install chromium` | Instala Chromium para Playwright; normalmente basta hacerlo una vez. |
| `npm run images` | Regenera imágenes optimizadas desde el archivo local de fuentes. |

Las pruebas esperan el sitio en `http://localhost:4321`. Para usar otro servidor, define `BASE_URL`.

## Estructura del proyecto

- `src/pages/index.astro`: contenido y estructura principal de la página.
- `src/components/FullMenuExperience.tsx`: carta, filtros, carrito y flujo de pedido.
- `src/components/receipt-printer.tsx`: animación y presentación del ticket.
- `src/components/fancy/`: componente de revelado de texto utilizado en los encabezados.
- `src/styles/global.css`: estilos, tipografía y tokens visuales.
- `public/brand/`: logotipo y recursos de marca servidos por el sitio.
- `public/images/`: fotografías e imágenes optimizadas que usa la página.
- `tests/site.spec.js`: pruebas del diseño adaptable y de las interacciones principales.
- `docs/`: registro del negocio, propuesta de diseño y procedencia de imágenes.

## Datos y contenido

Los nombres, precios y disponibilidad de la carta provienen de una captura archivada y deben confirmarse con el restaurante antes de aceptar pedidos reales. También se deben revisar los horarios, el proceso de recolección y los permisos de uso de las fotografías. Las fuentes originales y capturas de investigación se guardan en `source-assets/`, un archivo local excluido de Git; por eso `npm run images` requiere tener ese archivo disponible.
