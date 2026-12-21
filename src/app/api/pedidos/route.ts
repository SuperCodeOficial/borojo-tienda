import type { NextRequest } from "next/server";
import { z } from "zod";
import { obtenerProductos } from "@/lib/datos/productos";
import { esquemaSolicitudPedido } from "@/lib/pedido/esquemas";
import { crearNumeroPedido, procesarPedido } from "@/lib/pedido/procesar";

// Mensajes de error genéricos de Zod en español (los propios ya lo están).
z.config(z.locales.es());

/** Lo que tarda el «banco» simulado en responder. */
const DEMORA_MS = 1200;

/**
 * POST /api/pedidos — confirma un pedido simulado.
 *
 * 201 con el pedido · 400 si el cuerpo no es válido · 402 si la tarjeta de
 * prueba es de rechazo · 409 si cambiaron precios o existencias ·
 * 422 si la tarjeta no es de prueba.
 *
 * No guarda nada: es una demo sin base de datos.
 */
export async function POST(request: NextRequest) {
  let cuerpo: unknown;
  try {
    cuerpo = await request.json();
  } catch {
    return Response.json({ error: "El cuerpo debe ser JSON." }, { status: 400 });
  }

  const solicitud = esquemaSolicitudPedido.safeParse(cuerpo);
  if (!solicitud.success) {
    return Response.json(
      {
        error: "Los datos del pedido no son válidos.",
        detalles: solicitud.error.issues.map((problema) => problema.message),
      },
      { status: 400 },
    );
  }

  await new Promise((resolver) => setTimeout(resolver, DEMORA_MS));

  const fecha = new Date();
  const resultado = procesarPedido(solicitud.data, await obtenerProductos(), {
    fecha,
    numero: crearNumeroPedido(fecha, crypto.randomUUID()),
  });

  if (!resultado.ok) {
    return Response.json(
      { error: resultado.error, detalles: resultado.detalles },
      { status: resultado.estado },
    );
  }
  return Response.json(resultado.pedido, { status: 201 });
}
