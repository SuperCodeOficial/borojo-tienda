"use client";

import { useEffect } from "react";
import { CLAVE_CARRITO, useCarrito } from "@/lib/carrito/tienda";
import { CLAVE_ENVIO, useEnvio } from "@/lib/pedido/envio";

/**
 * Carga el carrito y los datos de envío guardados, una vez montada la página.
 * También escucha el evento `storage`: si cambias el carrito en otra pestaña,
 * esta se actualiza sola.
 */
export function HidratarTiendas() {
  useEffect(() => {
    void useCarrito.persist.rehydrate();
    void useEnvio.persist.rehydrate();

    function alCambiarEnOtraPestana(evento: StorageEvent) {
      if (evento.key === CLAVE_CARRITO) void useCarrito.persist.rehydrate();
      if (evento.key === CLAVE_ENVIO) void useEnvio.persist.rehydrate();
    }
    window.addEventListener("storage", alCambiarEnOtraPestana);
    return () => window.removeEventListener("storage", alCambiarEnOtraPestana);
  }, []);

  return null;
}
