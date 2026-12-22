import { Suspense } from "react";
import { ErrorCatalogo } from "@/componentes/catalogo/ErrorCatalogo";
import { FranjaBeneficios } from "@/componentes/inicio/FranjaBeneficios";
import { SeccionesCargando } from "@/componentes/inicio/SeccionesCargando";
import { SeccionesTienda } from "@/componentes/inicio/SeccionesTienda";
import { SliderPacifico, type Diapositiva } from "@/componentes/inicio/SliderPacifico";
import { crearUrlCatalogo } from "@/lib/catalogo/parametros";
import { ENVIO_GRATIS_DESDE, formatearPrecio } from "@/lib/formato";
import { FOTOS } from "@/lib/fotos";
import { NOMBRE_TIENDA } from "@/lib/marca";

const DIAPOSITIVAS: Diapositiva[] = [
  {
    foto: FOTOS.quibdo,
    titulo: "Lo bueno, con sabor a Pacífico",
    texto: "Borojó, frutas y productos naturales del Chocó, de Quibdó para toda Colombia.",
    accion: { texto: "Explorar la tienda", href: "/productos" },
  },
  {
    foto: FOTOS.playaJuna,
    titulo: "Ofertas que refrescan",
    texto: "Hasta 25 % de descuento en pulpas, dulces y cosmética natural.",
    accion: { texto: "Ver ofertas", href: crearUrlCatalogo({ orden: "descuento" }) },
  },
  {
    foto: FOTOS.rioAtrato,
    titulo: "Pulpas y jugos del Atrato",
    texto: `Borojó, chontaduro, arazá y naidí, con envío gratis desde ${formatearPrecio(ENVIO_GRATIS_DESDE)}.`,
    accion: {
      texto: "Ver pulpas y jugos",
      href: crearUrlCatalogo({ categoria: "pulpas-y-jugos" }),
    },
  },
  {
    foto: FOTOS.utria,
    titulo: "Cuidado natural para tu piel",
    texto: "Jabones, aceites y cremas artesanales con coco, cacao y miel de la selva.",
    accion: {
      texto: "Ver cosmética natural",
      href: crearUrlCatalogo({ categoria: "cosmetica-natural" }),
    },
  },
];

export default function Inicio() {
  return (
    <>
      <h1 className="sr-only">{NOMBRE_TIENDA}, tienda en línea con sabor a Pacífico</h1>
      <SliderPacifico diapositivas={DIAPOSITIVAS} />
      <FranjaBeneficios />
      <ErrorCatalogo>
        <Suspense fallback={<SeccionesCargando />}>
          <SeccionesTienda />
        </Suspense>
      </ErrorCatalogo>
    </>
  );
}
