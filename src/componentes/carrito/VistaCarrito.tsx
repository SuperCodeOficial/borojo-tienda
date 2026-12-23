"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ResumenPedido } from "@/componentes/pedido/ResumenPedido";
import { botonPrimario, botonSecundario } from "@/componentes/ui/clases";
import { EstadoVacio } from "@/componentes/ui/EstadoVacio";
import { IconoBasura } from "@/componentes/ui/iconos";
import {
  calcularTotales,
  maximoPermitido,
  type ItemCarrito,
} from "@/lib/carrito/calculos";
import { useCarrito, useCarritoListo } from "@/lib/carrito/tienda";
import { crearUrlCatalogo, RUTA_CATALOGO, rutaProducto } from "@/lib/catalogo/parametros";
import { formatearPrecio } from "@/lib/formato";
import { SelectorCantidad } from "./SelectorCantidad";

interface Quitado {
  item: ItemCarrito;
  posicion: number;
}

export function VistaCarrito() {
  const listo = useCarritoListo();
  const items = useCarrito((estado) => estado.items);
  const { cambiarCantidad, quitar, restaurar, vaciar } = useCarrito.getState();

  const [quitado, setQuitado] = useState<Quitado | null>(null);
  const [confirmarVaciar, setConfirmarVaciar] = useState(false);
  const aviso = useRef<HTMLDivElement>(null);

  if (!listo) {
    return (
      <div aria-busy="true" className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <p role="status" className="sr-only">
          Cargando tu carrito…
        </p>
        <div aria-hidden="true" className="flex flex-col gap-4">
          {[0, 1].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-2xl bg-naranja-100 motion-reduce:animate-none" />
          ))}
        </div>
        <div aria-hidden="true" className="h-72 animate-pulse rounded-3xl bg-naranja-100 motion-reduce:animate-none" />
      </div>
    );
  }

  function alQuitar(item: ItemCarrito, posicion: number) {
    quitar(item.id);
    setQuitado({ item, posicion });
    // Al desaparecer la fila, el foco pasa al aviso para no perderse.
    requestAnimationFrame(() => aviso.current?.focus());
  }

  function alDeshacer() {
    if (!quitado) return;
    restaurar(quitado.item, quitado.posicion);
    setQuitado(null);
  }

  const avisoQuitado = (
    <div ref={aviso} tabIndex={-1} role="status" className="mb-4 outline-none">
      {quitado && (
        <p className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-naranja-200 bg-superficie px-4 py-3">
          <span>
            Quitaste <strong>{quitado.item.nombre}</strong> del carrito.
          </span>
          <button
            type="button"
            onClick={alDeshacer}
            className="font-semibold text-naranja-700 underline underline-offset-2 hover:text-naranja-800"
          >
            Deshacer
          </button>
        </p>
      )}
    </div>
  );

  if (items.length === 0) {
    return (
      <>
        {avisoQuitado}
        <EstadoVacio
          titulo="Tu carrito está vacío"
          accion={
            <div className="flex flex-wrap justify-center gap-3">
              <Link href={RUTA_CATALOGO} className={botonPrimario}>
                Ver el catálogo
              </Link>
              <Link href={crearUrlCatalogo({ orden: "descuento" })} className={botonSecundario}>
                Ver las ofertas
              </Link>
            </div>
          }
        >
          <p>Explora las frutas, pulpas y dulces del Pacífico y agrega lo que te guste.</p>
        </EstadoVacio>
      </>
    );
  }

  const totales = calcularTotales(items, "estandar");

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <div>
        {avisoQuitado}

        <ul aria-label="Productos en el carrito" className="flex flex-col gap-4">
          {items.map((item, posicion) => {
            const maximo = maximoPermitido(item.stock);
            return (
              <li
                key={item.id}
                className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 rounded-2xl border border-naranja-200 bg-superficie p-4 sm:grid-cols-[7rem_minmax(0,1fr)_auto]"
              >
                <Link
                  href={rutaProducto(item.slug)}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="relative aspect-square overflow-hidden rounded-xl bg-naranja-100/50"
                >
                  <Image src={item.imagen} alt="" fill sizes="112px" className="object-cover" />
                </Link>

                <div className="flex min-w-0 flex-col gap-1">
                  <h2 className="font-semibold leading-snug">
                    <Link href={rutaProducto(item.slug)} className="hover:text-naranja-700 hover:underline">
                      {item.nombre}
                    </Link>
                  </h2>
                  <p className="text-sm text-borojo-600">{item.presentacion}</p>
                  <p className="text-sm">
                    {formatearPrecio(item.precio)} <span className="text-borojo-600">c/u</span>
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <SelectorCantidad
                      id={`cantidad-carrito-${item.id}`}
                      etiqueta={`Cantidad de ${item.nombre}`}
                      valor={item.cantidad}
                      maximo={maximo}
                      onCambiar={(cantidad) => cambiarCantidad(item.id, cantidad)}
                    />
                    <button
                      type="button"
                      onClick={() => alQuitar(item, posicion)}
                      aria-label={`Eliminar ${item.nombre}`}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold text-peligro hover:bg-peligro/10"
                    >
                      <IconoBasura className="size-4" />
                      Eliminar
                    </button>
                  </div>
                  {item.cantidad >= maximo && (
                    <p className="text-xs text-borojo-600">Máximo por pedido: {maximo}.</p>
                  )}
                </div>

                <p className="col-start-2 text-lg font-bold tabular-nums sm:col-start-3 sm:text-right">
                  <span className="sr-only">Total de {item.nombre}: </span>
                  {formatearPrecio(item.precio * item.cantidad)}
                </p>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <Link href={RUTA_CATALOGO} className="font-semibold text-naranja-700 hover:underline">
            ← Seguir comprando
          </Link>
          {confirmarVaciar ? (
            <div role="group" aria-label="Confirmar vaciar carrito" className="flex flex-wrap items-center gap-3">
              <span className="font-semibold">¿Quitar todos los productos?</span>
              <button
                type="button"
                onClick={() => {
                  vaciar();
                  setQuitado(null);
                  setConfirmarVaciar(false);
                }}
                className="rounded-full bg-peligro px-4 py-2 text-sm font-semibold text-white hover:bg-peligro/90"
              >
                Sí, vaciar
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => setConfirmarVaciar(false)}
                className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-naranja-100"
              >
                Cancelar
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmarVaciar(true)}
              className="rounded-full px-4 py-2 text-sm font-semibold text-peligro hover:bg-peligro/10"
            >
              Vaciar carrito
            </button>
          )}
        </div>
      </div>

      <ResumenPedido totales={totales} metodo="estandar">
        <Link href="/pedido/envio" className={`${botonPrimario} w-full py-3`}>
          Continuar con el envío
        </Link>
        <p className="text-center text-xs text-borojo-600">
          El costo final del envío depende del método que elijas.
        </p>
      </ResumenPedido>
    </div>
  );
}
