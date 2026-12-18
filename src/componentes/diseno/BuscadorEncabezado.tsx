import Form from "next/form";
import { IconoLupa } from "@/componentes/ui/iconos";
import { RUTA_CATALOGO } from "@/lib/catalogo/parametros";

/** Buscador del encabezado: GET a /productos?q=… (funciona sin JavaScript). */
export function BuscadorEncabezado({ id, className = "" }: { id: string; className?: string }) {
  return (
    <Form action={RUTA_CATALOGO} role="search" className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        Buscar productos
      </label>
      <input
        id={id}
        name="q"
        type="search"
        required
        maxLength={80}
        placeholder="Busca borojó, pulpas, miel, jabones…"
        className="w-full rounded-full border border-borojo-600 bg-superficie py-2.5 pr-14 pl-5 text-base placeholder:text-borojo-600"
      />
      <button
        type="submit"
        className="absolute top-1 right-1 bottom-1 inline-flex w-11 items-center justify-center rounded-full bg-naranja-700 text-white hover:bg-naranja-800"
      >
        <IconoLupa className="size-5" />
        <span className="sr-only">Buscar</span>
      </button>
    </Form>
  );
}
