"use client";

import Image from "next/image";
import Link from "next/link";
import { botonPrimario } from "@/componentes/ui/clases";
import { EstadoVacio } from "@/componentes/ui/EstadoVacio";
import { calcularTotales, METODOS_ENVIO } from "@/lib/carrito/calculos";
import { useCarrito, useCarritoListo } from "@/lib/carrito/tienda";
import { RUTA_CATALOGO, rutaProducto } from "@/lib/catalogo/parametros";
import { formatearPrecio } from "@/lib/formato";
import { useEnvio, useEnvioListo } from "@/lib/pedido/envio";
import { ResumenPedido } from "./ResumenPedido";

const enlaceEditar = "text-sm font-semibold text-naranja-700 underline underline-offset-2 hover:text-naranja-800";

/** Paso «Revisión»: productos y datos de envío juntos, con enlaces para editar. */
export function RevisionPedido() {
  const carritoListo = useCarritoListo();
  const envioListo = useEnvioListo();
  const items = useCarrito((estado) => estado.items);
  const datos = useEnvio((estado) => estado.datos);

  if (!carritoListo || !envioListo) {
    return (
      <p role="status" className="text-borojo-600">
        Cargando tu pedido…
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <EstadoVacio
        titulo="Tu carrito está vacío"
        accion={
          <Link href={RUTA_CATALOGO} className={botonPrimario}>
            Ver el catálogo
          </Link>
        }
      />
    );
  }

  if (!datos) {
    return (
      <EstadoVacio
        titulo="Falta la información de envío"
        accion={
          <Link href="/pedido/envio" className={botonPrimario}>
            Escribir los datos de envío
          </Link>
        }
      >
        <p>Necesitamos saber a quién y a dónde enviar el pedido.</p>
      </EstadoVacio>
    );
  }

  const totales = calcularTotales(items, datos.metodo);
  const metodo = METODOS_ENVIO[datos.metodo];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <div className="flex flex-col gap-6">
        <section
          aria-labelledby="titulo-envio"
          className="rounded-3xl border border-naranja-200 bg-superficie p-6"
        >
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="titulo-envio" className="font-titulo text-2xl font-semibold">
              Datos de envío
            </h2>
            <Link href="/pedido/envio" className={enlaceEditar}>
              Editar<span className="sr-only"> datos de envío</span>
            </Link>
          </div>
          <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-borojo-600">Recibe</dt>
              <dd className="font-semibold">{datos.nombre}</dd>
              <dd>{datos.celular}</dd>
              <dd className="break-all">{datos.correo}</dd>
            </div>
            <div>
              <dt className="text-sm text-borojo-600">Dirección</dt>
              <dd className="font-semibold">{datos.direccion}</dd>
              {datos.barrio && <dd>Barrio {datos.barrio}</dd>}
              <dd>
                {datos.ciudad}, {datos.departamento}
              </dd>
              {datos.indicaciones && <dd className="text-sm text-borojo-600">{datos.indicaciones}</dd>}
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm text-borojo-600">Método</dt>
              <dd>
                <span className="font-semibold">{metodo.nombre}</span> · {metodo.plazo}
              </dd>
            </div>
          </dl>
        </section>

        <section
          aria-labelledby="titulo-productos"
          className="rounded-3xl border border-naranja-200 bg-superficie p-6"
        >
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 id="titulo-productos" className="font-titulo text-2xl font-semibold">
              Productos ({totales.unidades})
            </h2>
            <Link href="/carrito" className={enlaceEditar}>
              Editar<span className="sr-only"> productos del carrito</span>
            </Link>
          </div>
          <ul className="flex flex-col divide-y divide-naranja-200">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-4 py-3">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-naranja-100/50">
                  <Image src={item.imagen} alt="" fill sizes="64px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={rutaProducto(item.slug)} className="font-semibold hover:underline">
                    {item.nombre}
                  </Link>
                  <p className="text-sm text-borojo-600">
                    {item.cantidad} × {formatearPrecio(item.precio)}
                  </p>
                </div>
                <p className="font-bold tabular-nums">{formatearPrecio(item.precio * item.cantidad)}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <ResumenPedido totales={totales} metodo={datos.metodo}>
        <button type="button" disabled className={`${botonPrimario} w-full py-3`}>
          Continuar al pago
        </button>
        <p className="text-center text-xs text-borojo-600">
          El pago simulado es la siguiente fase del proyecto.
        </p>
      </ResumenPedido>
    </div>
  );
}
