import type { Producto } from "@/lib/datos/esquemas";
import { precioAnterior } from "@/lib/catalogo/filtrar";
import { ENVIO_GRATIS_DESDE } from "@/lib/formato";

/**
 * Reglas del carrito y del envío. Son funciones puras (sin React ni
 * localStorage) para poder probarlas sin navegador.
 */

/** Tope por producto aunque haya más existencias: evita pedidos absurdos. */
export const MAXIMO_POR_PRODUCTO = 10;

/** Lo que guarda el carrito de cada producto: una copia de lo que se mostró al agregarlo. */
export interface ProductoCarrito {
  id: number;
  slug: string;
  nombre: string;
  precio: number;
  descuento: number;
  imagen: string;
  presentacion: string;
  stock: number;
}

export interface ItemCarrito extends ProductoCarrito {
  cantidad: number;
}

export function aProductoCarrito(producto: Producto): ProductoCarrito {
  const { id, slug, nombre, precio, descuento, imagen, presentacion, stock } = producto;
  return { id, slug, nombre, precio, descuento, imagen, presentacion, stock };
}

/** Cuántas unidades se pueden tener de un producto (0 si está agotado). */
export function maximoPermitido(stock: number): number {
  return Math.max(0, Math.min(stock, MAXIMO_POR_PRODUCTO));
}

/** Ajusta una cantidad al rango válido: de 1 al máximo permitido (o 0 si no hay). */
export function limitarCantidad(cantidad: number, stock: number): number {
  const maximo = maximoPermitido(stock);
  if (maximo === 0) return 0;
  const entera = Number.isFinite(cantidad) ? Math.floor(cantidad) : 1;
  return Math.min(Math.max(1, entera), maximo);
}

export function contarUnidades(items: ItemCarrito[]): number {
  return items.reduce((total, item) => total + item.cantidad, 0);
}

export function calcularSubtotal(items: ItemCarrito[]): number {
  return items.reduce((total, item) => total + item.precio * item.cantidad, 0);
}

/** Cuánto se ahorra frente al precio sin descuento. */
export function calcularAhorro(items: ItemCarrito[]): number {
  return items.reduce(
    (total, item) =>
      item.descuento > 0
        ? total + (precioAnterior(item.precio, item.descuento) - item.precio) * item.cantidad
        : total,
    0,
  );
}

// --- Envío ---------------------------------------------------------------------

export const METODOS_ENVIO = {
  estandar: {
    nombre: "Estándar",
    plazo: "2 a 4 días hábiles en capitales; 5 a 8 en el resto del país.",
    tarifa: 12_000,
    gratisDesde: ENVIO_GRATIS_DESDE as number | null,
  },
  express: {
    nombre: "Exprés",
    plazo: "1 a 2 días hábiles en capitales.",
    tarifa: 18_000,
    gratisDesde: null as number | null,
  },
} as const;

export type MetodoEnvio = keyof typeof METODOS_ENVIO;

export function costoEnvio(subtotal: number, metodo: MetodoEnvio): number {
  if (subtotal === 0) return 0;
  const { tarifa, gratisDesde } = METODOS_ENVIO[metodo];
  return gratisDesde !== null && subtotal >= gratisDesde ? 0 : tarifa;
}

/** Lo que falta para el envío gratis estándar (0 si ya se alcanzó). */
export function faltaParaEnvioGratis(subtotal: number): number {
  return Math.max(0, ENVIO_GRATIS_DESDE - subtotal);
}

export interface Totales {
  unidades: number;
  subtotal: number;
  ahorro: number;
  envio: number;
  total: number;
}

export function calcularTotales(items: ItemCarrito[], metodo: MetodoEnvio): Totales {
  const subtotal = calcularSubtotal(items);
  const envio = costoEnvio(subtotal, metodo);
  return {
    unidades: contarUnidades(items),
    subtotal,
    ahorro: calcularAhorro(items),
    envio,
    total: subtotal + envio,
  };
}
