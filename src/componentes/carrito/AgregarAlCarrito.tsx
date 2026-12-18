"use client";

import Link from "next/link";
import { useState } from "react";
import { botonPrimario } from "@/componentes/ui/clases";
import { IconoCarrito, IconoCheck } from "@/componentes/ui/iconos";
import { maximoPermitido, type ProductoCarrito } from "@/lib/carrito/calculos";
import { useCarrito, useCarritoListo } from "@/lib/carrito/tienda";
import { SelectorCantidad } from "./SelectorCantidad";

/** Cantidad + «Agregar al carrito» de la página de detalle. */
export function AgregarAlCarrito({ producto }: { producto: ProductoCarrito }) {
  const listo = useCarritoListo();
  const agregar = useCarrito((estado) => estado.agregar);
  const enCarrito = useCarrito(
    (estado) => estado.items.find((item) => item.id === producto.id)?.cantidad ?? 0,
  );
  const [cantidad, setCantidad] = useState(1);
  const [mensaje, setMensaje] = useState("");

  const maximo = maximoPermitido(producto.stock);
  const disponible = Math.max(0, maximo - enCarrito);

  if (maximo === 0) {
    return (
      <p className="rounded-2xl bg-naranja-100 px-4 py-3 font-semibold">
        Este producto está agotado. Vuelve pronto.
      </p>
    );
  }

  function alAgregar() {
    const agregadas = agregar(producto, Math.min(cantidad, disponible));
    if (agregadas > 0) {
      setMensaje(
        `Agregaste ${agregadas} ${agregadas === 1 ? "unidad" : "unidades"} de ${producto.nombre} al carrito.`,
      );
      setCantidad(1);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <SelectorCantidad
          id={`cantidad-${producto.id}`}
          etiqueta={`Cantidad de ${producto.nombre}`}
          valor={Math.min(cantidad, Math.max(1, disponible))}
          maximo={Math.max(1, disponible)}
          onCambiar={setCantidad}
          deshabilitado={!listo || disponible === 0}
        />
        <button
          type="button"
          onClick={alAgregar}
          disabled={!listo || disponible === 0}
          className={`${botonPrimario} min-w-56 py-3`}
        >
          <IconoCarrito className="size-5" />
          Agregar al carrito
        </button>
      </div>

      {listo && enCarrito > 0 && disponible === 0 && (
        <p className="text-sm text-borojo-600">
          Ya tienes en el carrito el máximo disponible ({maximo}{" "}
          {maximo === 1 ? "unidad" : "unidades"}).
        </p>
      )}

      {/* Región viva: el lector de pantalla anuncia el mensaje al agregar. */}
      <div role="status" className="min-h-6">
        {mensaje && (
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-exito/10 px-4 py-3 text-sm font-semibold text-exito">
            <IconoCheck className="size-5" />
            {mensaje}
            <Link href="/carrito" className="text-naranja-700 underline underline-offset-2">
              Ver carrito
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
