"use client";

import { useState } from "react";
import { IconoMas, IconoMenos } from "@/componentes/ui/iconos";

/**
 * Selector de cantidad: botones − y + y un campo para escribir el número.
 * Lo escrito se confirma al salir del campo o con Enter, ajustado a 1…máximo.
 */
export function SelectorCantidad({
  id,
  valor,
  maximo,
  onCambiar,
  etiqueta,
  deshabilitado = false,
}: {
  id: string;
  valor: number;
  maximo: number;
  onCambiar: (cantidad: number) => void;
  /** Texto accesible del grupo, p. ej. «Cantidad de Pulpa de borojó». */
  etiqueta: string;
  deshabilitado?: boolean;
}) {
  const [texto, setTexto] = useState(String(valor));
  const [valorAnterior, setValorAnterior] = useState(valor);

  // Si el valor cambia desde fuera (botones, otra pestaña), se actualiza el campo.
  if (valor !== valorAnterior) {
    setValorAnterior(valor);
    setTexto(String(valor));
  }

  function confirmar() {
    const numero = Number.parseInt(texto, 10);
    const final = Number.isNaN(numero) ? valor : Math.min(Math.max(1, numero), maximo);
    setTexto(String(final));
    if (final !== valor) onCambiar(final);
  }

  const boton =
    "grid size-10 place-items-center rounded-full text-borojo-900 hover:bg-naranja-100 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

  return (
    <div
      role="group"
      aria-label={etiqueta}
      className="inline-flex items-center rounded-full border border-borojo-600 bg-superficie"
    >
      <button
        type="button"
        onClick={() => onCambiar(valor - 1)}
        disabled={deshabilitado || valor <= 1}
        className={boton}
      >
        <IconoMenos className="size-4" />
        <span className="sr-only">Quitar una unidad</span>
      </button>
      <label htmlFor={id} className="sr-only">
        Cantidad
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={1}
        max={maximo}
        value={texto}
        disabled={deshabilitado}
        onChange={(evento) => setTexto(evento.target.value)}
        onBlur={confirmar}
        onKeyDown={(evento) => {
          if (evento.key === "Enter") {
            evento.preventDefault();
            confirmar();
          }
        }}
        className="w-12 [appearance:textfield] bg-transparent text-center font-semibold tabular-nums [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onCambiar(valor + 1)}
        disabled={deshabilitado || valor >= maximo}
        className={boton}
      >
        <IconoMas className="size-4" />
        <span className="sr-only">Agregar una unidad</span>
      </button>
    </div>
  );
}
