import { PRODUCTOS_POR_PAGINA } from "@/lib/catalogo/filtrar";
import { clasesRejilla } from "./RejillaProductos";

const bloque = "rounded-lg bg-naranja-200/60 animate-pulse motion-reduce:animate-none";

/** Esqueleto con la misma forma que el catálogo, para que nada salte al cargar. */
export function CatalogoCargando() {
  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
      <p role="status" className="sr-only">
        Cargando productos…
      </p>

      <div
        aria-hidden="true"
        className="flex flex-col gap-5 rounded-2xl border border-naranja-200 bg-superficie p-5"
      >
        <div className={`h-7 w-40 ${bloque}`} />
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className={`h-16 ${bloque}`} />
        ))}
        <div className={`h-11 w-36 rounded-full ${bloque}`} />
      </div>

      <div aria-hidden="true">
        <div className={`mb-6 h-6 w-64 ${bloque}`} />
        <ul className={clasesRejilla}>
          {Array.from({ length: PRODUCTOS_POR_PAGINA }, (_, i) => (
            <li
              key={i}
              className="overflow-hidden rounded-2xl border border-naranja-200 bg-superficie"
            >
              <div className={`aspect-square rounded-none ${bloque}`} />
              <div className="flex flex-col gap-2 p-4">
                <div className={`h-3 w-20 ${bloque}`} />
                <div className={`h-5 ${bloque}`} />
                <div className={`h-5 w-24 ${bloque}`} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
