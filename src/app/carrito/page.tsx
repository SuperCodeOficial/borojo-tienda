import type { Metadata } from "next";
import Link from "next/link";
import { botonPrimario } from "@/componentes/ui/clases";
import { EstadoVacio } from "@/componentes/ui/EstadoVacio";
import { crearUrlCatalogo } from "@/lib/catalogo/parametros";

export const metadata: Metadata = {
  title: "Carrito",
};

/** Estado vacío del carrito. La fase 3 lo conectará al carrito guardado en el navegador. */
export default function Carrito() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="mb-8 font-titulo text-4xl font-semibold">Tu carrito</h1>
      <EstadoVacio
        titulo="Tu carrito está vacío"
        accion={
          <Link href={crearUrlCatalogo({ orden: "descuento" })} className={botonPrimario}>
            Ver las ofertas
          </Link>
        }
      >
        <p>Explora el catálogo y aprovecha los descuentos de la semana.</p>
      </EstadoVacio>
    </div>
  );
}
