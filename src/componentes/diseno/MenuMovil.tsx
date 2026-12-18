"use client";

import Link from "next/link";
import { useRef } from "react";
import { IconoCerrar, IconoMenu } from "@/componentes/ui/iconos";
import { GRUPOS_CATEGORIAS } from "@/lib/categorias";
import { crearUrlCatalogo, RUTA_CATALOGO } from "@/lib/catalogo/parametros";
import { ENLACES_PRINCIPALES } from "@/lib/navegacion";

/**
 * Menú lateral para celular con <dialog> nativo: atrapa el foco,
 * se cierra con Escape y devuelve el foco al botón al cerrarse.
 */
export function MenuMovil() {
  const dialogo = useRef<HTMLDialogElement>(null);
  const cerrar = () => dialogo.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogo.current?.showModal()}
        className="-ml-2 inline-flex size-11 items-center justify-center rounded-full hover:bg-naranja-100 lg:hidden"
      >
        <IconoMenu />
        <span className="sr-only">Abrir menú</span>
      </button>

      <dialog
        ref={dialogo}
        aria-label="Menú"
        // Clic en el fondo oscuro (fuera del panel) = cerrar.
        onClick={(evento) => {
          if (evento.target === dialogo.current) cerrar();
        }}
        className="m-0 h-dvh max-h-none w-80 max-w-[85vw] bg-crema p-0 text-borojo-900 backdrop:bg-borojo-950/60 open:flex open:flex-col"
      >
        <div className="flex items-center justify-between border-b border-naranja-200 px-4 py-3">
          <p className="font-titulo text-xl font-semibold">Menú</p>
          <button
            type="button"
            onClick={cerrar}
            className="inline-flex size-11 items-center justify-center rounded-full hover:bg-naranja-100"
          >
            <IconoCerrar />
            <span className="sr-only">Cerrar menú</span>
          </button>
        </div>

        <nav aria-label="Menú del celular" className="flex-1 overflow-y-auto px-4 py-4">
          <ul className="flex flex-col gap-1">
            {ENLACES_PRINCIPALES.map((enlace) => (
              <li key={enlace.href}>
                <Link
                  href={enlace.href}
                  onClick={cerrar}
                  className={`block rounded-lg px-3 py-2.5 font-semibold hover:bg-naranja-100 ${enlace.destacado ? "text-naranja-700" : ""}`}
                >
                  {enlace.texto}
                </Link>
              </li>
            ))}
          </ul>

          <p className="mt-6 mb-2 px-3 text-sm font-bold tracking-wide text-borojo-600 uppercase">
            Categorías
          </p>
          {GRUPOS_CATEGORIAS.map((grupo) => (
            <details key={grupo.titulo} className="group border-b border-naranja-200">
              <summary className="cursor-pointer list-none rounded-lg px-3 py-3 font-semibold hover:bg-naranja-100">
                {grupo.titulo}
                <span aria-hidden="true" className="float-right transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <ul className="pb-2 pl-3">
                {grupo.categorias.map((categoria) => (
                  <li key={categoria.slug}>
                    <Link
                      href={crearUrlCatalogo({ categoria: categoria.slug })}
                      onClick={cerrar}
                      className="block rounded-lg px-3 py-2 text-borojo-600 hover:bg-naranja-100"
                    >
                      {categoria.nombre}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          ))}

          <Link
            href={RUTA_CATALOGO}
            onClick={cerrar}
            className="mt-4 block rounded-lg px-3 py-2.5 font-semibold text-naranja-700 hover:bg-naranja-100"
          >
            Ver todo el catálogo →
          </Link>
        </nav>
      </dialog>
    </>
  );
}
