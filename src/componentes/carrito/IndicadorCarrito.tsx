"use client";

import Link from "next/link";
import { IconoCarrito } from "@/componentes/ui/iconos";
import { contarUnidades } from "@/lib/carrito/calculos";
import { useCarrito, useCarritoListo } from "@/lib/carrito/tienda";

/** Enlace al carrito del encabezado, con el número de unidades. */
export function IndicadorCarrito() {
  const listo = useCarritoListo();
  const unidades = useCarrito((estado) => contarUnidades(estado.items));
  const visibles = listo ? unidades : 0;

  return (
    <Link
      href="/carrito"
      className="relative inline-flex items-center gap-2 rounded-full px-3 py-2 font-semibold hover:bg-naranja-100"
    >
      <span className="relative">
        <IconoCarrito />
        {visibles > 0 && (
          <span
            aria-hidden="true"
            className="absolute -top-2 -right-2 grid h-5 min-w-5 place-items-center rounded-full bg-naranja-700 px-1 text-xs font-bold text-white tabular-nums"
          >
            {visibles > 99 ? "99+" : visibles}
          </span>
        )}
      </span>
      <span className="hidden sm:inline">Carrito</span>
      <span className="sr-only">
        ({visibles} {visibles === 1 ? "producto" : "productos"})
      </span>
    </Link>
  );
}
