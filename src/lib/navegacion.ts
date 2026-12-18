import { crearUrlCatalogo } from "@/lib/catalogo/parametros";

export interface Enlace {
  texto: string;
  href: string;
  /** Se pinta resaltado (p. ej. «Ofertas»). */
  destacado?: boolean;
}

/** Accesos directos de la barra principal, junto al menú «Categorías». */
export const ENLACES_PRINCIPALES: Enlace[] = [
  { texto: "Ofertas", href: crearUrlCatalogo({ orden: "descuento" }), destacado: true },
  { texto: "Mejor valorados", href: crearUrlCatalogo({ orden: "valoracion" }) },
  { texto: "Mercado", href: crearUrlCatalogo({ categoria: "groceries" }) },
  { texto: "Belleza", href: crearUrlCatalogo({ categoria: "beauty" }) },
  { texto: "Tecnología", href: crearUrlCatalogo({ categoria: "smartphones" }) },
  { texto: "Hogar", href: crearUrlCatalogo({ categoria: "home-decoration" }) },
  { texto: "Nosotros", href: "/nosotros" },
];
