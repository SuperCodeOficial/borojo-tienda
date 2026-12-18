/** Precios en pesos colombianos, sin decimales: «$ 14.900». */
const formatoPrecio = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const formatoDecimal = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 1,
});

export function formatearPrecio(valor: number): string {
  return formatoPrecio.format(valor);
}

export function formatearDecimal(valor: number): string {
  return formatoDecimal.format(valor);
}

/** Pedido mínimo para el envío gratis (pesos colombianos). */
export const ENVIO_GRATIS_DESDE = 150_000;
