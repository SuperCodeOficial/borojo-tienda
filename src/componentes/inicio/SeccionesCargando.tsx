import { clasesRejilla } from "@/componentes/catalogo/RejillaProductos";

const bloque = "rounded-2xl bg-naranja-200/60 animate-pulse motion-reduce:animate-none";

/** Esqueleto de las secciones con productos de la portada. */
export function SeccionesCargando() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
      <p role="status" className="sr-only">
        Cargando productos…
      </p>
      <div aria-hidden="true">
        <div className={`mb-6 h-9 w-72 ${bloque}`} />
        <ul className={clasesRejilla}>
          {Array.from({ length: 8 }, (_, i) => (
            <li key={i} className={`aspect-3/4 ${bloque}`} />
          ))}
        </ul>
      </div>
    </div>
  );
}
