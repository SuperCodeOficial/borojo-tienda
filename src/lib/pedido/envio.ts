import { useSyncExternalStore } from "react";
import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { esquemaEnvio, type DatosEnvio } from "./esquemas";

export { DEPARTAMENTOS, esquemaEnvio, type DatosEnvio } from "./esquemas";

/**
 * Datos de envío del pedido (simulado).
 * Se guardan solo en este navegador para no tener que escribirlos otra vez;
 * solo viajan a la API al confirmar el pedido, que no los guarda.
 */

interface EstadoEnvio {
  datos: DatosEnvio | null;
  guardar: (datos: DatosEnvio) => void;
  borrar: () => void;
}

export const CLAVE_ENVIO = "borojo-envio";

export const useEnvio = create<EstadoEnvio>()(
  persist(
    (set) => ({
      datos: null,
      guardar: (datos) => set({ datos }),
      borrar: () => set({ datos: null }),
    }),
    {
      name: CLAVE_ENVIO,
      version: 1,
      skipHydration: true,
      partialize: (estado) => ({ datos: estado.datos }),
      merge(guardado, actual) {
        const resultado = z.object({ datos: esquemaEnvio.nullable() }).safeParse(guardado);
        return resultado.success ? { ...actual, datos: resultado.data.datos } : actual;
      },
    },
  ),
);

export function useEnvioListo(): boolean {
  return useSyncExternalStore(
    (avisar) => useEnvio.persist.onFinishHydration(avisar),
    () => useEnvio.persist.hasHydrated(),
    () => false,
  );
}
