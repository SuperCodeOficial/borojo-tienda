import { obtenerCategorias } from "@/lib/datos/productos";

/** GET /api/categorias: las categorías con su número de productos. */
export async function GET() {
  return Response.json(await obtenerCategorias());
}
