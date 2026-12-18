import Image from "next/image";
import Link from "next/link";
import { BotonAgregarRapido } from "@/componentes/carrito/BotonAgregarRapido";
import { Estrellas } from "@/componentes/ui/Estrellas";
import { Precio } from "@/componentes/ui/Precio";
import type { Producto } from "@/lib/datos/esquemas";
import { aProductoCarrito } from "@/lib/carrito/calculos";
import { descuentoVisible, precioAnterior } from "@/lib/catalogo/filtrar";
import { rutaProducto } from "@/lib/catalogo/parametros";
import { nombreCategoria } from "@/lib/categorias";
import { formatearPrecio } from "@/lib/formato";

const POCAS_UNIDADES = 10;

export function TarjetaProducto({
  producto,
  prioritaria = false,
}: {
  producto: Producto;
  /** Primera fila: se carga sin esperar al scroll, porque alguna será el LCP. */
  prioritaria?: boolean;
}) {
  const agotado = producto.stock === 0;
  const pocasUnidades = !agotado && producto.stock < POCAS_UNIDADES;
  const descuento = descuentoVisible(producto);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-naranja-200 bg-superficie shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-naranja-700 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative aspect-square overflow-hidden bg-naranja-100/50">
        {/* alt vacío: el nombre del producto ya está en el título de la tarjeta. */}
        <Image
          src={producto.imagen}
          alt=""
          fill
          sizes="(min-width: 1280px) 230px, (min-width: 1024px) 30vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
          loading={prioritaria ? "eager" : "lazy"}
        />
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {descuento && (
            <span className="rounded-full bg-naranja-500 px-2.5 py-0.5 text-xs font-bold text-borojo-950">
              −{descuento} %
            </span>
          )}
          {agotado && (
            <span className="rounded-full bg-borojo-900 px-2.5 py-0.5 text-xs font-semibold text-crema">
              Agotado
            </span>
          )}
          {pocasUnidades && (
            <span className="rounded-full bg-superficie px-2.5 py-0.5 text-xs font-semibold text-peligro ring-1 ring-peligro/40">
              ¡Últimas {producto.stock}!
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="text-xs font-semibold tracking-wide text-borojo-600 uppercase">
          {nombreCategoria(producto.categoria)}
        </p>
        <h3 className="line-clamp-2 leading-snug font-semibold">
          {/* El enlace cubre toda la tarjeta con ::after; el botón «Agregar» queda por encima. */}
          <Link
            href={rutaProducto(producto.slug)}
            className="after:absolute after:inset-0 hover:text-naranja-700 focus-visible:outline-none"
          >
            {producto.nombre}
          </Link>
        </h3>
        <p className="text-sm text-borojo-600">{producto.presentacion}</p>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div className="flex flex-col">
            {descuento && (
              <span className="text-sm text-borojo-600 line-through">
                <span className="sr-only">Antes: </span>
                {formatearPrecio(precioAnterior(producto.precio, producto.descuento))}
              </span>
            )}
            <Precio valor={producto.precio} className="text-lg" />
          </div>
          <Estrellas valor={producto.valoracion} />
        </div>
        <BotonAgregarRapido producto={aProductoCarrito(producto)} />
      </div>
    </article>
  );
}
