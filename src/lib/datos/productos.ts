import { z } from "zod";
import datosProductos from "@/datos/productos.json";
import { buscarCategoria, CATEGORIAS, type Categoria } from "@/lib/categorias";
import { esquemaProducto, type Producto } from "./esquemas";

/**
 * Repositorio de productos: el único módulo que sabe de dónde salen los datos.
 *
 * Hoy los lee de un JSON del repositorio. Si mañana vienen de una base de
 * datos o de otra API, solo cambia este archivo: las páginas y la API REST
 * siguen llamando a las mismas funciones. Por eso son asíncronas aunque el
 * JSON se cargue al instante.
 *
 * Solo se importa desde el servidor (páginas y Route Handlers), así que el
 * JSON de productos no viaja al navegador.
 */

function validarCatalogo(datos: unknown): Producto[] {
  const productos = z.array(esquemaProducto).parse(datos);

  // Reglas que un esquema por producto no ve: integridad entre registros.
  const ids = new Set<number>();
  const slugs = new Set<string>();
  for (const producto of productos) {
    if (ids.has(producto.id)) throw new Error(`Id de producto repetido: ${producto.id}`);
    if (slugs.has(producto.slug)) throw new Error(`Slug de producto repetido: ${producto.slug}`);
    if (!buscarCategoria(producto.categoria)) {
      throw new Error(`El producto ${producto.id} usa una categoría que no existe: ${producto.categoria}`);
    }
    ids.add(producto.id);
    slugs.add(producto.slug);
  }
  return productos;
}

// Se valida una sola vez, al cargar el módulo (en la compilación).
const PRODUCTOS = validarCatalogo(datosProductos);

/** Todos los productos del catálogo, en el orden del archivo. */
export async function obtenerProductos(): Promise<Producto[]> {
  return PRODUCTOS;
}

/** Un producto por su id, o `null` si no existe. */
export async function obtenerProducto(id: number): Promise<Producto | null> {
  return PRODUCTOS.find((producto) => producto.id === id) ?? null;
}

/** Un producto por su slug (la URL de la página de detalle), o `null`. */
export async function obtenerProductoPorSlug(slug: string): Promise<Producto | null> {
  return PRODUCTOS.find((producto) => producto.slug === slug) ?? null;
}

/** Otros productos de la misma categoría, primero los que tienen existencias. */
export async function obtenerRelacionados(producto: Producto, cantidad = 4): Promise<Producto[]> {
  return PRODUCTOS.filter((p) => p.categoria === producto.categoria && p.id !== producto.id)
    .toSorted((a, b) => Number(b.stock > 0) - Number(a.stock > 0))
    .slice(0, cantidad);
}

/** Las categorías de la tienda, con cuántos productos tiene cada una. */
export async function obtenerCategorias(): Promise<(Categoria & { total: number })[]> {
  return CATEGORIAS.map((categoria) => ({
    ...categoria,
    total: PRODUCTOS.filter((producto) => producto.categoria === categoria.slug).length,
  }));
}

export type { Producto };
