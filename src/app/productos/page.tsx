import type { Metadata } from "next";
import { Suspense } from "react";
import { Catalogo } from "@/componentes/catalogo/Catalogo";
import { CatalogoCargando } from "@/componentes/catalogo/CatalogoCargando";
import { ErrorCatalogo } from "@/componentes/catalogo/ErrorCatalogo";

export const metadata: Metadata = {
  title: "Catálogo",
  description:
    "Busca y filtra los productos de El Tío Borojó por categoría y precio. Tienda de demostración.",
};

export default function PaginaProductos({ searchParams }: PageProps<"/productos">) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Parte fija: se sirve al instante, antes de leer la URL. */}
      <header className="mb-8">
        <h1 className="font-titulo text-4xl font-semibold tracking-tight sm:text-5xl">
          Catálogo
        </h1>
        <p className="mt-2 max-w-prose text-lg text-borojo-600">
          Encuentra lo que buscas por nombre, categoría o precio.
        </p>
      </header>

      <ErrorCatalogo>
        <Suspense fallback={<CatalogoCargando />}>
          <Catalogo parametros={searchParams} />
        </Suspense>
      </ErrorCatalogo>
    </div>
  );
}
