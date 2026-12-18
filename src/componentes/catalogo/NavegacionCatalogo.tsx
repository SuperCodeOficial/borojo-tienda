"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useTransition, type ReactNode } from "react";

/**
 * Comparte el estado «cargando» entre el panel de filtros (que navega)
 * y la zona de resultados (que se atenúa mientras llegan los nuevos).
 */

interface NavegacionCatalogo {
  pendiente: boolean;
  navegar: (url: string) => void;
}

const ContextoNavegacion = createContext<NavegacionCatalogo | null>(null);

export function ProveedorNavegacion({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [pendiente, iniciarTransicion] = useTransition();

  function navegar(url: string) {
    iniciarTransicion(() => {
      // Sin scroll: al filtrar, el usuario se queda donde estaba.
      router.push(url, { scroll: false });
    });
  }

  return (
    <ContextoNavegacion value={{ pendiente, navegar }}>
      {children}
    </ContextoNavegacion>
  );
}

export function useNavegacionCatalogo(): NavegacionCatalogo {
  const contexto = use(ContextoNavegacion);
  if (!contexto) {
    throw new Error("useNavegacionCatalogo debe usarse dentro de <ProveedorNavegacion>");
  }
  return contexto;
}

export function ZonaResultados({ children }: { children: ReactNode }) {
  const { pendiente } = useNavegacionCatalogo();
  return (
    <section
      aria-labelledby="titulo-resultados"
      aria-busy={pendiente}
      className={`min-w-0 transition-opacity motion-reduce:transition-none ${pendiente ? "opacity-50" : ""}`}
    >
      <h2 id="titulo-resultados" className="sr-only">
        Resultados
      </h2>
      {children}
    </section>
  );
}
