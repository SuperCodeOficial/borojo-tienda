"use client";

import { botonPrimario } from "@/componentes/ui/clases";
import { EstadoVacio } from "@/componentes/ui/EstadoVacio";

export default function ErrorGeneral({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div role="alert" className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <EstadoVacio
        titulo="Algo salió mal"
        accion={
          <button type="button" onClick={() => retry()} className={botonPrimario}>
            Reintentar
          </button>
        }
      >
        <p>Tuvimos un problema al mostrar esta página. Inténtalo de nuevo.</p>
      </EstadoVacio>
    </div>
  );
}
