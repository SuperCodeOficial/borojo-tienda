import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CreditoFoto } from "@/componentes/ui/CreditoFoto";
import { botonPrimario } from "@/componentes/ui/clases";
import { ENVIO_GRATIS_DESDE, formatearPrecio } from "@/lib/formato";
import { FOTOS } from "@/lib/fotos";

export const metadata: Metadata = {
  title: "Nosotros y ayuda",
  description:
    "La historia de El Tío Borojó, cómo funcionan los envíos, cambios y pagos de esta tienda de demostración, y los créditos de las fotos.",
};

const PREGUNTAS = [
  {
    id: "envios",
    pregunta: "¿Cuánto cuesta el envío y cuánto tarda?",
    respuesta:
      `El envío es gratis en compras desde ${formatearPrecio(ENVIO_GRATIS_DESDE)}. En capitales llega en 2 a 4 días hábiles y en el resto del país, en 5 a 8. Recuerda que esta tienda es una demostración: no se envía nada.`,
  },
  {
    id: "devoluciones",
    pregunta: "¿Puedo cambiar o devolver un producto?",
    respuesta:
      "Sí, tienes 30 días desde que recibes el pedido para pedir un cambio o la devolución del dinero, siempre que el producto esté sin usar.",
  },
  {
    id: "pagos",
    pregunta: "¿Qué medios de pago aceptan?",
    respuesta:
      "El pago es simulado: puedes elegir pago contra entrega o una de las tarjetas de prueba que aparecen en la página de pago (una de ellas se rechaza a propósito). El formulario no acepta tarjetas reales, no cobra nada y solo los últimos 4 dígitos llegan al servidor.",
  },
  {
    id: "privacidad",
    pregunta: "¿Qué pasa con mi carrito y mis datos de envío?",
    respuesta:
      "Se guardan solo en este navegador (localStorage), para que no se pierdan al recargar la página. No se envían a ningún servidor. Como es una demostración, usa datos de prueba.",
  },
  {
    id: "datos",
    pregunta: "¿De dónde salen los productos?",
    respuesta:
      "Son inventados para esta demostración: nombres, precios, opiniones y existencias son ficticios, y las imágenes son ilustraciones provisionales. Se inspiran en frutas y productos reales del Pacífico colombiano, pero El Tío Borojó no vende nada.",
  },
];

export default function Nosotros() {
  const portada = FOTOS.utria;

  return (
    <>
      <section className="relative isolate overflow-hidden bg-borojo-950">
        <Image
          src={portada.imagen}
          alt={portada.alt}
          fill
          sizes="100vw"
          placeholder="blur"
          preload
          className="-z-10 object-cover"
        />
        {/* Degradado para que el título blanco tenga contraste sobre la foto. */}
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-borojo-950/90 via-borojo-950/60 to-borojo-950/10" />
        <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32">
          <p className="font-bold tracking-wide text-naranja-200 uppercase">Nosotros</p>
          <h1 className="mt-2 max-w-3xl font-titulo text-4xl font-semibold text-white sm:text-6xl">
            Una tienda con raíz en el Pacífico
          </h1>
        </div>
        <CreditoFoto foto={portada} className="absolute right-4 bottom-4" />
      </section>

      <div className="mx-auto grid max-w-7xl gap-14 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1fr]">
        <section aria-labelledby="titulo-historia">
          <h2 id="titulo-historia" className="font-titulo text-3xl font-semibold">
            Nuestra historia
          </h2>
          <div className="mt-4 flex flex-col gap-4 text-lg leading-relaxed text-borojo-600">
            <p>
              El Tío Borojó nace en Quibdó, a orillas del río Atrato. El nombre viene
              de la fruta más querida del Chocó, y el «tío» es ese pariente que siempre
              llega con algo rico de la tierra: así queremos que se sienta la tienda,
              cálida, cercana y orgullosa de su origen.
            </p>
            <p>
              Reunimos frutas, pulpas, dulces y cosmética natural del Chocó en un solo lugar, con
              precios claros y un servicio que trata a cada cliente como a un vecino.
            </p>
            <p className="rounded-2xl border border-naranja-200 bg-superficie p-4 text-base">
              <strong className="text-borojo-900">Aviso:</strong> El Tío Borojó es una tienda
              ficticia creada como proyecto de portafolio. No vende productos reales.
            </p>
          </div>
        </section>

        <section id="ayuda" aria-labelledby="titulo-ayuda">
          <h2 id="titulo-ayuda" className="font-titulo text-3xl font-semibold">
            Preguntas frecuentes
          </h2>
          <div className="mt-4 flex flex-col gap-3">
            {PREGUNTAS.map(({ id, pregunta, respuesta }) => (
              <details
                key={id}
                id={id}
                className="group rounded-2xl border border-naranja-200 bg-superficie"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl p-4 font-semibold">
                  {pregunta}
                  <span aria-hidden="true" className="text-xl text-naranja-700 transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="px-4 pb-4 leading-relaxed text-borojo-600">{respuesta}</p>
              </details>
            ))}
          </div>
        </section>
      </div>

      <section
        id="creditos"
        aria-labelledby="titulo-creditos"
        className="mx-auto max-w-7xl px-4 sm:px-6"
      >
        <h2 id="titulo-creditos" className="font-titulo text-3xl font-semibold">
          Créditos de las fotos
        </h2>
        <p className="mt-2 text-borojo-600">
          Fotos del Chocó publicadas en Wikimedia Commons con licencias libres.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Object.values(FOTOS).map((foto) => (
            <li
              key={foto.urlOriginal}
              className="overflow-hidden rounded-2xl border border-naranja-200 bg-superficie"
            >
              <div className="relative aspect-3/2">
                <Image
                  src={foto.imagen}
                  alt={foto.alt}
                  fill
                  sizes="(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw"
                  placeholder="blur"
                  className="object-cover"
                />
              </div>
              <div className="p-4 text-sm">
                <p className="font-semibold">{foto.lugar}</p>
                <p className="mt-1 text-borojo-600">
                  <a href={foto.urlOriginal} className="text-naranja-700 underline underline-offset-2">
                    Foto de {foto.autor}
                  </a>
                  {" · "}
                  {foto.urlLicencia ? (
                    <a href={foto.urlLicencia} className="text-naranja-700 underline underline-offset-2">
                      {foto.licencia}
                    </a>
                  ) : (
                    foto.licencia
                  )}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-12 text-center">
          <Link href="/productos" className={botonPrimario}>
            Ir a la tienda
          </Link>
        </div>
      </section>
    </>
  );
}
