import type { NextRequest } from "next/server";
import { z } from "zod";
import { obtenerProducto } from "@/lib/datos/productos";

const esquemaId = z.coerce.number().int().positive();

/**
 * GET /api/productos/:id
 *
 * 200 con el producto, 400 si el id no es un entero positivo,
 * 404 si no existe.
 */
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/productos/[id]">) {
  const { id } = await ctx.params;
  const idValido = esquemaId.safeParse(id);

  if (!idValido.success) {
    return Response.json(
      { error: "El id debe ser un número entero positivo." },
      { status: 400 },
    );
  }

  const producto = await obtenerProducto(idValido.data);
  if (!producto) {
    return Response.json(
      { error: `No existe un producto con id ${idValido.data}.` },
      { status: 404 },
    );
  }

  return Response.json(producto);
}
