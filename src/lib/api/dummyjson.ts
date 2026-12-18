import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

/**
 * Cliente de la API pública DummyJSON.
 *
 * DummyJSON no filtra por precio ni combina búsqueda y categoría, así que
 * pedimos el catálogo completo (unos 200 productos, solo los campos que usamos)
 * y lo guardamos en caché por horas. El filtrado se hace en `lib/catalogo`.
 */

const URL_BASE = "https://dummyjson.com";

const CAMPOS_PRODUCTO = [
  "title",
  "description",
  "price",
  "discountPercentage",
  "rating",
  "stock",
  "brand",
  "category",
  "thumbnail",
] as const;

const esquemaProducto = z.object({
  id: z.number().int(),
  title: z.string(),
  description: z.string(),
  price: z.number().nonnegative(),
  discountPercentage: z.number(),
  rating: z.number().min(0).max(5),
  stock: z.number().int(),
  // Casi la mitad de los productos no tiene marca.
  brand: z.string().optional(),
  category: z.string(),
  thumbnail: z.url(),
});

const esquemaListaProductos = z.object({
  products: z.array(esquemaProducto),
  total: z.number().int(),
});

const esquemaCategorias = z.array(
  z.object({
    slug: z.string(),
    name: z.string(),
  }),
);

export type Producto = z.infer<typeof esquemaProducto>;
export type CategoriaApi = z.infer<typeof esquemaCategorias>[number];

async function pedirJson(ruta: string): Promise<unknown> {
  const respuesta = await fetch(`${URL_BASE}${ruta}`);
  if (!respuesta.ok) {
    throw new Error(`DummyJSON respondió ${respuesta.status} en ${ruta}`);
  }
  return respuesta.json();
}

/** Todos los productos del catálogo, en el orden en que los da la API. */
export async function obtenerProductos(): Promise<Producto[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("productos");

  const datos = await pedirJson(
    `/products?limit=0&select=${CAMPOS_PRODUCTO.join(",")}`,
  );
  return esquemaListaProductos.parse(datos).products;
}

/** Categorías tal como las da la API (slug y nombre en inglés). */
export async function obtenerCategorias(): Promise<CategoriaApi[]> {
  "use cache";
  cacheLife("days");
  cacheTag("categorias");

  const datos = await pedirJson("/products/categories");
  return esquemaCategorias.parse(datos);
}
