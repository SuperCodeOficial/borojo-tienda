"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Campo } from "@/componentes/ui/Campo";
import { botonPrimario } from "@/componentes/ui/clases";
import { EstadoVacio } from "@/componentes/ui/EstadoVacio";
import { IconoEscudo } from "@/componentes/ui/iconos";
import { calcularTotales, type ItemCarrito } from "@/lib/carrito/calculos";
import { useCarrito, useCarritoListo } from "@/lib/carrito/tienda";
import { RUTA_CATALOGO } from "@/lib/catalogo/parametros";
import { formatearPrecio } from "@/lib/formato";
import { useEnvio, useEnvioListo } from "@/lib/pedido/envio";
import {
  esquemaErrorApi,
  esquemaPedido,
  type DatosEnvio,
  type DatosPago,
} from "@/lib/pedido/esquemas";
import {
  buscarTarjetaPrueba,
  CUOTAS,
  formatearNumeroTarjeta,
  formatearVencimiento,
  soloDigitos,
  TARJETAS_PRUEBA,
  vencimientoValido,
} from "@/lib/pedido/tarjeta";
import { useUltimoPedido } from "@/lib/pedido/ultimoPedido";
import { ResumenPedido } from "./ResumenPedido";

const ID_FORMULARIO = "formulario-pago";

/** Paso «Pago»: espera a que el pedido se cargue del navegador y valida que esté completo. */
export function PasoPago() {
  const carritoListo = useCarritoListo();
  const envioListo = useEnvioListo();
  const items = useCarrito((estado) => estado.items);
  const datos = useEnvio((estado) => estado.datos);
  const [completado, setCompletado] = useState(false);

  // Tras confirmar se vacía el carrito: este mensaje evita ver «carrito vacío» un instante.
  if (completado) {
    return (
      <p role="status" className="font-semibold text-exito">
        Pedido confirmado. Abriendo el resumen…
      </p>
    );
  }

  if (!carritoListo || !envioListo) {
    return (
      <p role="status" className="text-borojo-600">
        Cargando tu pedido…
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <EstadoVacio
        titulo="Tu carrito está vacío"
        accion={
          <Link href={RUTA_CATALOGO} className={botonPrimario}>
            Ver el catálogo
          </Link>
        }
      />
    );
  }

  if (!datos) {
    return (
      <EstadoVacio
        titulo="Falta la información de envío"
        accion={
          <Link href="/pedido/envio" className={botonPrimario}>
            Escribir los datos de envío
          </Link>
        }
      />
    );
  }

  return <FormularioPago items={items} envio={datos} alCompletar={() => setCompletado(true)} />;
}

type Metodo = DatosPago["metodo"];

interface ErrorPago {
  titulo: string;
  detalles: string[];
  /** 409: cambió el carrito; se ofrece volver a revisarlo. */
  revisarCarrito: boolean;
}

function FormularioPago({
  items,
  envio,
  alCompletar,
}: {
  items: ItemCarrito[];
  envio: DatosEnvio;
  alCompletar: () => void;
}) {
  const router = useRouter();
  const vaciar = useCarrito((estado) => estado.vaciar);
  const guardarPedido = useUltimoPedido((estado) => estado.guardar);

  const [metodo, setMetodo] = useState<Metodo>("tarjeta");
  const [procesando, setProcesando] = useState(false);
  const [error, setError] = useState<ErrorPago | null>(null);
  const alerta = useRef<HTMLDivElement>(null);

  const totales = calcularTotales(items, envio.metodo);

  async function confirmar(pago: DatosPago) {
    setProcesando(true);
    setError(null);
    try {
      const respuesta = await fetch("/api/pedidos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map(({ id, cantidad, precio }) => ({ id, cantidad, precio })),
          envio,
          pago,
        }),
      });
      const cuerpo: unknown = await respuesta.json();

      if (respuesta.ok) {
        guardarPedido(esquemaPedido.parse(cuerpo));
        alCompletar();
        vaciar();
        router.replace("/pedido/confirmacion");
        return;
      }

      const detalle = esquemaErrorApi.safeParse(cuerpo);
      setError({
        titulo: detalle.success ? detalle.data.error : "No pudimos procesar el pago.",
        detalles: detalle.success ? (detalle.data.detalles ?? []) : [],
        revisarCarrito: respuesta.status === 409,
      });
    } catch {
      setError({
        titulo: "No pudimos conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.",
        detalles: [],
        revisarCarrito: false,
      });
    }
    setProcesando(false);
    requestAnimationFrame(() => alerta.current?.focus());
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
      <div className="flex flex-col gap-6">
        <p className="flex gap-3 rounded-2xl border border-naranja-200 bg-naranja-100/60 px-4 py-3 text-sm">
          <IconoEscudo className="size-5 shrink-0 text-naranja-700" />
          <span>
            <strong>Pago simulado:</strong> no se cobra nada. Solo se aceptan las tarjetas de prueba
            de abajo, y el número completo nunca sale de este formulario.
          </span>
        </p>

        <div ref={alerta} tabIndex={-1} className="outline-none">
          {error && (
            <div role="alert" className="rounded-2xl border border-peligro/40 bg-peligro/5 px-4 py-3 text-peligro">
              <p className="font-semibold">{error.titulo}</p>
              {error.detalles.length > 0 && (
                <ul className="mt-1 list-disc pl-5 text-sm">
                  {error.detalles.map((detalle) => (
                    <li key={detalle}>{detalle}</li>
                  ))}
                </ul>
              )}
              {error.revisarCarrito && (
                <Link href="/carrito" className="mt-2 inline-block text-sm font-semibold underline">
                  Revisar el carrito
                </Link>
              )}
            </div>
          )}
        </div>

        <fieldset>
          <legend className="mb-4 font-titulo text-2xl font-semibold">¿Cómo quieres pagar?</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["tarjeta", "Tarjeta de crédito o débito", "Con una tarjeta de prueba, en cuotas si quieres."],
                ["contraentrega", "Pago contra entrega", "Pagas en efectivo cuando recibes el pedido."],
              ] as const
            ).map(([clave, titulo, texto]) => (
              <label
                key={clave}
                className="flex cursor-pointer gap-3 rounded-2xl border-2 border-naranja-200 bg-superficie p-4 has-checked:border-naranja-700 has-checked:bg-naranja-100/50 has-focus-visible:ring-2 has-focus-visible:ring-naranja-700"
              >
                <input
                  type="radio"
                  name="metodo-pago"
                  value={clave}
                  checked={metodo === clave}
                  onChange={() => {
                    setMetodo(clave);
                    setError(null);
                  }}
                  disabled={procesando}
                  className="mt-1 size-4 accent-naranja-700"
                />
                <span className="flex flex-col gap-1">
                  <span className="font-semibold">{titulo}</span>
                  <span className="text-sm text-borojo-600">{texto}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {metodo === "tarjeta" ? (
          <FormularioTarjeta procesando={procesando} alPagar={confirmar} />
        ) : (
          <form
            id={ID_FORMULARIO}
            onSubmit={(evento) => {
              evento.preventDefault();
              void confirmar({ metodo: "contraentrega" });
            }}
            className="rounded-2xl border border-naranja-200 bg-superficie p-4 text-sm"
          >
            Ten listo el valor exacto: <strong>{formatearPrecio(totales.total)}</strong>. El
            mensajero no siempre lleva cambio.
          </form>
        )}
      </div>

      <ResumenPedido totales={totales} metodo={envio.metodo}>
        <button
          type="submit"
          form={ID_FORMULARIO}
          disabled={procesando}
          className={`${botonPrimario} w-full py-3`}
        >
          {procesando
            ? "Procesando pago…"
            : metodo === "tarjeta"
              ? `Pagar ${formatearPrecio(totales.total)}`
              : "Confirmar pedido"}
        </button>
        <p role="status" className="sr-only">
          {procesando ? "Procesando pago, espera un momento." : ""}
        </p>
        <Link href="/pedido/revision" className="text-center text-sm font-semibold text-naranja-700 hover:underline">
          ← Volver a la revisión
        </Link>
      </ResumenPedido>
    </div>
  );
}

const esquemaTarjeta = z.object({
  numero: z
    .string()
    .refine((valor) => buscarTarjetaPrueba(valor) !== undefined, {
      error: "Es una demo: usa una de las tarjetas de prueba de la tabla.",
    }),
  nombre: z.string().trim().min(3, "Escribe el nombre como aparece en la tarjeta."),
  vencimiento: z
    .string()
    .refine((valor) => vencimientoValido(valor), { error: "Escribe una fecha MM/AA que no haya pasado." }),
  cvc: z.string().regex(/^\d{3,4}$/, "El código tiene 3 o 4 dígitos."),
  cuotas: z.enum(CUOTAS, "Elige el número de cuotas."),
});

type DatosTarjeta = z.infer<typeof esquemaTarjeta>;

/**
 * Datos de la tarjeta de prueba. Viven solo en el estado del formulario:
 * no se guardan, y a la API solo van los últimos 4 dígitos.
 * `autoComplete="off"` evita que el navegador ofrezca guardar la tarjeta.
 */
function FormularioTarjeta({
  procesando,
  alPagar,
}: {
  procesando: boolean;
  alPagar: (pago: DatosPago) => Promise<void>;
}) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<DatosTarjeta>({
    resolver: zodResolver(esquemaTarjeta),
    defaultValues: { numero: "", nombre: "", vencimiento: "", cvc: "", cuotas: "1" },
    mode: "onTouched",
  });

  function usarTarjeta(numero: string) {
    const opciones = { shouldValidate: true, shouldDirty: true } as const;
    setValue("numero", formatearNumeroTarjeta(numero), opciones);
    setValue("vencimiento", "12/30", opciones);
    setValue("cvc", "123", opciones);
  }

  return (
    <form
      id={ID_FORMULARIO}
      noValidate
      autoComplete="off"
      onSubmit={handleSubmit((datos) =>
        alPagar({
          metodo: "tarjeta",
          ultimos4: soloDigitos(datos.numero).slice(-4),
          cuotas: Number(datos.cuotas),
        }),
      )}
      className="flex flex-col gap-6"
    >
      <section aria-labelledby="titulo-tarjetas-prueba" className="rounded-2xl border border-naranja-200 bg-superficie p-4">
        <h2 id="titulo-tarjetas-prueba" className="mb-3 font-semibold">
          Tarjetas de prueba
        </h2>
        <table className="w-full text-left text-sm">
          <thead className="text-borojo-600">
            <tr>
              <th scope="col" className="pb-2 font-semibold">Número</th>
              <th scope="col" className="pb-2 font-semibold">Marca</th>
              <th scope="col" className="pb-2 font-semibold">Resultado</th>
              <th scope="col" className="pb-2">
                <span className="sr-only">Acción</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-naranja-200">
            {TARJETAS_PRUEBA.map((tarjeta) => (
              <tr key={tarjeta.numero}>
                <td className="py-2 font-mono tabular-nums">{formatearNumeroTarjeta(tarjeta.numero)}</td>
                <td className="py-2">{tarjeta.marca}</td>
                <td className={`py-2 font-semibold ${tarjeta.resultado === "aprobada" ? "text-exito" : "text-peligro"}`}>
                  {tarjeta.resultado === "aprobada" ? "Aprobada" : "Rechazada"}
                </td>
                <td className="py-2 text-right">
                  <button
                    type="button"
                    onClick={() => usarTarjeta(tarjeta.numero)}
                    disabled={procesando}
                    aria-label={`Usar la tarjeta ${tarjeta.marca} ${tarjeta.resultado}`}
                    className="rounded-full px-3 py-1 font-semibold text-naranja-700 hover:bg-naranja-100"
                  >
                    Usar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <fieldset disabled={procesando} className="flex flex-col gap-4">
        <legend className="mb-2 font-titulo text-2xl font-semibold">Datos de la tarjeta</legend>
        <Campo nombre="numero" texto="Número de la tarjeta" error={errors.numero}>
          {(props) => (
            <input
              {...props}
              {...register("numero", {
                onChange: (evento) =>
                  setValue("numero", formatearNumeroTarjeta(evento.target.value)),
              })}
              inputMode="numeric"
              placeholder="0000 0000 0000 0000"
            />
          )}
        </Campo>
        <Campo nombre="nombre" texto="Nombre en la tarjeta" error={errors.nombre}>
          {(props) => <input {...props} {...register("nombre")} />}
        </Campo>
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo nombre="vencimiento" texto="Vencimiento" ayuda="MM/AA" error={errors.vencimiento}>
            {(props) => (
              <input
                {...props}
                {...register("vencimiento", {
                  onChange: (evento) =>
                    setValue("vencimiento", formatearVencimiento(evento.target.value)),
                })}
                inputMode="numeric"
                placeholder="MM/AA"
              />
            )}
          </Campo>
          <Campo nombre="cvc" texto="Código de seguridad" ayuda="3 o 4 dígitos" error={errors.cvc}>
            {(props) => <input {...props} {...register("cvc")} inputMode="numeric" maxLength={4} />}
          </Campo>
          <Campo nombre="cuotas" texto="Cuotas" error={errors.cuotas}>
            {(props) => (
              <select {...props} {...register("cuotas")}>
                {CUOTAS.map((cuota) => (
                  <option key={cuota} value={cuota}>
                    {cuota === "1" ? "1 (de contado)" : cuota}
                  </option>
                ))}
              </select>
            )}
          </Campo>
        </div>
      </fieldset>
    </form>
  );
}
