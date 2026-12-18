"use client";

import { useEffect, useState } from "react";
import { IconoCarrito, IconoCheck } from "@/componentes/ui/iconos";
import { maximoPermitido, type ProductoCarrito } from "@/lib/carrito/calculos";
import { useCarrito, useCarritoListo } from "@/lib/carrito/tienda";

/** Botón «Agregar» de las tarjetas del catálogo: suma una unidad. */
export function BotonAgregarRapido({ producto }: { producto: ProductoCarrito }) {
  const listo = useCarritoListo();
  const agregar = useCarrito((estado) => estado.agregar);
  const enCarrito = useCarrito(
    (estado) => estado.items.find((item) => item.id === producto.id)?.cantidad ?? 0,
  );
  const [recienAgregado, setRecienAgregado] = useState(false);

  useEffect(() => {
    if (!recienAgregado) return;
    const temporizador = setTimeout(() => setRecienAgregado(false), 2000);
    return () => clearTimeout(temporizador);
  }, [recienAgregado]);

  const maximo = maximoPermitido(producto.stock);
  if (maximo === 0) return null;
  const lleno = enCarrito >= maximo;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (agregar(producto, 1) > 0) setRecienAgregado(true);
        }}
        disabled={!listo || lleno}
        aria-label={`Agregar ${producto.nombre} al carrito`}
        className="relative z-10 mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-naranja-700 px-4 py-2 text-sm font-bold text-naranja-800 transition-colors hover:bg-naranja-700 hover:text-white disabled:cursor-not-allowed disabled:border-borojo-600/40 disabled:text-borojo-600 disabled:hover:bg-transparent"
      >
        {recienAgregado ? (
          <>
            <IconoCheck className="size-4" /> Agregado
          </>
        ) : lleno ? (
          "Máximo en el carrito"
        ) : (
          <>
            <IconoCarrito className="size-4" /> Agregar
          </>
        )}
      </button>
      <span role="status" className="sr-only">
        {recienAgregado ? `${producto.nombre} agregado al carrito.` : ""}
      </span>
    </>
  );
}
