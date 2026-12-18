"use client";

import Image from "next/image";
import Link from "next/link";
import { botonPrimario, botonSecundario } from "@/componentes/ui/clases";
import { EstadoVacio } from "@/componentes/ui/EstadoVacio";
import { IconoCheck } from "@/componentes/ui/iconos";
import { METODOS_ENVIO } from "@/lib/carrito/calculos";
import { RUTA_CATALOGO, rutaProducto } from "@/lib/catalogo/parametros";
import { formatearPrecio } from "@/lib/formato";
import { useUltimoPedido, useUltimoPedidoListo } from "@/lib/pedido/ultimoPedido";

const formatoFecha = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "long",
  timeStyle: "short",
});

/** Resumen del último pedido confirmado. */
export function ConfirmacionPedido() {
  const listo = useUltimoPedidoListo();
  const pedido = useUltimoPedido((estado) => estado.pedido);

  if (!listo) {
    return (
      <p role="status" className="text-borojo-600">
        Cargando tu pedido…
      </p>
    );
  }

  if (!pedido) {
    return (
      <EstadoVacio
        titulo="No hay un pedido reciente"
        accion={
          <Link href={RUTA_CATALOGO} className={botonPrimario}>
            Ir al catálogo
          </Link>
        }
      >
        <p>Cuando confirmes una compra, aquí verás su resumen.</p>
      </EstadoVacio>
    );
  }

  const { envio, totales } = pedido;
  const metodoEnvio = METODOS_ENVIO[envio.metodo];
  const nombre = envio.nombre.split(" ")[0];

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <section className="flex flex-col items-center gap-3 rounded-3xl border border-naranja-200 bg-superficie px-6 py-10 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-exito/10 text-exito">
          <IconoCheck className="size-9" />
        </span>
        <h1 className="font-titulo text-4xl font-semibold">¡Gracias, {nombre}!</h1>
        <p className="text-lg">
          Tu pedido <strong className="font-mono">{pedido.numero}</strong> quedó confirmado.
        </p>
        <p className="text-sm text-borojo-600">
          {formatoFecha.format(new Date(pedido.fecha))} · Te escribiríamos a {envio.correo}
        </p>
        <p className="mt-2 rounded-2xl bg-naranja-100/70 px-4 py-2 text-sm">
          Es una demostración: no se cobró nada y no se enviará ningún producto.
        </p>
      </section>

      <section aria-labelledby="titulo-detalle" className="rounded-3xl border border-naranja-200 bg-superficie p-6">
        <h2 id="titulo-detalle" className="mb-4 font-titulo text-2xl font-semibold">
          Detalle del pedido
        </h2>
        <dl className="mb-4 grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-borojo-600">Envío a</dt>
            <dd className="font-semibold">{envio.nombre}</dd>
            <dd>{envio.direccion}</dd>
            <dd>
              {envio.ciudad}, {envio.departamento}
            </dd>
          </div>
          <div>
            <dt className="text-borojo-600">Método de envío</dt>
            <dd className="font-semibold">{metodoEnvio.nombre}</dd>
            <dd>{metodoEnvio.plazo}</dd>
          </div>
          <div>
            <dt className="text-borojo-600">Pago</dt>
            <dd className="font-semibold">{pedido.pago.descripcion}</dd>
          </div>
        </dl>

        <ul className="flex flex-col divide-y divide-naranja-200 border-y border-naranja-200">
          {pedido.items.map((item) => (
            <li key={item.id} className="flex items-center gap-4 py-3">
              <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-naranja-100/50">
                <Image src={item.imagen} alt="" fill sizes="56px" className="object-cover" />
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

        <dl className="ml-auto mt-4 flex max-w-xs flex-col gap-1 text-sm">
          <div className="flex justify-between gap-4">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{formatearPrecio(totales.subtotal)}</dd>
          </div>
          {totales.ahorro > 0 && (
            <div className="flex justify-between gap-4 text-exito">
              <dt>Ahorraste</dt>
              <dd className="tabular-nums">{formatearPrecio(totales.ahorro)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt>Envío</dt>
            <dd className="tabular-nums">{totales.envio === 0 ? "Gratis" : formatearPrecio(totales.envio)}</dd>
          </div>
          <div className="mt-1 flex justify-between gap-4 border-t border-naranja-200 pt-2 text-base font-bold">
            <dt>Total</dt>
            <dd className="tabular-nums">{formatearPrecio(totales.total)}</dd>
          </div>
        </dl>
      </section>

      <div className="flex flex-wrap justify-center gap-3">
        <Link href={RUTA_CATALOGO} className={botonPrimario}>
          Seguir comprando
        </Link>
        <Link href="/" className={botonSecundario}>
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
