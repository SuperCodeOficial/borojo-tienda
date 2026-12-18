"use client";

import { catchError, type ErrorInfo } from "next/error";
import { botonPrimario } from "@/componentes/ui/clases";
import { EstadoVacio } from "@/componentes/ui/EstadoVacio";

function FallbackCatalogo(
  { titulo = "No pudimos cargar los productos" }: { titulo?: string },
  { retry }: ErrorInfo,
) {
  return (
    <div role="alert">
      <EstadoVacio
        titulo={titulo}
        accion={
          <button type="button" onClick={() => retry()} className={botonPrimario}>
            Reintentar
          </button>
        }
      >
        <p>
          El servicio de productos no respondió. Suele ser algo pasajero:
          inténtalo de nuevo en unos segundos.
        </p>
      </EstadoVacio>
    </div>
  );
}

/** Límite de error solo para el catálogo: el encabezado y el pie siguen visibles. */
export const ErrorCatalogo = catchError(FallbackCatalogo);
