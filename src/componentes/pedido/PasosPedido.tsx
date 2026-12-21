import Link from "next/link";

const PASOS = [
  { clave: "carrito", texto: "Carrito", href: "/carrito" },
  { clave: "envio", texto: "Envío", href: "/pedido/envio" },
  { clave: "revision", texto: "Revisión", href: "/pedido/revision" },
  { clave: "pago", texto: "Pago", href: "/pedido/pago" },
] as const;

type Paso = (typeof PASOS)[number]["clave"];

/** Indicador de pasos del pedido. Los pasos anteriores son enlaces para volver. */
export function PasosPedido({ actual }: { actual: Paso }) {
  const indiceActual = PASOS.findIndex((paso) => paso.clave === actual);

  return (
    <nav aria-label="Pasos del pedido" className="mb-8">
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {PASOS.map((paso, indice) => {
          const hecho = indice < indiceActual;
          const esActual = indice === indiceActual;
          const circulo = (
            <span
              aria-hidden="true"
              className={`grid size-7 place-items-center rounded-full text-xs font-bold ${
                esActual
                  ? "bg-naranja-700 text-white"
                  : hecho
                    ? "bg-borojo-900 text-crema"
                    : "border border-borojo-600 text-borojo-600"
              }`}
            >
              {indice + 1}
            </span>
          );

          return (
            <li key={paso.clave} className="flex items-center gap-2">
              {hecho && paso.href ? (
                <Link
                  href={paso.href}
                  className="flex items-center gap-2 font-semibold hover:text-naranja-700 hover:underline"
                >
                  {circulo}
                  {paso.texto}
                  <span className="sr-only">(completado)</span>
                </Link>
              ) : (
                <span
                  aria-current={esActual ? "step" : undefined}
                  className={`flex items-center gap-2 ${esActual ? "font-bold" : "text-borojo-600"}`}
                >
                  {circulo}
                  {paso.texto}
                </span>
              )}
              {indice < PASOS.length - 1 && (
                <span aria-hidden="true" className="mx-1 h-px w-6 bg-naranja-200 sm:w-10" />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
