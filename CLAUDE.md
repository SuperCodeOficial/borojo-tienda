# Proyecto: El Tío Borojó · tienda

Tienda en línea ficticia, **solo frontend**, para el portafolio de desarrollador frontend de Maximino Rentería.
Debe demostrar lo que piden las pruebas técnicas: catálogo, búsqueda, filtros, detalle, carrito persistente y pago simulado.
Es el «Proyecto 1» del perfil frontend en `../Portafolio-multirrol` (ver su `src/data/base.ts`).

@AGENTS.md

## Identidad
- Nombre: **El Tío Borojó** (por el borojó, fruta del Chocó; el «tío» le da un tono familiar y cercano). Se define en `src/lib/marca.ts`. Lema: «Lo bueno, con sabor a Pacífico».
- Colores: café borojó `#5b2c1a`, naranja `#f97316`, crema `#fff7ed`. Tono cálido y cercano.
- Marca ficticia: nada de logos ni nombres de empresas reales. Antes de publicar, confirmar que no exista una tienda real con ese nombre.

## Stack
- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript + Tailwind CSS 4. ESLint con eslint-config-next.
- Datos: productos ficticios propios en `src/datos/*.json` (7 categorías, precios en COP), validados con Zod en `src/lib/datos/`. Las páginas llaman al repositorio (`obtenerProductos`, `obtenerProducto`) directamente; la API REST de solo lectura (`/api/productos`, `/api/productos/[id]`, `/api/categorias`) reutiliza esas funciones. Sin base de datos.
- Imágenes de productos: SVG provisionales en `public/productos/`, generadas con `npm run imagenes` (`scripts/generar-imagenes-provisionales.mjs`). Al añadir un producto, agrega su estilo en ese script.
- Carrito y pedido: Zustand con persistencia en localStorage; formularios con React Hook Form + Zod; pago simulado con `POST /api/pedidos` (solo tarjetas de prueba).
- Pruebas: Vitest + Testing Library (unitarias y de componentes, `src/**/*.test.ts(x)`; datos de ejemplo en `src/pruebas/`) y Playwright + axe-core (extremo a extremo y accesibilidad, `e2e/`, en escritorio y celular). Playwright usa el Chrome instalado en el equipo y el Chromium propio en CI.
- SEO: `sitemap.ts`, `robots.ts`, `opengraph-image.tsx`; la URL pública sale de `src/lib/sitio.ts` (`NEXT_PUBLIC_SITE_URL` o la de Vercel).
- CI: `.github/workflows/ci.yml` (tipos, lint, pruebas, build y e2e en cada PR).

## Comandos
- Desarrollo: `npm run dev -- -p 3200` (el portafolio usa el 3000 y el panel-admin el 3300)
- Tipos: `npx tsc --noEmit`
- Lint: `npm run lint`
- Producción: `npm run build`
- Pruebas: `npm test` (o `npm run test:watch`)
- Extremo a extremo: `npm run build` y luego `npm run test:e2e` (levanta `next start` en el puerto 3210)
- Nota: con `cacheComponents`, Next deja la página anterior oculta en el DOM; en Playwright busca por rol o dentro de una región.

## Fases
1. Catálogo: listado, búsqueda, filtros por categoría y precio, paginación (filtros en la URL).
2. Detalle del producto.
3. Carrito persistente (localStorage) con resumen.
4. Pago simulado con validación (sin datos reales: es una demo).
5. Pruebas, accesibilidad y Lighthouse (meta: 95+ en todo).
6. README con capturas, publicación en Vercel y alta en el portafolio.

## Convenciones
- Código, interfaz, comentarios y commits en español.
- Estados de carga, vacío y error en cada pantalla que consulta la API.
- Accesible: navegación con teclado, contraste AA, textos alternativos.
- El pago es simulado: nunca pedir ni guardar datos de tarjeta reales. Mostrar un aviso de «demo».

## Antes de terminar una tarea
1. Ejecuta `npx tsc --noEmit`, `npm run lint`, `npm test` y `npm run build`, sin errores. Si tocaste pantallas o flujos, también `npm run test:e2e`.
2. Resume qué cambiaste, por qué y qué quedó pendiente.
