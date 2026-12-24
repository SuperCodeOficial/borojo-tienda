# El Tío Borojó · tienda en línea

> «Lo bueno, con sabor a Pacífico»

Tienda en línea **ficticia** de productos naturales del Chocó: borojó, frutas, pulpas, dulces, bebidas y cosmética.
Es un proyecto de portafolio de **frontend**. Recorre el flujo completo de un comercio electrónico: catálogo, búsqueda, filtros, detalle, carrito persistente y un pago **simulado**.

**Demo:** _pendiente de publicar en Vercel_ · **Código:** [github.com/SuperCodeOficial/borojo-tienda](https://github.com/SuperCodeOficial/borojo-tienda)

> [!NOTE]
> Es una demostración. La marca, los productos y los precios son inventados, y el pago no cobra nada: solo acepta las tarjetas de prueba de abajo.

![Inicio de la tienda en escritorio](docs/capturas/escritorio-inicio.jpg)

## Qué se puede hacer

- **Catálogo con búsqueda y filtros:** búsqueda sin tildes ni mayúsculas, filtro por categoría y rango de precio, orden y paginación. Los filtros viven en la URL, así que se pueden compartir y el botón «atrás» funciona.
- **Detalle del producto:** imagen, precio con descuento, presentación y origen, selector de cantidad y productos relacionados.
- **Carrito persistente:** se guarda en el navegador (localStorage), permite cambiar cantidades, eliminar con opción de deshacer y vaciar con confirmación. Calcula subtotal, ahorro, envío y lo que falta para el envío gratis.
- **Pago en cuatro pasos:** carrito → envío → revisión → pago. Los formularios validan cada campo y muestran el resumen de errores.
- **Pago simulado:** una API propia (`POST /api/pedidos`) revisa el pedido contra el catálogo (si un precio o la existencia cambió, lo rechaza con el detalle), y aprueba o rechaza el pago según la tarjeta de prueba. También hay pago contra entrega.
- **API REST de solo lectura:** `/api/productos`, `/api/productos/[id]` y `/api/categorias`.

## Capturas

| Catálogo filtrado | Detalle del producto |
| --- | --- |
| ![Catálogo filtrado por pulpas y jugos, ordenado por precio](docs/capturas/escritorio-catalogo.jpg) | ![Detalle de la pulpa de borojó familiar](docs/capturas/escritorio-detalle.jpg) |

| Carrito con resumen | Validación del envío |
| --- | --- |
| ![Carrito con dos productos y el resumen del pedido](docs/capturas/escritorio-carrito.jpg) | ![Formulario de envío con los errores de validación](docs/capturas/escritorio-validacion.jpg) |

En el celular:

<p>
  <img src="docs/capturas/movil-inicio.jpg" alt="Inicio en el celular" width="260">
  <img src="docs/capturas/movil-detalle.jpg" alt="Detalle del producto en el celular" width="260">
</p>

## Tecnologías

| Área | Herramientas |
| --- | --- |
| Base | Next.js 16 (App Router, Turbopack, Cache Components), React 19, TypeScript |
| Estilos | Tailwind CSS 4, fuentes con `next/font`, imágenes con `next/image` (AVIF y WebP) |
| Estado | Zustand con persistencia en localStorage |
| Formularios | React Hook Form + Zod (las mismas reglas en el navegador y en la API) |
| Datos | JSON propios validados con Zod; sin base de datos |
| Pruebas | Vitest + Testing Library (unitarias y de componentes), Playwright + axe-core (extremo a extremo y accesibilidad) |
| Calidad | ESLint, GitHub Actions (tipos, lint, pruebas, build y e2e en cada PR) |
| SEO | Metadatos por página, Open Graph, `sitemap.xml`, `robots.txt` e imagen para redes generada |

## Calidad y accesibilidad

- **83 pruebas unitarias y de componentes:** filtros, URL del catálogo, cálculos del carrito, tienda persistente, validación de tarjetas, procesamiento del pedido y los componentes del carrito y del envío.
- **Pruebas extremo a extremo en escritorio y celular:** una compra completa (buscar → agregar → envío → revisión → pago → confirmación), el carrito que sobrevive a una recarga y el pago rechazado.
- **Accesibilidad revisada con axe** (WCAG 2.2 AA) en todas las páginas, también con el carrito lleno y el formulario de envío. Navegación con teclado, enlace «Saltar al contenido», foco visible, contraste AA y textos alternativos.
- **Lighthouse en celular** (medido en local): 100 en accesibilidad, buenas prácticas y SEO en las páginas públicas; rendimiento de 97–98 en el inicio y el detalle.

## Tarjetas de prueba

| Tarjeta | Número | Resultado |
| --- | --- | --- |
| Visa | `4242 4242 4242 4242` | Aprobada |
| Mastercard | `5555 5555 5555 4444` | Aprobada |
| Visa | `4000 0000 0000 0002` | Rechazada |

Sirven cualquier fecha de vencimiento futura y cualquier código de seguridad de 3 o 4 dígitos; en la pantalla de pago hay un botón para llenar cada tarjeta. Otros números no se aceptan. A la API solo llegan los últimos 4 dígitos: la tienda no guarda ni envía el número completo.

## Cómo ejecutarlo

Requiere Node.js 22 o superior.

```bash
npm install
npm run dev -- -p 3200        # http://localhost:3200
```

| Comando | Para qué |
| --- | --- |
| `npm run build` y `npm start` | Versión de producción |
| `npx tsc --noEmit` | Revisar los tipos |
| `npm run lint` | Revisar el estilo del código |
| `npm test` | Pruebas unitarias y de componentes |
| `npm run test:e2e` | Pruebas extremo a extremo (primero `npm run build`; usa el puerto 3210) |
| `npm run imagenes` | Regenerar las imágenes provisionales de los productos |

Variable opcional: `NEXT_PUBLIC_SITE_URL`, la URL pública para el sitemap y las etiquetas para redes. En Vercel se toma sola.

## Estructura

```
src/
├── app/            Rutas: inicio, productos, carrito, pedido (envío, revisión, pago, confirmación) y la API
├── componentes/    Interfaz por área: catálogo, carrito, pedido, inicio, diseño y ui
├── datos/          Productos y categorías ficticios (JSON)
├── lib/            Lógica sin interfaz: catálogo, carrito, pedido, datos, marca y sitio
└── pruebas/        Fábricas de datos de prueba
e2e/                Pruebas con Playwright
```

## Créditos

- Las imágenes de los productos son ilustraciones provisionales generadas por el propio proyecto.
- Fotos del Pacífico tomadas de Wikimedia Commons, con crédito visible en cada diapositiva: Mussi Katz (CC0), MaraPolanco (CC BY-SA 4.0), Jose Montoya (CC BY-SA 4.0) y Philipp Weigell (CC BY 3.0).

---

Hecho por **Maximino Rentería** como proyecto de portafolio frontend.
