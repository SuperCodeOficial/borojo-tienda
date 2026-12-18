import Link from "next/link";
import { IndicadorCarrito } from "@/componentes/carrito/IndicadorCarrito";
import { IconoAyuda } from "@/componentes/ui/iconos";
import { ENLACES_PRINCIPALES } from "@/lib/navegacion";
import { ENVIO_GRATIS_DESDE, formatearPrecio } from "@/lib/formato";
import { BuscadorEncabezado } from "./BuscadorEncabezado";
import { Logo } from "./Logo";
import { MenuCategorias } from "./MenuCategorias";
import { MenuMovil } from "./MenuMovil";

export function Encabezado() {
  return (
    <header className="sticky top-0 z-40 bg-crema/95 shadow-sm backdrop-blur">
      {/* Fila 1: logo, buscador y acciones */}
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:gap-6 sm:px-6">
        <MenuMovil />
        <Logo />
        <BuscadorEncabezado id="buscar-escritorio" className="hidden flex-1 md:block" />

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link
            href="/nosotros#ayuda"
            className="hidden items-center gap-2 rounded-full px-3 py-2 font-semibold hover:bg-naranja-100 sm:inline-flex"
          >
            <IconoAyuda />
            Ayuda
          </Link>
          <IndicadorCarrito />
        </div>
      </div>

      {/* Buscador en celular: ocupa toda la fila */}
      <div className="px-4 pb-3 md:hidden">
        <BuscadorEncabezado id="buscar-celular" />
      </div>

      {/* Fila 2: barra de navegación (escritorio) */}
      <nav aria-label="Principal" className="relative hidden bg-borojo-900 text-crema lg:block">
        <div className="mx-auto flex max-w-7xl items-stretch px-6">
          <MenuCategorias />
          <ul className="flex items-stretch">
            {ENLACES_PRINCIPALES.map((enlace) => (
              <li key={enlace.href} className="flex">
                <Link
                  href={enlace.href}
                  className={`flex items-center px-4 font-semibold hover:bg-borojo-950 ${enlace.destacado ? "text-naranja-200" : ""}`}
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
          </ul>
          <p className="ml-auto flex items-center text-sm text-naranja-200">
            Envío gratis desde {formatearPrecio(ENVIO_GRATIS_DESDE)}
          </p>
        </div>
      </nav>
    </header>
  );
}
