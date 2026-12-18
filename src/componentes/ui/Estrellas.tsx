import { formatearDecimal } from "@/lib/formato";

/** Valoración de 0 a 5: una estrella y el número, con texto para lectores de pantalla. */
export function Estrellas({ valor }: { valor: number }) {
  const texto = formatearDecimal(valor);
  return (
    <span className="inline-flex items-center gap-1 text-sm text-borojo-600">
      <svg viewBox="0 0 20 20" className="size-4 fill-naranja-500" aria-hidden="true">
        <path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
      </svg>
      <span aria-hidden="true">{texto}</span>
      <span className="sr-only">Valoración: {texto} de 5</span>
    </span>
  );
}
