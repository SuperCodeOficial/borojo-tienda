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
  { texto: "Frutas", href: crearUrlCatalogo({ categoria: "frutas-del-pacifico" }) },
  { texto: "Pulpas y jugos", href: crearUrlCatalogo({ categoria: "pulpas-y-jugos" }) },
  { texto: "Cosmética", href: crearUrlCatalogo({ categoria: "cosmetica-natural" }) },
  { texto: "Regalos", href: crearUrlCatalogo({ categoria: "regalos-y-kits" }) },
  { texto: "Nosotros", href: "/nosotros" },
];
