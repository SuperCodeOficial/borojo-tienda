import Link from "next/link";
import { paginasVisibles } from "@/lib/catalogo/filtrar";
import { crearUrlCatalogo, type Filtros } from "@/lib/catalogo/parametros";

const claseEnlace =
  "inline-flex min-w-11 items-center justify-center gap-1 rounded-full px-3 py-2 font-semibold";
const claseActiva = "bg-borojo-900 text-crema";
const claseNormal = "hover:bg-naranja-100";
const claseDeshabilitada = "text-borojo-600/70 cursor-not-allowed";

function Flecha({ direccion }: { direccion: "izquierda" | "derecha" }) {
  return (
    <svg viewBox="0 0 20 20" className="size-4" aria-hidden="true">
      <path
        d={direccion === "izquierda" ? "M12.5 4 6.5 10l6 6" : "M7.5 4l6 6-6 6"}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Paginacion({
  filtros,
  totalPaginas,
}: {
  filtros: Filtros;
  totalPaginas: number;
}) {
  if (totalPaginas <= 1) return null;

  const actual = filtros.pagina;
  const url = (pagina: number) => crearUrlCatalogo({ ...filtros, pagina });

  return (
    <nav aria-label="Paginación" className="mt-10">
      <ul className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
        <li>
          {actual > 1 ? (
            <Link href={url(actual - 1)} rel="prev" className={`${claseEnlace} ${claseNormal}`}>
              <Flecha direccion="izquierda" />
              Anterior
            </Link>
          ) : (
            <span aria-disabled="true" className={`${claseEnlace} ${claseDeshabilitada}`}>
              <Flecha direccion="izquierda" />
              Anterior
            </span>
          )}
        </li>

        {paginasVisibles(actual, totalPaginas).map((pagina, indice) =>
          pagina === "…" ? (
            <li key={`salto-${indice}`} aria-hidden="true" className="px-1 text-borojo-600">
              …
            </li>
          ) : (
            <li key={pagina}>
              <Link
                href={url(pagina)}
                aria-current={pagina === actual ? "page" : undefined}
                aria-label={`Página ${pagina}`}
                className={`${claseEnlace} ${pagina === actual ? claseActiva : claseNormal}`}
              >
                {pagina}
              </Link>
            </li>
          ),
        )}

        <li>
          {actual < totalPaginas ? (
            <Link href={url(actual + 1)} rel="next" className={`${claseEnlace} ${claseNormal}`}>
              Siguiente
              <Flecha direccion="derecha" />
            </Link>
          ) : (
            <span aria-disabled="true" className={`${claseEnlace} ${claseDeshabilitada}`}>
              Siguiente
              <Flecha direccion="derecha" />
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
