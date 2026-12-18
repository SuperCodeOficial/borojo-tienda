import { useSyncExternalStore } from "react";
import { z } from "zod";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { limitarCantidad, type ItemCarrito, type ProductoCarrito } from "./calculos";

/**
 * Carrito guardado en localStorage con Zustand.
 *
 * `skipHydration`: el servidor no conoce el localStorage, así que el primer
 * render del navegador debe coincidir con el del servidor (carrito vacío).
 * Después, <HidratarTiendas /> carga lo guardado y `useCarritoListo` avisa
 * a los componentes para que no muestren «vacío» antes de tiempo.
 */

interface EstadoCarrito {
  items: ItemCarrito[];
  /** Devuelve cuántas unidades se agregaron de verdad (puede ser menos por el stock). */
  agregar: (producto: ProductoCarrito, cantidad?: number) => number;
  cambiarCantidad: (id: number, cantidad: number) => void;
  quitar: (id: number) => void;
  /** Vuelve a poner un producto quitado en su posición (para «Deshacer»). */
  restaurar: (item: ItemCarrito, posicion: number) => void;
  vaciar: () => void;
}

const esquemaItem = z.object({
  id: z.number().int().positive(),
  slug: z.string(),
  nombre: z.string(),
  precio: z.number().nonnegative(),
  descuento: z.number().min(0).max(90),
  imagen: z.string(),
  presentacion: z.string(),
  stock: z.number().int().nonnegative(),
  cantidad: z.number().int().positive(),
});

const esquemaGuardado = z.object({ items: z.array(esquemaItem) });

export const CLAVE_CARRITO = "borojo-carrito";

export const useCarrito = create<EstadoCarrito>()(
  persist(
    (set, get) => ({
      items: [],

      agregar(producto, cantidad = 1) {
        const existente = get().items.find((item) => item.id === producto.id);
        const actual = existente?.cantidad ?? 0;
        const nueva = limitarCantidad(actual + cantidad, producto.stock);
        if (nueva <= actual) return 0;

        set((estado) => ({
          items: existente
            ? estado.items.map((item) =>
                item.id === producto.id ? { ...item, ...producto, cantidad: nueva } : item,
              )
            : [...estado.items, { ...producto, cantidad: nueva }],
        }));
        return nueva - actual;
      },

      cambiarCantidad(id, cantidad) {
        set((estado) => ({
          items: estado.items.map((item) =>
            item.id === id ? { ...item, cantidad: limitarCantidad(cantidad, item.stock) } : item,
          ),
        }));
      },

      quitar(id) {
        set((estado) => ({ items: estado.items.filter((item) => item.id !== id) }));
      },

      restaurar(item, posicion) {
        set((estado) => {
          if (estado.items.some((i) => i.id === item.id)) return estado;
          const items = [...estado.items];
          items.splice(posicion, 0, item);
          return { items };
        });
      },

      vaciar() {
        set({ items: [] });
      },
    }),
    {
      name: CLAVE_CARRITO,
      version: 1,
      skipHydration: true,
      partialize: (estado) => ({ items: estado.items }),
      // Lo guardado lo puede haber tocado cualquiera: si no es válido, se ignora.
      merge(guardado, actual) {
        const resultado = esquemaGuardado.safeParse(guardado);
        return resultado.success ? { ...actual, items: resultado.data.items } : actual;
      },
    },
  ),
);

/** `true` cuando el carrito ya se cargó desde localStorage. */
export function useCarritoListo(): boolean {
  return useSyncExternalStore(
    (avisar) => useCarrito.persist.onFinishHydration(avisar),
    () => useCarrito.persist.hasHydrated(),
    () => false,
  );
}
