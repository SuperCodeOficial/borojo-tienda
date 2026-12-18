import { z } from "zod";
import datosCategorias from "@/datos/categorias.json";
import { esquemaCategoria, type Categoria } from "@/lib/datos/esquemas";

/**
 * Categorías de la tienda. Son pocas y no cambian, así que se cargan de forma
 * síncrona: las usan también los menús, que son componentes de cliente.
 */
export const CATEGORIAS: Categoria[] = z.array(esquemaCategoria).parse(datosCategorias);

export type { Categoria };

const PORSLUG = new Map(CATEGORIAS.map((categoria) => [categoria.slug, categoria]));

export function buscarCategoria(slug: string): Categoria | undefined {
  return PORSLUG.get(slug);
}

export function nombreCategoria(slug: string): string {
  return PORSLUG.get(slug)?.nombre ?? slug;
}

/** Categorías ordenadas alfabéticamente (selector de filtros). */
export const CATEGORIAS_ALFABETICAS: Categoria[] = CATEGORIAS.toSorted((a, b) =>
  a.nombre.localeCompare(b.nombre, "es"),
);

export interface GrupoCategorias {
  titulo: string;
  categorias: Categoria[];
}

function agrupar(titulo: string, slugs: string[]): GrupoCategorias {
  return {
    titulo,
    categorias: slugs.map((slug) => {
      const categoria = PORSLUG.get(slug);
      if (!categoria) throw new Error(`La categoría «${slug}» no existe en categorias.json`);
      return categoria;
    }),
  };
}

/** Agrupación del menú «Categorías» del encabezado y del menú móvil. */
export const GRUPOS_CATEGORIAS: GrupoCategorias[] = [
  agrupar("Del campo a tu mesa", ["frutas-del-pacifico", "pulpas-y-jugos", "despensa-natural"]),
  agrupar("Dulces y bebidas", ["dulces-y-conservas", "bebidas-tradicionales"]),
  agrupar("Cuidado y regalos", ["cosmetica-natural", "regalos-y-kits"]),
];
