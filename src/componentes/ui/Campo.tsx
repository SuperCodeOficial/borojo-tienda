"use client";

import { useId, type ReactNode } from "react";
import type { FieldError } from "react-hook-form";
import { campo, etiqueta } from "./clases";

export interface PropsControl {
  id: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

/** Etiqueta + control + ayuda + error, con los atributos de accesibilidad conectados. */
export function Campo({
  nombre,
  texto,
  ayuda,
  opcional = false,
  error,
  children,
}: {
  nombre: string;
  texto: string;
  ayuda?: string;
  opcional?: boolean;
  error?: FieldError;
  children: (props: PropsControl) => ReactNode;
}) {
  const base = useId();
  const id = `${base}-${nombre}`;
  const idAyuda = ayuda ? `${id}-ayuda` : undefined;
  const idError = error ? `${id}-error` : undefined;
  const descritoPor = [idAyuda, idError].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className={etiqueta}>
        {texto} {opcional && <span className="font-normal text-borojo-600">(opcional)</span>}
      </label>
      {children({
        id,
        className: `${campo} ${error ? "border-peligro ring-1 ring-peligro" : ""}`,
        "aria-invalid": Boolean(error),
        "aria-describedby": descritoPor,
      })}
      {ayuda && (
        <p id={idAyuda} className="mt-1 text-xs text-borojo-600">
          {ayuda}
        </p>
      )}
      {error && (
        <p id={idError} className="mt-1 text-sm font-semibold text-peligro">
          {error.message}
        </p>
      )}
    </div>
  );
}
