import type { NextRequest } from "next/server";
import { consultarCatalogo } from "@/lib/catalogo/filtrar";
import { leerFiltros } from "@/lib/catalogo/parametros";
import { obtenerProductos } from "@/lib/datos/productos";

/**
 * GET /api/productos
 *
 * Mismos parámetros que la página del catálogo:
 *   q, categoria, min, max, orden, pagina
 * Ej.: /api/productos?q=borojo&categoria=pulpas-y-jugos&orden=precio-asc
 *
 * Los parámetros inválidos se ignoran, igual que en la página; la respuesta
 * incluye los filtros que se aplicaron de verdad.
 */
export async function GET(request: NextRequest) {
  const filtros = leerFiltros(Object.fromEntries(request.nextUrl.searchParams));
  const resultado = consultarCatalogo(await obtenerProductos(), filtros);

  return Response.json({
    productos: resultado.elementos,
    total: resultado.total,
    pagina: resultado.pagina,
    totalPaginas: resultado.totalPaginas,
    filtros,
  });
}
