import { useSyncExternalStore } from "react";
import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { esquemaPedido, type Pedido } from "./esquemas";

/**
 * Último pedido confirmado, para la página de confirmación (y para que siga
 * ahí si se recarga). No guarda datos de tarjeta: solo la descripción del pago.
 */

interface EstadoUltimoPedido {
  pedido: Pedido | null;
  guardar: (pedido: Pedido) => void;
}

export const CLAVE_ULTIMO_PEDIDO = "borojo-ultimo-pedido";

export const useUltimoPedido = create<EstadoUltimoPedido>()(
  persist(
    (set) => ({
      pedido: null,
      guardar: (pedido) => set({ pedido }),
    }),
    {
      name: CLAVE_ULTIMO_PEDIDO,
      version: 1,
      skipHydration: true,
      partialize: (estado) => ({ pedido: estado.pedido }),
      merge(guardado, actual) {
        const resultado = z.object({ pedido: esquemaPedido.nullable() }).safeParse(guardado);
        return resultado.success ? { ...actual, pedido: resultado.data.pedido } : actual;
      },
    },
  ),
);

export function useUltimoPedidoListo(): boolean {
  return useSyncExternalStore(
    (avisar) => useUltimoPedido.persist.onFinishHydration(avisar),
    () => useUltimoPedido.persist.hasHydrated(),
    () => false,
  );
}
