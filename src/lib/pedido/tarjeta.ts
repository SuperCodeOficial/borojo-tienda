/**
 * Tarjetas del pago simulado.
 *
 * La tienda es una demo: solo acepta estos números de prueba (los mismos que
 * publican las pasarelas de pago para sus entornos de pruebas). Cualquier otro
 * número se rechaza en el formulario, así nadie escribe una tarjeta real.
 */

export type ResultadoPrueba = "aprobada" | "rechazada";

export interface TarjetaPrueba {
  numero: string;
  marca: string;
  resultado: ResultadoPrueba;
}

export const TARJETAS_PRUEBA: readonly TarjetaPrueba[] = [
  { numero: "4242424242424242", marca: "Visa", resultado: "aprobada" },
  { numero: "5555555555554444", marca: "Mastercard", resultado: "aprobada" },
  { numero: "4000000000000002", marca: "Visa", resultado: "rechazada" },
];

/** Cuotas que se pueden elegir (como en las pasarelas colombianas). */
export const CUOTAS = ["1", "2", "3", "6", "12", "24", "36"] as const;

export function soloDigitos(texto: string): string {
  return texto.replace(/\D/g, "");
}

/** «4242424242424242» → «4242 4242 4242 4242» (máximo 16 dígitos). */
export function formatearNumeroTarjeta(texto: string): string {
  return soloDigitos(texto)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");
}

/** «1230» → «12/30»: inserta la barra del vencimiento mientras se escribe. */
export function formatearVencimiento(texto: string): string {
  const digitos = soloDigitos(texto).slice(0, 4);
  return digitos.length > 2 ? `${digitos.slice(0, 2)}/${digitos.slice(2)}` : digitos;
}

export function buscarTarjetaPrueba(numero: string): TarjetaPrueba | undefined {
  const digitos = soloDigitos(numero);
  return TARJETAS_PRUEBA.find((tarjeta) => tarjeta.numero === digitos);
}

/** El servidor solo recibe los últimos 4 dígitos y decide con ellos. */
export function resultadoPorUltimos4(ultimos4: string): ResultadoPrueba | null {
  return TARJETAS_PRUEBA.find((tarjeta) => tarjeta.numero.endsWith(ultimos4))?.resultado ?? null;
}

/** «MM/AA» con mes válido y que no haya vencido (vale hasta el último día del mes). */
export function vencimientoValido(texto: string, hoy = new Date()): boolean {
  const coincidencia = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(texto.trim());
  if (!coincidencia) return false;
  const mes = Number(coincidencia[1]);
  const anio = 2000 + Number(coincidencia[2]);
  const anioActual = hoy.getFullYear();
  const mesActual = hoy.getMonth() + 1;
  return anio > anioActual || (anio === anioActual && mes >= mesActual);
}
