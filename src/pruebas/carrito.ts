import { act } from "@testing-library/react";
import type { ItemCarrito } from "@/lib/carrito/calculos";
import { useCarrito } from "@/lib/carrito/tienda";
import { useEnvio } from "@/lib/pedido/envio";

/**
 * Deja el carrito con estos productos y marcado como «cargado», como
 * después de que <HidratarTiendas /> lo lee de localStorage.
 */
export async function prepararCarrito(items: ItemCarrito[] = []) {
  await act(async () => {
    useCarrito.setState({ items });
    await useCarrito.persist.rehydrate();
    useEnvio.setState({ datos: null });
    await useEnvio.persist.rehydrate();
  });
}
