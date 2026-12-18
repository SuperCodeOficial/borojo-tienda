import type { Producto } from "@/lib/datos/esquemas";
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
      producto.nombre,
      producto.presentacion,
      producto.origen,
      producto.etiquetas.join(" "),
      producto.categoria,
      nombreCategoria(producto.categoria),
      producto.descripcion,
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
    if (filtros.categoria && producto.categoria !== filtros.categoria) return false;
    if (filtros.min !== null && producto.precio < filtros.min) return false;
    if (filtros.max !== null && producto.precio > filtros.max) return false;
    if (terminos.length > 0) {
      const texto = textoBuscable(producto);
      return terminos.every((termino) => texto.includes(termino));
    }
    return true;
  });
}

/** Cuántos términos aparecen en el título: lo usa el orden por relevancia. */
function puntuacionTitulo(producto: Producto, terminos: string[]): number {
  const titulo = normalizar(producto.nombre);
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
      return productos.toSorted((a, b) => a.precio - b.precio);
    case "precio-desc":
      return productos.toSorted((a, b) => b.precio - a.precio);
    case "valoracion":
      return productos.toSorted((a, b) => b.valoracion - a.valoracion || b.resenas - a.resenas);
    case "descuento":
      return productos.toSorted((a, b) => b.descuento - a.descuento);
    case "nombre":
      return productos.toSorted((a, b) => a.nombre.localeCompare(b.nombre, "es"));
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
export function descuentoVisible(producto: Producto, minimo = 1): number | null {
  const descuento = Math.round(producto.descuento);
  return descuento >= minimo ? descuento : null;
}

/**
 * Precio «antes» a partir del precio actual y el % de descuento,
 * redondeado a centenas de peso. Ej.: 17 000 con 15 % → 20 000.
 */
export function precioAnterior(precio: number, descuento: number): number {
  return Math.round(precio / (1 - descuento / 100) / 100) * 100;
}

/** Los N productos en oferta con más descuento (portada: «Ofertas del día»). */
export function mejoresOfertas(productos: Producto[], cantidad = 8): Producto[] {
  return ordenarProductos(
    productos.filter((p) => p.descuento > 0 && p.stock > 0),
    "descuento",
  ).slice(0, cantidad);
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
    if (!fotos.has(producto.categoria)) fotos.set(producto.categoria, producto.imagen);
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
