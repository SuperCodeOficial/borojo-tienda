"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IconoFlechaAbajo, IconoMenu } from "@/componentes/ui/iconos";
import { GRUPOS_CATEGORIAS } from "@/lib/categorias";
import { crearUrlCatalogo, RUTA_CATALOGO } from "@/lib/catalogo/parametros";

/**
 * Menú desplegable «Categorías» (escritorio).
 * Patrón «disclosure»: botón con aria-expanded que muestra un panel de enlaces.
 * Se cierra con Escape, al hacer clic fuera o al elegir un enlace.
 */
export function MenuCategorias() {
  const [abierto, setAbierto] = useState(false);
  const contenedor = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!abierto) return;

    function alPulsarFuera(evento: PointerEvent) {
      if (!contenedor.current?.contains(evento.target as Node)) setAbierto(false);
    }
    function alPulsarTecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        setAbierto(false);
        boton.current?.focus();
      }
    }

    document.addEventListener("pointerdown", alPulsarFuera);
    document.addEventListener("keydown", alPulsarTecla);
    return () => {
      document.removeEventListener("pointerdown", alPulsarFuera);
      document.removeEventListener("keydown", alPulsarTecla);
    };
  }, [abierto]);

  const cerrar = () => setAbierto(false);

  return (
    <div ref={contenedor}>
      <button
        ref={boton}
        type="button"
        aria-expanded={abierto}
        aria-controls="panel-categorias"
        onClick={() => setAbierto((valor) => !valor)}
        className="inline-flex items-center gap-2 bg-naranja-500 px-4 py-3 font-bold text-borojo-950 hover:bg-naranja-200"
      >
        <IconoMenu className="size-5" />
        Categorías
        <IconoFlechaAbajo
          className={`size-4 transition-transform motion-reduce:transition-none ${abierto ? "rotate-180" : ""}`}
        />
      </button>

      <div
        id="panel-categorias"
        hidden={!abierto}
        className="absolute inset-x-0 top-full z-50 border-t-4 border-naranja-500 bg-superficie text-borojo-900 shadow-2xl"
      >
        <div className="mx-auto grid max-w-7xl grid-cols-3 gap-x-8 gap-y-6 px-6 py-8 xl:grid-cols-6">
          {GRUPOS_CATEGORIAS.map((grupo) => (
            <div key={grupo.titulo}>
              <p className="mb-3 font-titulo text-lg font-semibold">{grupo.titulo}</p>
              <ul className="flex flex-col gap-1.5">
                {grupo.categorias.map((categoria) => (
                  <li key={categoria.slug}>
                    <Link
                      href={crearUrlCatalogo({ categoria: categoria.slug })}
                      onClick={cerrar}
                      className="rounded text-borojo-600 hover:text-naranja-700 hover:underline"
                    >
                      {categoria.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-naranja-200 bg-naranja-100/60">
          <div className="mx-auto max-w-7xl px-6 py-3">
            <Link
              href={RUTA_CATALOGO}
              onClick={cerrar}
              className="font-semibold text-naranja-700 underline-offset-2 hover:underline"
            >
              Ver todo el catálogo →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
