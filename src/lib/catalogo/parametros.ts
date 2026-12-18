import { z } from "zod";

/**
 * Filtros del catálogo guardados en la URL:
 * /productos?q=borojo&categoria=pulpas-y-jugos&min=10000&max=30000&orden=precio-asc&pagina=2
 *
 * Los valores inválidos se ignoran (se usa el valor por defecto) en lugar de
 * mostrar un error: la URL la puede escribir cualquiera.
 */

export const RUTA_CATALOGO = "/productos";

export const ORDENES = [
  "relevancia",
  "precio-asc",
  "precio-desc",
  "valoracion",
  "descuento",
  "nombre",
] as const;

export type Orden = (typeof ORDENES)[number];

export const NOMBRES_ORDEN: Record<Orden, string> = {
  relevancia: "Relevancia",
  "precio-asc": "Precio: menor a mayor",
  "precio-desc": "Precio: mayor a menor",
  valoracion: "Mejor valorados",
  descuento: "Mayor descuento",
  nombre: "Nombre (A-Z)",
};

export interface Filtros {
  q: string;
  categoria: string | null;
  min: number | null;
  max: number | null;
  orden: Orden;
  pagina: number;
}

export const FILTROS_POR_DEFECTO: Filtros = {
  q: "",
  categoria: null,
  min: null,
  max: null,
  orden: "relevancia",
  pagina: 1,
};

export type ParametrosUrl = Record<string, string | string[] | undefined>;

/**
 * Precio en pesos: solo cuentan los dígitos, así «15.000», «$ 15 000» y
 * «15000» valen lo mismo. Sin dígitos → sin filtro.
 */
const precioOpcional = z
  .preprocess((valor) => {
    if (typeof valor !== "string") return null;
    const digitos = valor.replace(/\D/g, "");
    return digitos === "" ? null : Number(digitos);
  },
    z.number().nonnegative().max(100_000_000).nullable(),
  )
  .catch(null);

const esquemaFiltros = z.object({
  q: z.string().trim().max(80).catch(""),
  categoria: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .nullable()
    .catch(null),
  min: precioOpcional,
  max: precioOpcional,
  orden: z.enum(ORDENES).catch("relevancia"),
  pagina: z.coerce.number().int().min(1).max(10_000).catch(1),
});

/** Si un parámetro viene repetido (?q=a&q=b), se usa el primero. */
function primerValor(valor: string | string[] | undefined) {
  return Array.isArray(valor) ? valor[0] : valor;
}

export function leerFiltros(parametros: ParametrosUrl): Filtros {
  const filtros = esquemaFiltros.parse({
    q: primerValor(parametros.q),
    categoria: primerValor(parametros.categoria) || null,
    min: primerValor(parametros.min),
    max: primerValor(parametros.max),
    orden: primerValor(parametros.orden),
    pagina: primerValor(parametros.pagina),
  });

  // Si el rango viene al revés (min > max), se intercambia.
  if (filtros.min !== null && filtros.max !== null && filtros.min > filtros.max) {
    [filtros.min, filtros.max] = [filtros.max, filtros.min];
  }
  return filtros;
}

/** Construye la URL del catálogo omitiendo los valores por defecto. */
export function crearUrlCatalogo(filtros: Partial<Filtros>): string {
  const parametros = new URLSearchParams();
  if (filtros.q) parametros.set("q", filtros.q);
  if (filtros.categoria) parametros.set("categoria", filtros.categoria);
  if (filtros.min != null) parametros.set("min", String(filtros.min));
  if (filtros.max != null) parametros.set("max", String(filtros.max));
  if (filtros.orden && filtros.orden !== "relevancia") {
    parametros.set("orden", filtros.orden);
  }
  if (filtros.pagina && filtros.pagina > 1) {
    parametros.set("pagina", String(filtros.pagina));
  }
  const consulta = parametros.toString();
  return consulta ? `${RUTA_CATALOGO}?${consulta}` : RUTA_CATALOGO;
}

export function hayFiltrosActivos(filtros: Filtros): boolean {
  return Boolean(
    filtros.q || filtros.categoria || filtros.min !== null || filtros.max !== null,
  );
}

/** URL de la página de detalle de un producto. */
export function rutaProducto(slug: string): string {
  return `${RUTA_CATALOGO}/${slug}`;
}
