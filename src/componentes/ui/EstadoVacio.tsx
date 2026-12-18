import type { ReactNode } from "react";
import { IconoBorojo } from "@/componentes/diseno/Logo";

export function EstadoVacio({
  titulo,
  children,
  accion,
}: {
  titulo: string;
  children?: ReactNode;
  accion?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-naranja-200 bg-superficie px-6 py-12 text-center">
      <IconoBorojo className="size-12 opacity-80" />
      <h2 className="font-titulo text-2xl font-semibold">{titulo}</h2>
      {children && <div className="max-w-prose text-borojo-600">{children}</div>}
      {accion && <div className="mt-2">{accion}</div>}
    </div>
  );
}
