/**
 * URL pública de la tienda, para el sitemap, robots y las etiquetas Open Graph.
 * 1. NEXT_PUBLIC_SITE_URL si se define (p. ej. un dominio propio).
 * 2. La URL de producción que asigna Vercel.
 * 3. En el equipo, el servidor local.
 */
function calcularUrlSitio(): URL {
  const propia = process.env.NEXT_PUBLIC_SITE_URL;
  if (propia) return new URL(propia);
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return new URL(`https://${vercel}`);
  return new URL(`http://localhost:${process.env.PORT ?? 3200}`);
}

export const URL_SITIO = calcularUrlSitio();
