/** Clases compartidas para que botones y enlaces con aspecto de botón coincidan. */

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-base font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export const botonPrimario = `${base} bg-naranja-700 text-white hover:bg-naranja-800`;

export const botonSecundario = `${base} border-2 border-borojo-900 text-borojo-900 hover:bg-naranja-100`;

export const campo =
  "w-full rounded-lg border border-borojo-600 bg-superficie px-3 py-2 text-base text-borojo-900 placeholder:text-borojo-600";

export const etiqueta = "mb-1 block text-sm font-semibold";
