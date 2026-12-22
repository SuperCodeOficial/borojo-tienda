import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { AgregarAlCarrito } from "@/componentes/carrito/AgregarAlCarrito";
import { RejillaProductos } from "@/componentes/catalogo/RejillaProductos";
import { EncabezadoSeccion } from "@/componentes/inicio/EncabezadoSeccion";
import { Estrellas } from "@/componentes/ui/Estrellas";
import { IconoCamion, IconoDevolucion, IconoEscudo } from "@/componentes/ui/iconos";
import { Precio } from "@/componentes/ui/Precio";
import { aProductoCarrito } from "@/lib/carrito/calculos";
import { descuentoVisible, precioAnterior } from "@/lib/catalogo/filtrar";
import { crearUrlCatalogo, RUTA_CATALOGO, rutaProducto } from "@/lib/catalogo/parametros";
import { nombreCategoria } from "@/lib/categorias";
import {
  obtenerProductoPorSlug,
  obtenerProductos,
  obtenerRelacionados,
} from "@/lib/datos/productos";
import { ENVIO_GRATIS_DESDE, formatearPrecio } from "@/lib/formato";
import { NOMBRE_TIENDA } from "@/lib/marca";

const POCAS_UNIDADES = 10;

/** Todas las fichas se generan al compilar: son 38 páginas estáticas. */
export async function generateStaticParams() {
  const productos = await obtenerProductos();
  return productos.map((producto) => ({ slug: producto.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/productos/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const producto = await obtenerProductoPorSlug(slug);
  if (!producto) return { title: "Producto no encontrado" };
  return {
    title: producto.nombre,
    description: producto.descripcion,
    alternates: { canonical: rutaProducto(producto.slug) },
    openGraph: {
      type: "website",
      locale: "es_CO",
      siteName: NOMBRE_TIENDA,
      url: rutaProducto(producto.slug),
      title: producto.nombre,
      description: producto.descripcion,
    },
  };
}

async function FichaProducto({ params }: { params: PageProps<"/productos/[slug]">["params"] }) {
  const { slug } = await params;
  const producto = await obtenerProductoPorSlug(slug);
  if (!producto) notFound();

  const relacionados = await obtenerRelacionados(producto);
  const descuento = descuentoVisible(producto);
  const anterior = descuento ? precioAnterior(producto.precio, producto.descuento) : null;
  const categoria = nombreCategoria(producto.categoria);
  const urlCategoria = crearUrlCatalogo({ categoria: producto.categoria });

  let disponibilidad;
  if (producto.stock === 0) {
    disponibilidad = <span className="font-semibold text-peligro">Agotado</span>;
  } else if (producto.stock < POCAS_UNIDADES) {
    disponibilidad = (
      <span className="font-semibold text-peligro">
        ¡Últimas {producto.stock} {producto.stock === 1 ? "unidad" : "unidades"}!
      </span>
    );
  } else {
    disponibilidad = <span className="font-semibold text-exito">Disponible</span>;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <nav aria-label="Ruta de navegación" className="mb-6 text-sm text-borojo-600">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <li>
            <Link href="/" className="hover:text-naranja-700 hover:underline">
              Inicio
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={RUTA_CATALOGO} className="hover:text-naranja-700 hover:underline">
              Catálogo
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link href={urlCategoria} className="hover:text-naranja-700 hover:underline">
              {categoria}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-borojo-900">
            {producto.nombre}
          </li>
        </ol>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
        <div className="relative aspect-square overflow-hidden rounded-3xl border border-naranja-200 bg-superficie">
          <Image
            src={producto.imagen}
            alt={`${producto.nombre}, ${producto.presentacion} (ilustración provisional)`}
            fill
            sizes="(min-width: 1280px) 600px, (min-width: 768px) 50vw, 100vw"
            loading="eager"
            className="object-cover"
          />
          {descuento && (
            <span className="absolute top-4 left-4 rounded-full bg-naranja-500 px-3 py-1 font-bold text-borojo-950">
              −{descuento} %
            </span>
          )}
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <Link
              href={urlCategoria}
              className="w-fit text-sm font-bold tracking-wide text-naranja-700 uppercase hover:underline"
            >
              {categoria}
            </Link>
            <h1 className="font-titulo text-4xl font-semibold text-balance sm:text-5xl">
              {producto.nombre}
            </h1>
            <p className="flex items-center gap-2 text-borojo-600">
              <Estrellas valor={producto.valoracion} />
              <span>· {producto.resenas} opiniones</span>
            </p>
          </div>

          <div className="flex flex-col gap-1">
            {anterior && (
              <p className="text-borojo-600">
                <span className="line-through">
                  <span className="sr-only">Antes: </span>
                  {formatearPrecio(anterior)}
                </span>{" "}
                <span className="font-semibold text-exito">
                  Ahorras {formatearPrecio(anterior - producto.precio)}
                </span>
              </p>
            )}
            <Precio valor={producto.precio} className="text-4xl" />
          </div>

          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-2xl border border-naranja-200 bg-superficie p-4">
            <dt className="font-semibold">Presentación</dt>
            <dd>{producto.presentacion}</dd>
            <dt className="font-semibold">Origen</dt>
            <dd>{producto.origen}</dd>
            <dt className="font-semibold">Disponibilidad</dt>
            <dd>{disponibilidad}</dd>
          </dl>

          <AgregarAlCarrito producto={aProductoCarrito(producto)} />

          <ul className="grid gap-3 text-sm sm:grid-cols-3">
            <li className="flex items-start gap-2">
              <IconoCamion className="size-5 shrink-0 text-naranja-700" />
              Envío gratis desde {formatearPrecio(ENVIO_GRATIS_DESDE)}
            </li>
            <li className="flex items-start gap-2">
              <IconoDevolucion className="size-5 shrink-0 text-naranja-700" />
              30 días para cambios
            </li>
            <li className="flex items-start gap-2">
              <IconoEscudo className="size-5 shrink-0 text-naranja-700" />
              Pago simulado: es una demo
            </li>
          </ul>

          <section aria-labelledby="titulo-descripcion" className="border-t border-naranja-200 pt-5">
            <h2 id="titulo-descripcion" className="mb-2 font-titulo text-2xl font-semibold">
              Descripción
            </h2>
            <p className="leading-relaxed text-borojo-600">{producto.descripcion}</p>
            {producto.etiquetas.length > 0 && (
              <ul aria-label="Etiquetas" className="mt-4 flex flex-wrap gap-2">
                {producto.etiquetas.map((texto) => (
                  <li key={texto}>
                    <Link
                      href={crearUrlCatalogo({ q: texto })}
                      className="inline-block rounded-full bg-naranja-100 px-3 py-1 text-sm font-semibold hover:bg-naranja-200"
                    >
                      {texto}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {relacionados.length > 0 && (
        <section aria-labelledby="titulo-relacionados" className="pt-16">
          <EncabezadoSeccion
            id="titulo-relacionados"
            titulo="También te puede gustar"
            enlace={{ texto: `Ver todo en ${categoria}`, href: urlCategoria }}
          />
          <RejillaProductos productos={relacionados} />
        </section>
      )}
    </div>
  );
}

/**
 * La página no lee `params` directamente: lo hace la ficha dentro de <Suspense>.
 * Así el cascarón es el mismo para todos los productos y la navegación
 * muestra el esqueleto al instante mientras llega la ficha.
 */
export default function PaginaProducto({ params }: PageProps<"/productos/[slug]">) {
  return (
    <Suspense fallback={<FichaCargando />}>
      <FichaProducto params={params} />
    </Suspense>
  );
}

function FichaCargando() {
  const bloque = "animate-pulse rounded-2xl bg-naranja-100 motion-reduce:animate-none";
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <p role="status" className="sr-only">
        Cargando producto…
      </p>
      <div aria-hidden="true">
        <div className={`mb-6 h-5 w-72 ${bloque}`} />
        <div className="grid gap-8 md:grid-cols-2 lg:gap-12">
          <div className={`aspect-square rounded-3xl ${bloque}`} />
          <div className="flex flex-col gap-4">
            <div className={`h-5 w-32 ${bloque}`} />
            <div className={`h-12 w-4/5 ${bloque}`} />
            <div className={`h-10 w-40 ${bloque}`} />
            <div className={`h-32 ${bloque}`} />
            <div className={`h-12 w-72 ${bloque}`} />
          </div>
        </div>
      </div>
    </div>
  );
}
