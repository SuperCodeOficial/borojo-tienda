import Link from "next/link";
import { botonPrimario } from "@/componentes/ui/clases";
import { EstadoVacio } from "@/componentes/ui/EstadoVacio";

export default function NoEncontrado() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <h1 className="sr-only">Página no encontrada</h1>
      <EstadoVacio
        titulo="No encontramos esta página"
        accion={
          <Link href="/productos" className={botonPrimario}>
            Ir al catálogo
          </Link>
        }
      >
        <p>Puede que el enlace esté mal escrito o que la página ya no exista.</p>
      </EstadoVacio>
    </div>
  );
}
