"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { CreditoFoto } from "@/componentes/ui/CreditoFoto";
import {
  IconoFlechaDerecha,
  IconoFlechaIzquierda,
  IconoPausa,
  IconoReproducir,
} from "@/componentes/ui/iconos";
import { botonPrimario } from "@/componentes/ui/clases";
import type { Foto } from "@/lib/fotos";

export interface Diapositiva {
  foto: Foto;
  titulo: string;
  texto: string;
  accion: { texto: string; href: string };
}

const INTERVALO_MS = 7000;
const DISTANCIA_DESLIZAR_PX = 50;

/** Lee `prefers-reduced-motion` sin provocar desajustes de hidratación. */
const consultaMovimiento = "(prefers-reduced-motion: reduce)";
function suscribirMovimiento(avisar: () => void) {
  const consulta = window.matchMedia(consultaMovimiento);
  consulta.addEventListener("change", avisar);
  return () => consulta.removeEventListener("change", avisar);
}
function usePrefiereMenosMovimiento() {
  return useSyncExternalStore(
    suscribirMovimiento,
    () => window.matchMedia(consultaMovimiento).matches,
    () => false,
  );
}

/**
 * Carrusel accesible (patrón WAI-ARIA «carousel»):
 * - Avanza solo cada 7 s, salvo que el usuario prefiera menos movimiento.
 * - Botón de pausa visible (WCAG 2.2.2) y pausa al pasar el ratón o enfocar.
 * - Diapositivas ocultas con `inert`: no se pueden enfocar ni las lee el lector.
 * - Se puede deslizar con el dedo.
 * - Solo descarga la foto visible; la siguiente, cuando la primera ya cargó.
 *   Así la primera foto no compite por la red (mejor LCP en celulares).
 */
export function SliderPacifico({ diapositivas }: { diapositivas: Diapositiva[] }) {
  const total = diapositivas.length;
  const [actual, setActual] = useState(0);
  // "auto" respeta la preferencia del sistema hasta que el usuario pulse pausar/reproducir.
  const [preferencia, setPreferencia] = useState<"auto" | "reproducir" | "pausar">("auto");
  const [pausaTemporal, setPausaTemporal] = useState(false);
  const menosMovimiento = usePrefiereMenosMovimiento();
  const inicioToque = useRef<number | null>(null);

  // Fotos que ya se pidieron (la lista solo crece, para no recargar al volver).
  const [vistas, setVistas] = useState<ReadonlySet<number>>(() => new Set([0]));
  const [primeraCargada, setPrimeraCargada] = useState(false);
  if (!vistas.has(actual)) setVistas(new Set([...vistas, actual]));
  const siguiente = (actual + 1) % total;
  const debeCargar = (indice: number) =>
    vistas.has(indice) || (primeraCargada && indice === siguiente);

  const reproduciendo =
    preferencia === "reproducir" || (preferencia === "auto" && !menosMovimiento);
  const avanzando = reproduciendo && !pausaTemporal;

  useEffect(() => {
    if (!avanzando) return;
    const temporizador = setTimeout(
      () => setActual((indice) => (indice + 1) % total),
      INTERVALO_MS,
    );
    return () => clearTimeout(temporizador);
  }, [actual, avanzando, total]);

  const ir = (indice: number) => setActual((indice + total) % total);

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Destacados de El Tío Borojó"
      className="relative overflow-hidden bg-borojo-950"
      onMouseEnter={() => setPausaTemporal(true)}
      onMouseLeave={() => setPausaTemporal(false)}
      onFocus={() => setPausaTemporal(true)}
      onBlur={(evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget)) setPausaTemporal(false);
      }}
      onPointerDown={(evento) => {
        inicioToque.current = evento.clientX;
      }}
      onPointerUp={(evento) => {
        if (inicioToque.current === null) return;
        const distancia = evento.clientX - inicioToque.current;
        inicioToque.current = null;
        if (Math.abs(distancia) > DISTANCIA_DESLIZAR_PX) ir(actual + (distancia < 0 ? 1 : -1));
      }}
    >
      <div
        className="relative h-112 sm:h-128 lg:h-144"
        // Mientras avanza solo no se anuncia cada cambio; en pausa, sí.
        aria-live={avanzando ? "off" : "polite"}
      >
        {diapositivas.map((diapositiva, indice) => {
          const visible = indice === actual;
          return (
            <div
              key={diapositiva.titulo}
              role="group"
              aria-roledescription="diapositiva"
              aria-label={`${indice + 1} de ${total}`}
              inert={!visible}
              className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${visible ? "opacity-100" : "opacity-0"}`}
            >
              {debeCargar(indice) && (
                <Image
                  src={diapositiva.foto.imagen}
                  alt={diapositiva.foto.alt}
                  fill
                  sizes="100vw"
                  placeholder="blur"
                  preload={indice === 0}
                  onLoad={indice === 0 ? () => setPrimeraCargada(true) : undefined}
                  className={`object-cover transition-transform duration-7000 ease-out motion-reduce:transition-none ${visible ? "scale-105" : "scale-100"}`}
                />
              )}
              <div className="absolute inset-0 bg-linear-to-r from-borojo-950/90 via-borojo-950/60 to-borojo-950/5" />

              <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 pb-16 sm:px-6">
                <p className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-naranja-500 px-3 py-1 text-sm font-bold text-borojo-950">
                  {diapositiva.foto.lugar}
                </p>
                <h2 className="max-w-2xl font-titulo text-4xl leading-tight font-semibold text-white sm:text-5xl lg:text-6xl">
                  {diapositiva.titulo}
                </h2>
                <p className="mt-4 max-w-xl text-lg text-naranja-100 sm:text-xl">
                  {diapositiva.texto}
                </p>
                <Link href={diapositiva.accion.href} className={`${botonPrimario} mt-8 w-fit px-7 py-3 text-lg`}>
                  {diapositiva.accion.texto}
                </Link>
              </div>

              {/* En celular va arriba: abajo lo tapan los controles del slider. */}
              <CreditoFoto foto={diapositiva.foto} className="absolute top-4 right-4 sm:top-auto sm:bottom-4" />
            </div>
          );
        })}
      </div>

      {/* Controles: pausa, anterior, puntos, siguiente */}
      <div className="absolute inset-x-0 bottom-0">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 pb-4 sm:px-6">
          <BotonControl
            etiqueta={reproduciendo ? "Pausar el carrusel" : "Reproducir el carrusel"}
            onClick={() => setPreferencia(reproduciendo ? "pausar" : "reproducir")}
          >
            {reproduciendo ? <IconoPausa className="size-5" /> : <IconoReproducir className="size-5" />}
          </BotonControl>
          <BotonControl etiqueta="Diapositiva anterior" onClick={() => ir(actual - 1)}>
            <IconoFlechaIzquierda className="size-5" />
          </BotonControl>

          <ul className="flex items-center">
            {diapositivas.map((diapositiva, indice) => (
              <li key={diapositiva.titulo}>
                <button
                  type="button"
                  aria-label={`Ir a la diapositiva ${indice + 1}: ${diapositiva.titulo}`}
                  aria-current={indice === actual ? "true" : undefined}
                  onClick={() => ir(indice)}
                  className="group flex h-11 min-w-7 items-center justify-center px-1.5"
                >
                  <span
                    className={`block h-2 rounded-full transition-all motion-reduce:transition-none ${indice === actual ? "w-8 bg-naranja-500" : "w-2 bg-white/70 group-hover:bg-white"}`}
                  />
                </button>
              </li>
            ))}
          </ul>

          <BotonControl etiqueta="Diapositiva siguiente" onClick={() => ir(actual + 1)}>
            <IconoFlechaDerecha className="size-5" />
          </BotonControl>
        </div>
      </div>
    </section>
  );
}

function BotonControl({
  etiqueta,
  onClick,
  children,
}: {
  etiqueta: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex size-11 items-center justify-center rounded-full bg-white/90 text-borojo-900 shadow hover:bg-white"
    >
      {children}
      <span className="sr-only">{etiqueta}</span>
    </button>
  );
}
