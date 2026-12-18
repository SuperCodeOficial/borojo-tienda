import { useSyncExternalStore } from "react";
import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { METODOS_ENVIO, type MetodoEnvio } from "@/lib/carrito/calculos";

/**
 * Datos de envío del pedido (simulado).
 * Se guardan solo en este navegador para no tener que escribirlos otra vez;
 * no se envían a ningún servidor.
 */

export const DEPARTAMENTOS = [
  "Amazonas", "Antioquia", "Arauca", "Atlántico", "Bogotá D. C.", "Bolívar", "Boyacá",
  "Caldas", "Caquetá", "Casanare", "Cauca", "Cesar", "Chocó", "Córdoba", "Cundinamarca",
  "Guainía", "Guaviare", "Huila", "La Guajira", "Magdalena", "Meta", "Nariño",
  "Norte de Santander", "Putumayo", "Quindío", "Risaralda", "San Andrés y Providencia",
  "Santander", "Sucre", "Tolima", "Valle del Cauca", "Vaupés", "Vichada",
] as const;

const METODOS = Object.keys(METODOS_ENVIO) as [MetodoEnvio, ...MetodoEnvio[]];

export const esquemaEnvio = z.object({
  nombre: z
    .string()
    .trim()
    .min(3, "Escribe tu nombre y apellido.")
    .max(80, "Máximo 80 caracteres."),
  celular: z
    .string()
    .trim()
    .regex(/^3\d{2} ?\d{3} ?\d{4}$/, "Escribe un celular de 10 dígitos que empiece por 3."),
  correo: z.email("Escribe un correo válido, por ejemplo nombre@correo.com."),
  departamento: z.enum(DEPARTAMENTOS, "Elige un departamento."),
  ciudad: z
    .string()
    .trim()
    .min(2, "Escribe la ciudad o el municipio.")
    .max(60, "Máximo 60 caracteres."),
  direccion: z
    .string()
    .trim()
    .min(5, "Escribe la dirección completa.")
    .max(120, "Máximo 120 caracteres."),
  barrio: z.string().trim().max(60, "Máximo 60 caracteres."),
  indicaciones: z.string().trim().max(200, "Máximo 200 caracteres."),
  metodo: z.enum(METODOS, "Elige cómo quieres recibir tu pedido."),
});

export type DatosEnvio = z.infer<typeof esquemaEnvio>;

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
