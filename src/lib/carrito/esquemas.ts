import { z } from "zod";
import { MAXIMO_POR_PRODUCTO } from "./calculos";

/** Un producto del carrito tal como se guarda en localStorage o viaja en un pedido. */
export const esquemaItemCarrito = z.object({
  id: z.number().int().positive(),
  slug: z.string(),
  nombre: z.string(),
  precio: z.number().nonnegative(),
  descuento: z.number().min(0).max(90),
  imagen: z.string(),
  presentacion: z.string(),
  stock: z.number().int().nonnegative(),
  cantidad: z.number().int().positive().max(MAXIMO_POR_PRODUCTO),
});

export const esquemaTotales = z.object({
  unidades: z.number().int().nonnegative(),
  subtotal: z.number().nonnegative(),
  ahorro: z.number().nonnegative(),
  envio: z.number().nonnegative(),
  total: z.number().nonnegative(),
});
