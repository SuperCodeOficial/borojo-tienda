import Link from "next/link";
import type { Categoria } from "@/lib/categorias";
import { formatearPrecio } from "@/lib/formato";
import { crearUrlCatalogo, type Filtros } from "@/lib/catalogo/parametros";

interface Chip {
  clave: string;
  texto: string;
  sinEsteFiltro: Partial<Filtros>;
}

/** Un chip por filtro aplicado; cada uno es un enlace a la URL sin ese filtro. */
export function FiltrosActivos({
  filtros,
  categorias,
}: {
  filtros: Filtros;
  categorias: Categoria[];
}) {
  const chips: Chip[] = [];

  if (filtros.q) {
    chips.push({ clave: "q", texto: `«${filtros.q}»`, sinEsteFiltro: { q: "" } });
  }
  if (filtros.categoria) {
    const nombre =
      categorias.find((c) => c.slug === filtros.categoria)?.nombre ?? filtros.categoria;
    chips.push({ clave: "categoria", texto: nombre, sinEsteFiltro: { categoria: null } });
  }
  if (filtros.min !== null) {
    chips.push({
      clave: "min",
      texto: `Desde ${formatearPrecio(filtros.min)}`,
      sinEsteFiltro: { min: null },
    });
  }
  if (filtros.max !== null) {
    chips.push({
      clave: "max",
      texto: `Hasta ${formatearPrecio(filtros.max)}`,
      sinEsteFiltro: { max: null },
    });
  }

  if (chips.length === 0) return null;

  return (
    <ul aria-label="Filtros aplicados" className="flex flex-wrap gap-2">
      {chips.map((chip) => (
        <li key={chip.clave}>
          <Link
            href={crearUrlCatalogo({ ...filtros, ...chip.sinEsteFiltro, pagina: 1 })}
            scroll={false}
            className="inline-flex items-center gap-1.5 rounded-full border border-naranja-200 bg-naranja-100 px-3 py-1 text-sm font-semibold hover:border-naranja-700"
          >
            {chip.texto}
            <span aria-hidden="true">✕</span>
            <span className="sr-only">(quitar filtro)</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
