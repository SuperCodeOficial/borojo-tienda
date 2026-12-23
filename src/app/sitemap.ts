import type { MetadataRoute } from "next";
import { CATEGORIAS } from "@/lib/categorias";
import { crearUrlCatalogo, rutaProducto } from "@/lib/catalogo/parametros";
import { obtenerProductos } from "@/lib/datos/productos";
import { URL_SITIO } from "@/lib/sitio";

/**
 * /sitemap.xml: portada, catálogo, categorías y cada producto.
 * Sin `lastModified`: los datos no tienen fecha y así el sitemap se genera al compilar.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (ruta: string) => new URL(ruta, URL_SITIO).toString();
  const productos = await obtenerProductos();

  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/productos"), changeFrequency: "weekly", priority: 0.9 },
    { url: url("/nosotros"), changeFrequency: "yearly", priority: 0.3 },
    ...CATEGORIAS.map((categoria) => ({
      url: url(crearUrlCatalogo({ categoria: categoria.slug })),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...productos.map((producto) => ({
      url: url(rutaProducto(producto.slug)),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: [url(producto.imagen)],
    })),
  ];
}
