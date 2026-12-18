import type { Producto } from "@/lib/api/dummyjson";
import { nombreCategoria } from "@/lib/categorias";
import type { Filtros, Orden } from "./parametros";

/**
 * Búsqueda, filtros, orden y paginación del catálogo.
 * Son funciones puras: no consultan la API ni la URL, así que se prueban fácil.
 */

export const PRODUCTOS_POR_PAGINA = 12;

/** Minúsculas y sin tildes: «Pañuelo Ácido» → «panuelo acido». */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

function textoBuscable(producto: Producto): string {
  return normalizar(
    [
      producto.title,
      producto.brand ?? "",
      producto.category,
      nombreCategoria(producto.category),
      producto.description,
    ].join(" "),
  );
}

function terminosDeBusqueda(q: string): string[] {
  return normalizar(q).split(/\s+/).filter(Boolean);
}

export function filtrarProductos(
  productos: Producto[],
  filtros: Pick<Filtros, "q" | "categoria" | "min" | "max">,
): Producto[] {
  const terminos = terminosDeBusqueda(filtros.q);

  return productos.filter((producto) => {
    if (filtros.categoria && producto.category !== filtros.categoria) return false;
    if (filtros.min !== null && producto.price < filtros.min) return false;
    if (filtros.max !== null && producto.price > filtros.max) return false;
    if (terminos.length > 0) {
      const texto = textoBuscable(producto);
      return terminos.every((termino) => texto.includes(termino));
    }
    return true;
  });
}

/** Cuántos términos aparecen en el título: lo usa el orden por relevancia. */
function puntuacionTitulo(producto: Producto, terminos: string[]): number {
  const titulo = normalizar(producto.title);
  return terminos.filter((termino) => titulo.includes(termino)).length;
}

export function ordenarProductos(
  productos: Producto[],
  orden: Orden,
  q = "",
): Producto[] {
  // `toSorted` no modifica la lista original y el orden es estable.
  switch (orden) {
    case "precio-asc":
      return productos.toSorted((a, b) => a.price - b.price);
    case "precio-desc":
      return productos.toSorted((a, b) => b.price - a.price);
    case "valoracion":
      return productos.toSorted((a, b) => b.rating - a.rating);
    case "descuento":
      return productos.toSorted((a, b) => b.discountPercentage - a.discountPercentage);
    case "nombre":
      return productos.toSorted((a, b) => a.title.localeCompare(b.title, "es"));
    case "relevancia": {
      const terminos = terminosDeBusqueda(q);
      if (terminos.length === 0) return productos;
      return productos.toSorted(
        (a, b) => puntuacionTitulo(b, terminos) - puntuacionTitulo(a, terminos),
      );
    }
  }
}

export interface Pagina<T> {
  elementos: T[];
  pagina: number;
  totalPaginas: number;
  total: number;
  /** Posición (desde 1) del primer elemento de la página; 0 si no hay. */
  desde: number;
  hasta: number;
}

export function paginar<T>(
  lista: T[],
  pagina: number,
  porPagina = PRODUCTOS_POR_PAGINA,
): Pagina<T> {
  const total = lista.length;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const inicio = (pagina - 1) * porPagina;
  const elementos = lista.slice(inicio, inicio + porPagina);

  return {
    elementos,
    pagina,
    totalPaginas,
    total,
    desde: elementos.length > 0 ? inicio + 1 : 0,
    hasta: inicio + elementos.length,
  };
}

/** Descuento entero a mostrar en la etiqueta; por debajo del mínimo no se anuncia. */
export function descuentoVisible(producto: Producto, minimo = 10): number | null {
  const descuento = Math.round(producto.discountPercentage);
  return descuento >= minimo ? descuento : null;
}

/**
 * Precio «antes» a partir del precio actual y el % de descuento de DummyJSON.
 * Ej.: 85 con 15 % → 100.
 */
export function precioAnterior(precio: number, descuento: number): number {
  return Math.round((precio / (1 - descuento / 100)) * 100) / 100;
}

/** Los N productos con más descuento (portada: «Ofertas del día»). */
export function mejoresOfertas(productos: Producto[], cantidad = 8): Producto[] {
  return ordenarProductos(productos, "descuento").slice(0, cantidad);
}

/** Los N productos mejor valorados con existencias. */
export function mejorValorados(productos: Producto[], cantidad = 8): Producto[] {
  return ordenarProductos(
    productos.filter((p) => p.stock > 0),
    "valoracion",
  ).slice(0, cantidad);
}

/** Primera foto de cada categoría: imagen de las tarjetas de categoría. */
export function fotoPorCategoria(productos: Producto[]): Map<string, string> {
  const fotos = new Map<string, string>();
  for (const producto of productos) {
    if (!fotos.has(producto.category)) fotos.set(producto.category, producto.thumbnail);
  }
  return fotos;
}

/** Atajo: aplica filtros, orden y paginación en un paso. */
export function consultarCatalogo(productos: Producto[], filtros: Filtros) {
  const filtrados = filtrarProductos(productos, filtros);
  const ordenados = ordenarProductos(filtrados, filtros.orden, filtros.q);
  return paginar(ordenados, filtros.pagina);
}

/**
 * Números de página a mostrar, con «…» en los saltos.
 * Ej.: página 6 de 12 → [1, "…", 5, 6, 7, "…", 12]
 */
export function paginasVisibles(actual: number, total: number): (number | "…")[] {
  const paginas = new Set([1, total, actual - 1, actual, actual + 1]);
  const ordenadas = [...paginas]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const resultado: (number | "…")[] = [];
  ordenadas.forEach((pagina, i) => {
    const anterior = ordenadas[i - 1];
    if (anterior !== undefined && pagina - anterior > 1) {
      // Si solo falta una página, se muestra en lugar de «…».
      resultado.push(pagina - anterior === 2 ? anterior + 1 : "…");
    }
    resultado.push(pagina);
  });
  return resultado;
}
