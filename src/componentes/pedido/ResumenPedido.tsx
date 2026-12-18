import type { ReactNode } from "react";
import { faltaParaEnvioGratis, METODOS_ENVIO, type MetodoEnvio, type Totales } from "@/lib/carrito/calculos";
import { ENVIO_GRATIS_DESDE, formatearPrecio } from "@/lib/formato";

/** Caja de totales: subtotal, ahorro, envío y total, con la acción del paso. */
export function ResumenPedido({
  totales,
  metodo,
  children,
}: {
  totales: Totales;
  metodo: MetodoEnvio;
  /** Botón o enlace para seguir al siguiente paso. */
  children?: ReactNode;
}) {
  const falta = faltaParaEnvioGratis(totales.subtotal);
  const progreso = Math.min(100, Math.round((totales.subtotal / ENVIO_GRATIS_DESDE) * 100));

  return (
    <section
      aria-labelledby="titulo-resumen"
      className="flex flex-col gap-4 rounded-3xl border border-naranja-200 bg-superficie p-6 shadow-sm lg:sticky lg:top-36"
    >
      <h2 id="titulo-resumen" className="font-titulo text-2xl font-semibold">
        Resumen del pedido
      </h2>

      <dl className="flex flex-col gap-2">
        <div className="flex justify-between gap-4">
          <dt>
            Subtotal ({totales.unidades} {totales.unidades === 1 ? "unidad" : "unidades"})
          </dt>
          <dd className="font-semibold tabular-nums">{formatearPrecio(totales.subtotal)}</dd>
        </div>
        {totales.ahorro > 0 && (
          <div className="flex justify-between gap-4 text-exito">
            <dt>Ahorro por descuentos</dt>
            <dd className="font-semibold tabular-nums">−{formatearPrecio(totales.ahorro)}</dd>
          </div>
        )}
        <div className="flex justify-between gap-4">
          <dt>Envío {METODOS_ENVIO[metodo].nombre.toLowerCase()}</dt>
          <dd className="font-semibold tabular-nums">
            {totales.envio === 0 ? "Gratis" : formatearPrecio(totales.envio)}
          </dd>
        </div>
        <div className="mt-2 flex justify-between gap-4 border-t border-naranja-200 pt-3 text-lg">
          <dt className="font-bold">Total</dt>
          <dd className="font-bold tabular-nums">{formatearPrecio(totales.total)}</dd>
        </div>
      </dl>

      {metodo === "estandar" && (
        <div className="flex flex-col gap-2 rounded-2xl bg-naranja-100/60 p-3 text-sm">
          <p>
            {falta > 0 ? (
              <>
                Te faltan <strong>{formatearPrecio(falta)}</strong> para el envío gratis.
              </>
            ) : (
              <strong>¡Tienes envío estándar gratis!</strong>
            )}
          </p>
          <div
            role="progressbar"
            aria-label="Avance hacia el envío gratis"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progreso}
            className="h-2 overflow-hidden rounded-full bg-naranja-200"
          >
            <div className="h-full rounded-full bg-naranja-700" style={{ width: `${progreso}%` }} />
          </div>
        </div>
      )}

      {children}
    </section>
  );
}
