/**
 * Nombres en español de las categorías de DummyJSON.
 * Si la API añade una categoría nueva, se muestra su nombre original.
 */
const NOMBRES_CATEGORIA: Record<string, string> = {
  beauty: "Belleza",
  fragrances: "Perfumes",
  furniture: "Muebles",
  groceries: "Mercado",
  "home-decoration": "Decoración",
  "kitchen-accessories": "Cocina",
  laptops: "Portátiles",
  "mens-shirts": "Camisas de hombre",
  "mens-shoes": "Zapatos de hombre",
  "mens-watches": "Relojes de hombre",
  "mobile-accessories": "Accesorios para celular",
  motorcycle: "Motos",
  "skin-care": "Cuidado de la piel",
  smartphones: "Celulares",
  "sports-accessories": "Deportes",
  sunglasses: "Gafas de sol",
  tablets: "Tabletas",
  tops: "Blusas y tops",
  vehicle: "Vehículos",
  "womens-bags": "Bolsos",
  "womens-dresses": "Vestidos",
  "womens-jewellery": "Joyería",
  "womens-shoes": "Zapatos de mujer",
  "womens-watches": "Relojes de mujer",
};

export interface Categoria {
  slug: string;
  nombre: string;
}

export function nombreCategoria(slug: string, nombreApi?: string): string {
  return NOMBRES_CATEGORIA[slug] ?? nombreApi ?? slug;
}

/** Convierte las categorías de la API y las ordena alfabéticamente en español. */
export function traducirCategorias(
  categorias: { slug: string; name: string }[],
): Categoria[] {
  return categorias
    .map(({ slug, name }) => ({ slug, nombre: nombreCategoria(slug, name) }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

const conNombre = (slugs: string[]): Categoria[] =>
  slugs.map((slug) => ({ slug, nombre: nombreCategoria(slug) }));

/** Categorías que se muestran en la portada. */
export const CATEGORIAS_DESTACADAS: Categoria[] = conNombre([
  "groceries",
  "beauty",
  "home-decoration",
  "smartphones",
  "fragrances",
  "kitchen-accessories",
  "womens-bags",
  "sports-accessories",
]);

export interface GrupoCategorias {
  titulo: string;
  categorias: Categoria[];
}

/** Agrupación del menú «Categorías» del encabezado (las 24 de DummyJSON). */
export const GRUPOS_CATEGORIAS: GrupoCategorias[] = [
  {
    titulo: "Mercado y hogar",
    categorias: conNombre(["groceries", "kitchen-accessories", "home-decoration", "furniture"]),
  },
  {
    titulo: "Belleza y cuidado",
    categorias: conNombre(["beauty", "skin-care", "fragrances"]),
  },
  {
    titulo: "Tecnología",
    categorias: conNombre(["smartphones", "laptops", "tablets", "mobile-accessories"]),
  },
  {
    titulo: "Moda mujer",
    categorias: conNombre([
      "womens-dresses",
      "tops",
      "womens-shoes",
      "womens-bags",
      "womens-jewellery",
      "womens-watches",
    ]),
  },
  {
    titulo: "Moda hombre",
    categorias: conNombre(["mens-shirts", "mens-shoes", "mens-watches", "sunglasses"]),
  },
  {
    titulo: "Deportes y motor",
    categorias: conNombre(["sports-accessories", "motorcycle", "vehicle"]),
  },
];
