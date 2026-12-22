import {
  aProductoCarrito,
  calcularTotales,
  maximoPermitido,
  type ItemCarrito,
} from "@/lib/carrito/calculos";
import type { Producto } from "@/lib/datos/esquemas";
import { formatearPrecio } from "@/lib/formato";
import { describirPago, type Pedido, type SolicitudPedido } from "./esquemas";
import { resultadoPorUltimos4 } from "./tarjeta";

/**
 * Reglas del servidor para confirmar un pedido simulado.
 *
 * El navegador no es fuente de verdad: precios y existencias se toman del
 * catálogo, y el total se recalcula aquí. Es una función pura (recibe el
 * catálogo, la fecha y el número) para poder probarla sin servidor.
 */

export type ResultadoPedido =
  | { ok: true; pedido: Pedido }
  | { ok: false; estado: 402 | 409 | 422; error: string; detalles: string[] };

export function procesarPedido(
  solicitud: SolicitudPedido,
  catalogo: Producto[],
  { fecha, numero }: { fecha: Date; numero: string },
): ResultadoPedido {
  const detalles: string[] = [];
  const items: ItemCarrito[] = [];

  for (const { id, cantidad, precio } of solicitud.items) {
    const producto = catalogo.find((p) => p.id === id);
    if (!producto) {
      detalles.push(`Un producto del carrito ya no está disponible (id ${id}).`);
      continue;
    }
    const maximo = maximoPermitido(producto.stock);
    if (maximo === 0) {
      detalles.push(`${producto.nombre} se agotó.`);
    } else if (cantidad > maximo) {
      detalles.push(`De ${producto.nombre} solo puedes pedir ${maximo}.`);
    }
    if (producto.precio !== precio) {
      detalles.push(`El precio de ${producto.nombre} cambió a ${formatearPrecio(producto.precio)}.`);
    }
    items.push({ ...aProductoCarrito(producto), cantidad });
  }

  if (detalles.length > 0) {
    return {
      ok: false,
      estado: 409,
      error: "Tu carrito cambió desde que agregaste los productos.",
      detalles,
    };
  }

  const { pago } = solicitud;
  if (pago.metodo === "tarjeta") {
    const resultado = resultadoPorUltimos4(pago.ultimos4);
    if (resultado === null) {
      return {
        ok: false,
        estado: 422,
        error: "Esta tienda es una demo: solo acepta tarjetas de prueba.",
        detalles: [],
      };
    }
    if (resultado === "rechazada") {
      return {
        ok: false,
        estado: 402,
        error: "El banco (simulado) rechazó el pago por fondos insuficientes.",
        detalles: ["Prueba con otra tarjeta de prueba o elige pago contra entrega."],
      };
    }
  }

  return {
    ok: true,
    pedido: {
      numero,
      fecha: fecha.toISOString(),
      items,
      totales: calcularTotales(items, solicitud.envio.metodo),
      envio: solicitud.envio,
      pago: { metodo: pago.metodo, descripcion: describirPago(pago) },
    },
  };
}

/** «TB-20261218-7F3A9C» (TB = Tío Borojó): fecha y 6 caracteres aleatorios. */
export function crearNumeroPedido(fecha: Date, aleatorio: string): string {
  const dia = fecha.toISOString().slice(0, 10).replaceAll("-", "");
  return `TB-${dia}-${aleatorio.replace(/-/g, "").slice(0, 6).toUpperCase()}`;
}
