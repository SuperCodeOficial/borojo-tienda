"use client";

import { useEffect } from "react";
import { CLAVE_CARRITO, useCarrito } from "@/lib/carrito/tienda";
import { CLAVE_ENVIO, useEnvio } from "@/lib/pedido/envio";
import { CLAVE_ULTIMO_PEDIDO, useUltimoPedido } from "@/lib/pedido/ultimoPedido";

const TIENDAS = [
  { clave: CLAVE_CARRITO, tienda: useCarrito },
  { clave: CLAVE_ENVIO, tienda: useEnvio },
  { clave: CLAVE_ULTIMO_PEDIDO, tienda: useUltimoPedido },
];

/**
 * Carga lo guardado en localStorage (carrito, envío y último pedido) una vez
 * montada la página. También escucha el evento `storage`: si algo cambia en
 * otra pestaña, esta se actualiza sola.
 */
export function HidratarTiendas() {
  useEffect(() => {
    for (const { tienda } of TIENDAS) void tienda.persist.rehydrate();

    function alCambiarEnOtraPestana(evento: StorageEvent) {
      const cambio = TIENDAS.find(({ clave }) => clave === evento.key);
      if (cambio) void cambio.tienda.persist.rehydrate();
    }
    window.addEventListener("storage", alCambiarEnOtraPestana);
    return () => window.removeEventListener("storage", alCambiarEnOtraPestana);
  }, []);

  return null;
}
