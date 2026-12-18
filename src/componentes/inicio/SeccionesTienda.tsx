import Image from "next/image";
import Link from "next/link";
import { RejillaProductos } from "@/componentes/catalogo/RejillaProductos";
import { CreditoFoto } from "@/componentes/ui/CreditoFoto";
import { botonPrimario } from "@/componentes/ui/clases";
import { obtenerProductos } from "@/lib/api/dummyjson";
import { CATEGORIAS_DESTACADAS } from "@/lib/categorias";
import { fotoPorCategoria, mejoresOfertas, mejorValorados } from "@/lib/catalogo/filtrar";
import { crearUrlCatalogo } from "@/lib/catalogo/parametros";
import { FOTOS } from "@/lib/fotos";
import { EncabezadoSeccion } from "./EncabezadoSeccion";

/**
 * Secciones de la portada que usan productos de la API.
 * `obtenerProductos` está en caché, así que esto se genera al compilar
 * y la portada sigue siendo estática.
 */
export async function SeccionesTienda() {
  const productos = await obtenerProductos();
  const fotos = fotoPorCategoria(productos);

  return (
    <>
      <section aria-labelledby="titulo-categorias" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <EncabezadoSeccion
          id="titulo-categorias"
          titulo="Compra por categoría"
          enlace={{ texto: "Ver todas", href: "/productos" }}
        />
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {CATEGORIAS_DESTACADAS.map((categoria) => {
            const foto = fotos.get(categoria.slug);
            return (
              <li key={categoria.slug}>
                <Link
                  href={crearUrlCatalogo({ categoria: categoria.slug })}
                  className="group flex h-full flex-col items-center gap-2 rounded-2xl border border-naranja-200 bg-superficie p-3 text-center text-sm font-semibold transition hover:border-naranja-700 hover:shadow-md motion-reduce:transition-none sm:text-base"
                >
                  <span className="relative block aspect-square w-full overflow-hidden rounded-xl bg-naranja-100/70">
                    {foto && (
                      <Image
                        src={foto}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 140px, (min-width: 640px) 25vw, 50vw"
                        className="object-contain p-3 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none"
                      />
                    )}
                  </span>
                  {categoria.nombre}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="titulo-ofertas" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <EncabezadoSeccion
          id="titulo-ofertas"
          titulo="Ofertas del día"
          subtitulo="Los mayores descuentos de la tienda, por tiempo limitado."
          enlace={{ texto: "Ver todas las ofertas", href: crearUrlCatalogo({ orden: "descuento" }) }}
        />
        <RejillaProductos productos={mejoresOfertas(productos)} />
      </section>

      <BandaChoco />

      <section aria-labelledby="titulo-valorados" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <EncabezadoSeccion
          id="titulo-valorados"
          titulo="Los mejor valorados"
          subtitulo="Lo que más les gusta a nuestros clientes."
          enlace={{ texto: "Ver más", href: crearUrlCatalogo({ orden: "valoracion" }) }}
        />
        <RejillaProductos productos={mejorValorados(productos)} />
      </section>
    </>
  );
}

/** Banda de marca: la historia del borojó con una foto de Quibdó. */
function BandaChoco() {
  const foto = FOTOS.quibdo;
  return (
    <section aria-labelledby="titulo-banda" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
      <div className="grid overflow-hidden rounded-3xl bg-borojo-900 text-crema md:grid-cols-2">
        <div className="relative min-h-72">
          <Image
            src={foto.imagen}
            alt={foto.alt}
            fill
            sizes="(min-width: 768px) 640px, 100vw"
            placeholder="blur"
            className="object-cover"
          />
          <CreditoFoto foto={foto} className="absolute bottom-3 left-3" />
        </div>
        <div className="flex flex-col justify-center gap-4 p-8 sm:p-12">
          <p className="font-bold tracking-wide text-naranja-200 uppercase">Desde Quibdó</p>
          <h2 id="titulo-banda" className="font-titulo text-3xl font-semibold sm:text-4xl">
            El borojó: la fruta que nos da nombre
          </h2>
          <p className="leading-relaxed text-naranja-100">
            El borojó crece en la selva húmeda del Chocó y es símbolo del Pacífico
            colombiano. Así queremos que se sienta comprar aquí: cercano, alegre y
            con sabor a casa.
          </p>
          <Link href="/nosotros" className={`${botonPrimario} mt-2 w-fit`}>
            Conoce nuestra historia
          </Link>
        </div>
      </div>
    </section>
  );
}
