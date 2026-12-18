import { z } from "zod";

/**
 * Forma de los datos de la tienda. Los JSON de `src/datos` se validan con
 * estos esquemas al cargarse: si alguien escribe mal un producto, el error
 * aparece al compilar y no como una tarjeta rota en la página.
 */

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug inválido");

export const esquemaCategoria = z.object({
  slug,
  nombre: z.string().min(1),
  descripcion: z.string().min(1),
});

export const esquemaProducto = z.object({
  id: z.number().int().positive(),
  slug,
  nombre: z.string().min(1),
  descripcion: z.string().min(1),
  /** Slug de la categoría (ver categorias.json). */
  categoria: slug,
  /** Precio actual en pesos colombianos, sin decimales. */
  precio: z.number().int().positive(),
  /** Porcentaje de descuento ya aplicado al precio (0 = sin oferta). */
  descuento: z.number().min(0).max(90),
  valoracion: z.number().min(0).max(5),
  resenas: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative(),
  presentacion: z.string().min(1),
  origen: z.string().min(1),
  /** Ruta dentro de /public. */
  imagen: z.string().startsWith("/"),
  etiquetas: z.array(z.string()),
});

export type Categoria = z.infer<typeof esquemaCategoria>;
export type Producto = z.infer<typeof esquemaProducto>;
