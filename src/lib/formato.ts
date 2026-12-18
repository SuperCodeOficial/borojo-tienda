/** Los precios de DummyJSON vienen en dólares; se muestran con formato colombiano. */
const formatoPrecio = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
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
