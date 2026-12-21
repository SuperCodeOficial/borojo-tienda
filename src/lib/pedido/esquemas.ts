import { z } from "zod";
import { MAXIMO_POR_PRODUCTO, METODOS_ENVIO, type MetodoEnvio } from "@/lib/carrito/calculos";
import { esquemaItemCarrito, esquemaTotales } from "@/lib/carrito/esquemas";

/**
 * Esquemas del pedido. Sin React ni localStorage: los usan tanto el
 * navegador (formularios) como el servidor (POST /api/pedidos).
 */

export const DEPARTAMENTOS = [
  "Amazonas", "Antioquia", "Arauca", "Atlántico", "Bogotá D. C.", "Bolívar", "Boyacá",
  "Caldas", "Caquetá", "Casanare", "Cauca", "Cesar", "Chocó", "Córdoba", "Cundinamarca",
  "Guainía", "Guaviare", "Huila", "La Guajira", "Magdalena", "Meta", "Nariño",
  "Norte de Santander", "Putumayo", "Quindío", "Risaralda", "San Andrés y Providencia",
  "Santander", "Sucre", "Tolima", "Valle del Cauca", "Vaupés", "Vichada",
] as const;

const METODOS = Object.keys(METODOS_ENVIO) as [MetodoEnvio, ...MetodoEnvio[]];

// --- Envío ---------------------------------------------------------------------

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

// --- Pago ----------------------------------------------------------------------

/**
 * Lo que el navegador manda sobre el pago. De la tarjeta solo viajan los
 * últimos 4 dígitos: el número completo nunca sale del formulario.
 */
export const esquemaPago = z.discriminatedUnion("metodo", [
  z.object({
    metodo: z.literal("tarjeta"),
    ultimos4: z.string().regex(/^\d{4}$/),
    cuotas: z.number().int().min(1).max(36),
  }),
  z.object({ metodo: z.literal("contraentrega") }),
]);

export type DatosPago = z.infer<typeof esquemaPago>;

export function describirPago(pago: DatosPago): string {
  if (pago.metodo === "contraentrega") return "Pago contra entrega";
  const cuotas = pago.cuotas === 1 ? "1 cuota" : `${pago.cuotas} cuotas`;
  return `Tarjeta de prueba terminada en ${pago.ultimos4} · ${cuotas}`;
}

// --- Pedido --------------------------------------------------------------------

/** POST /api/pedidos: el precio va para detectar si cambió desde que se agregó. */
export const esquemaSolicitudPedido = z.object({
  items: z
    .array(
      z.object({
        id: z.number().int().positive(),
        cantidad: z.number().int().min(1).max(MAXIMO_POR_PRODUCTO),
        precio: z.number().int().nonnegative(),
      }),
    )
    .min(1, "El carrito está vacío.")
    .max(50),
  envio: esquemaEnvio,
  pago: esquemaPago,
});

export type SolicitudPedido = z.infer<typeof esquemaSolicitudPedido>;

/** Pedido confirmado que devuelve la API (y que se muestra en la confirmación). */
export const esquemaPedido = z.object({
  numero: z.string(),
  fecha: z.iso.datetime(),
  items: z.array(esquemaItemCarrito).min(1),
  totales: esquemaTotales,
  envio: esquemaEnvio,
  pago: z.object({
    metodo: z.enum(["tarjeta", "contraentrega"]),
    descripcion: z.string(),
  }),
});

export type Pedido = z.infer<typeof esquemaPedido>;

/** Forma de los errores de la API. */
export const esquemaErrorApi = z.object({
  error: z.string(),
  detalles: z.array(z.string()).optional(),
});
