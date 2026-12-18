"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, type ReactNode } from "react";
import { useForm, useWatch, type FieldError } from "react-hook-form";
import { botonPrimario, campo, etiqueta } from "@/componentes/ui/clases";
import { EstadoVacio } from "@/componentes/ui/EstadoVacio";
import {
  calcularSubtotal,
  calcularTotales,
  costoEnvio,
  METODOS_ENVIO,
  type MetodoEnvio,
} from "@/lib/carrito/calculos";
import { useCarrito, useCarritoListo } from "@/lib/carrito/tienda";
import { RUTA_CATALOGO } from "@/lib/catalogo/parametros";
import { formatearPrecio } from "@/lib/formato";
import { DEPARTAMENTOS, esquemaEnvio, useEnvio, useEnvioListo, type DatosEnvio } from "@/lib/pedido/envio";
import { ResumenPedido } from "./ResumenPedido";

/**
 * Paso «Envío». Espera a que carrito y datos guardados se carguen del
 * navegador y luego monta el formulario con esos valores iniciales.
 */
export function PasoEnvio() {
  const carritoListo = useCarritoListo();
  const envioListo = useEnvioListo();
  const items = useCarrito((estado) => estado.items);
  const guardados = useEnvio((estado) => estado.datos);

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
      >
        <p>Agrega productos antes de escribir los datos de envío.</p>
      </EstadoVacio>
    );
  }

  return <FormularioEnvio guardados={guardados} />;
}

const VACIO: Partial<DatosEnvio> = {
  nombre: "",
  celular: "",
  correo: "",
  ciudad: "",
  direccion: "",
  barrio: "",
  indicaciones: "",
  metodo: "estandar",
};

function FormularioEnvio({ guardados }: { guardados: DatosEnvio | null }) {
  const router = useRouter();
  const items = useCarrito((estado) => estado.items);
  const guardar = useEnvio((estado) => estado.guardar);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DatosEnvio>({
    resolver: zodResolver(esquemaEnvio),
    defaultValues: guardados ?? VACIO,
    mode: "onTouched",
  });

  const metodo = (useWatch({ control, name: "metodo" }) ?? "estandar") as MetodoEnvio;
  const subtotal = calcularSubtotal(items);
  const totales = calcularTotales(items, metodo);

  function alEnviar(datos: DatosEnvio) {
    guardar(datos);
    router.push("/pedido/revision");
  }

  const numeroErrores = Object.keys(errors).length;

  return (
    <form
      onSubmit={handleSubmit(alEnviar)}
      noValidate
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start"
    >
      <div className="flex flex-col gap-8">
        <p className="rounded-2xl border border-naranja-200 bg-naranja-100/60 px-4 py-3 text-sm">
          <strong>Es una demo:</strong> usa datos de prueba. Lo que escribas se guarda solo en
          este navegador para que puedas editarlo, y no se envía a ningún lado.
        </p>

        {numeroErrores > 0 && (
          <p role="alert" className="rounded-2xl border border-peligro/40 bg-peligro/5 px-4 py-3 font-semibold text-peligro">
            Revisa {numeroErrores === 1 ? "el campo marcado" : `los ${numeroErrores} campos marcados`}{" "}
            para continuar.
          </p>
        )}

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 font-titulo text-2xl font-semibold">¿Quién recibe?</legend>
          <Campo nombre="nombre" texto="Nombre y apellido" error={errors.nombre}>
            {(props) => <input {...props} {...register("nombre")} autoComplete="name" />}
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo nombre="celular" texto="Celular" ayuda="10 dígitos, ej.: 300 123 4567" error={errors.celular}>
              {(props) => (
                <input {...props} {...register("celular")} type="tel" inputMode="tel" autoComplete="tel-national" />
              )}
            </Campo>
            <Campo nombre="correo" texto="Correo electrónico" error={errors.correo}>
              {(props) => <input {...props} {...register("correo")} type="email" autoComplete="email" />}
            </Campo>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="mb-2 font-titulo text-2xl font-semibold">¿A dónde lo enviamos?</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo nombre="departamento" texto="Departamento" error={errors.departamento}>
              {(props) => (
                <select {...props} {...register("departamento")} autoComplete="address-level1" defaultValue={guardados?.departamento ?? ""}>
                  <option value="" disabled>
                    Elige un departamento
                  </option>
                  {DEPARTAMENTOS.map((departamento) => (
                    <option key={departamento} value={departamento}>
                      {departamento}
                    </option>
                  ))}
                </select>
              )}
            </Campo>
            <Campo nombre="ciudad" texto="Ciudad o municipio" error={errors.ciudad}>
              {(props) => <input {...props} {...register("ciudad")} autoComplete="address-level2" />}
            </Campo>
          </div>
          <Campo nombre="direccion" texto="Dirección" ayuda="Ej.: Carrera 4 # 25-30, apto 201" error={errors.direccion}>
            {(props) => <input {...props} {...register("direccion")} autoComplete="street-address" />}
          </Campo>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo nombre="barrio" texto="Barrio" opcional error={errors.barrio}>
              {(props) => <input {...props} {...register("barrio")} />}
            </Campo>
          </div>
          <Campo
            nombre="indicaciones"
            texto="Indicaciones para la entrega"
            ayuda="Ej.: casa de rejas verdes, timbrar dos veces"
            opcional
            error={errors.indicaciones}
          >
            {(props) => <textarea {...props} {...register("indicaciones")} rows={3} />}
          </Campo>
        </fieldset>

        <fieldset aria-describedby={errors.metodo ? "error-metodo" : undefined}>
          <legend className="mb-4 font-titulo text-2xl font-semibold">Método de envío</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {(Object.keys(METODOS_ENVIO) as MetodoEnvio[]).map((clave) => {
              const opcion = METODOS_ENVIO[clave];
              const costo = costoEnvio(subtotal, clave);
              return (
                <label
                  key={clave}
                  className="flex cursor-pointer gap-3 rounded-2xl border-2 border-naranja-200 bg-superficie p-4 has-checked:border-naranja-700 has-checked:bg-naranja-100/50 has-focus-visible:ring-2 has-focus-visible:ring-naranja-700"
                >
                  <input type="radio" value={clave} {...register("metodo")} className="mt-1 size-4 accent-naranja-700" />
                  <span className="flex flex-col gap-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-2 font-semibold">
                      {opcion.nombre}
                      <span className="tabular-nums">{costo === 0 ? "Gratis" : formatearPrecio(costo)}</span>
                    </span>
                    <span className="text-sm text-borojo-600">{opcion.plazo}</span>
                  </span>
                </label>
              );
            })}
          </div>
          {errors.metodo && (
            <p id="error-metodo" className="mt-2 text-sm font-semibold text-peligro">
              {errors.metodo.message}
            </p>
          )}
        </fieldset>
      </div>

      <ResumenPedido totales={totales} metodo={metodo}>
        <button type="submit" disabled={isSubmitting} className={`${botonPrimario} w-full py-3`}>
          Guardar y revisar el pedido
        </button>
        <Link href="/carrito" className="text-center text-sm font-semibold text-naranja-700 hover:underline">
          ← Volver al carrito
        </Link>
      </ResumenPedido>
    </form>
  );
}

interface PropsControl {
  id: string;
  className: string;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

/** Etiqueta + control + ayuda + error, con los atributos de accesibilidad conectados. */
function Campo({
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
