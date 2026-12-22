import Link from "next/link";
import { crearUrlCatalogo } from "@/lib/catalogo/parametros";
import { LEMA, NOMBRE_TIENDA } from "@/lib/marca";
import { IconoBorojo } from "./Logo";

const COLUMNAS = [
  {
    titulo: "Comprar",
    enlaces: [
      { texto: "Ofertas", href: crearUrlCatalogo({ orden: "descuento" }) },
      { texto: "Mejor valorados", href: crearUrlCatalogo({ orden: "valoracion" }) },
      { texto: "Frutas del Pacífico", href: crearUrlCatalogo({ categoria: "frutas-del-pacifico" }) },
      { texto: "Dulces y conservas", href: crearUrlCatalogo({ categoria: "dulces-y-conservas" }) },
      { texto: "Regalos y kits", href: crearUrlCatalogo({ categoria: "regalos-y-kits" }) },
      { texto: "Todo el catálogo", href: "/productos" },
    ],
  },
  {
    titulo: "Ayuda",
    enlaces: [
      { texto: "Envíos", href: "/nosotros#envios" },
      { texto: "Cambios y devoluciones", href: "/nosotros#devoluciones" },
      { texto: "Medios de pago", href: "/nosotros#pagos" },
      { texto: "Preguntas frecuentes", href: "/nosotros#ayuda" },
    ],
  },
  {
    titulo: NOMBRE_TIENDA,
    enlaces: [
      { texto: "Nuestra historia", href: "/nosotros" },
      { texto: "Créditos de las fotos", href: "/nosotros#creditos" },
      { texto: "Mi carrito", href: "/carrito" },
    ],
  },
];

export function PiePagina() {
  return (
    <footer className="mt-20 bg-borojo-900 text-crema">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="flex items-center gap-3 font-titulo text-2xl font-semibold">
            {/* Círculo crema: el fruto es café y se perdería sobre el fondo café. */}
            <span className="grid size-11 place-items-center rounded-full bg-crema">
              <IconoBorojo className="size-8" />
            </span>
            {NOMBRE_TIENDA}
          </p>
          <p className="mt-3 font-titulo text-lg text-naranja-200">
            {LEMA}
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-naranja-100">
            Tienda en línea de demostración inspirada en Quibdó y el Chocó. Los
            productos, precios y pagos son ficticios.
          </p>
        </div>

        {COLUMNAS.map((columna) => (
          <div key={columna.titulo}>
            <h2 className="font-titulo text-lg font-semibold">{columna.titulo}</h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm">
              {columna.enlaces.map((enlace) => (
                <li key={enlace.href}>
                  <Link href={enlace.href} className="text-naranja-100 hover:text-white hover:underline">
                    {enlace.texto}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-sm text-naranja-100 sm:flex-row sm:justify-between sm:px-6">
          <p>© 2026 {NOMBRE_TIENDA} · Proyecto de portafolio de Maximino Rentería.</p>
          <p>
            Productos ficticios con imágenes provisionales.{" "}
            <Link href="/nosotros#creditos" className="font-semibold underline underline-offset-2 hover:text-white">
              Fotos del Pacífico
            </Link>
            : Wikimedia Commons.
          </p>
        </div>
      </div>
    </footer>
  );
}
