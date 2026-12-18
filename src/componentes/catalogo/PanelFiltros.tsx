"use client";

import Link from "next/link";
import type { ChangeEvent, FormEvent } from "react";
import { botonPrimario, campo, etiqueta } from "@/componentes/ui/clases";
import type { Categoria } from "@/lib/categorias";
import {
  crearUrlCatalogo,
  hayFiltrosActivos,
  leerFiltros,
  NOMBRES_ORDEN,
  ORDENES,
  RUTA_CATALOGO,
  type Filtros,
} from "@/lib/catalogo/parametros";
import { useNavegacionCatalogo } from "./NavegacionCatalogo";

/**
 * Formulario GET normal: sin JavaScript envía a /productos?q=…&min=…
 * Con JavaScript arma una URL limpia (sin campos vacíos) y navega sin recargar.
 * Al cambiar categoría u orden se aplica solo; texto y precio, con «Aplicar».
 */
export function PanelFiltros({
  filtros,
  categorias,
}: {
  filtros: Filtros;
  categorias: Categoria[];
}) {
  const { navegar, pendiente } = useNavegacionCatalogo();

  function aplicar(formulario: HTMLFormElement) {
    const datos: Record<string, string> = {};
    new FormData(formulario).forEach((valor, nombre) => {
      if (typeof valor === "string") datos[nombre] = valor;
    });
    // Reutilizamos la misma validación que la URL; al filtrar se vuelve a la página 1.
    navegar(crearUrlCatalogo({ ...leerFiltros(datos), pagina: 1 }));
  }

  function alEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    aplicar(evento.currentTarget);
  }

  function alCambiarSelector(evento: ChangeEvent<HTMLSelectElement>) {
    if (evento.currentTarget.form) aplicar(evento.currentTarget.form);
  }

  return (
    <aside aria-labelledby="titulo-filtros" className="lg:sticky lg:top-36">
      <form
        action={RUTA_CATALOGO}
        method="get"
        role="search"
        onSubmit={alEnviar}
        className="flex flex-col gap-5 rounded-2xl border border-naranja-200 bg-superficie p-5"
      >
        <h2 id="titulo-filtros" className="font-titulo text-xl font-semibold">
          Filtrar productos
        </h2>

        <div>
          <label htmlFor="filtro-q" className={etiqueta}>
            Buscar
          </label>
          <input
            id="filtro-q"
            name="q"
            type="search"
            defaultValue={filtros.q}
            maxLength={80}
            placeholder="Ej.: celulares, perfume, iPhone…"
            className={campo}
          />
        </div>

        <div>
          <label htmlFor="filtro-categoria" className={etiqueta}>
            Categoría
          </label>
          <select
            id="filtro-categoria"
            name="categoria"
            defaultValue={filtros.categoria ?? ""}
            onChange={alCambiarSelector}
            className={campo}
          >
            <option value="">Todas las categorías</option>
            {categorias.map((categoria) => (
              <option key={categoria.slug} value={categoria.slug}>
                {categoria.nombre}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend className={etiqueta}>Precio (USD)</legend>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="filtro-min" className="mb-1 block text-sm">
                Desde
              </label>
              <input
                id="filtro-min"
                name="min"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                defaultValue={filtros.min ?? ""}
                placeholder="0"
                className={campo}
              />
            </div>
            <div>
              <label htmlFor="filtro-max" className="mb-1 block text-sm">
                Hasta
              </label>
              <input
                id="filtro-max"
                name="max"
                type="number"
                inputMode="decimal"
                min={0}
                step="any"
                defaultValue={filtros.max ?? ""}
                placeholder="Sin límite"
                className={campo}
              />
            </div>
          </div>
        </fieldset>

        <div>
          <label htmlFor="filtro-orden" className={etiqueta}>
            Ordenar por
          </label>
          <select
            id="filtro-orden"
            name="orden"
            defaultValue={filtros.orden}
            onChange={alCambiarSelector}
            className={campo}
          >
            {ORDENES.map((orden) => (
              <option key={orden} value={orden}>
                {NOMBRES_ORDEN[orden]}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={botonPrimario} disabled={pendiente}>
            {pendiente ? "Aplicando…" : "Aplicar filtros"}
          </button>
          {hayFiltrosActivos(filtros) && (
            <Link
              href={RUTA_CATALOGO}
              className="rounded-md px-2 py-1 font-semibold text-naranja-700 underline underline-offset-2 hover:text-naranja-800"
            >
              Limpiar
            </Link>
          )}
        </div>
      </form>
    </aside>
  );
}
