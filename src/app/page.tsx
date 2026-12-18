import { Suspense } from "react";
import { ErrorCatalogo } from "@/componentes/catalogo/ErrorCatalogo";
import { FranjaBeneficios } from "@/componentes/inicio/FranjaBeneficios";
import { SeccionesCargando } from "@/componentes/inicio/SeccionesCargando";
import { SeccionesTienda } from "@/componentes/inicio/SeccionesTienda";
import { SliderPacifico, type Diapositiva } from "@/componentes/inicio/SliderPacifico";
import { crearUrlCatalogo } from "@/lib/catalogo/parametros";
import { FOTOS } from "@/lib/fotos";

const DIAPOSITIVAS: Diapositiva[] = [
  {
    foto: FOTOS.quibdo,
    titulo: "Lo bueno, con sabor a Pacífico",
    texto: "Mercado, belleza, hogar y tecnología desde Quibdó para toda Colombia.",
    accion: { texto: "Explorar la tienda", href: "/productos" },
  },
  {
    foto: FOTOS.playaJuna,
    titulo: "Ofertas que refrescan",
    texto: "Hasta 20 % de descuento en productos seleccionados esta semana.",
    accion: { texto: "Ver ofertas", href: crearUrlCatalogo({ orden: "descuento" }) },
  },
  {
    foto: FOTOS.rioAtrato,
    titulo: "Tu mercado, sin salir de casa",
    texto: "Frutas, despensa y lo de todos los días, con envío gratis desde US$ 50.",
    accion: { texto: "Ir al mercado", href: crearUrlCatalogo({ categoria: "groceries" }) },
  },
  {
    foto: FOTOS.utria,
    titulo: "Cuidado natural para tu piel",
    texto: "Belleza y cuidado personal con la frescura del manglar.",
    accion: { texto: "Ver belleza", href: crearUrlCatalogo({ categoria: "skin-care" }) },
  },
];

export default function Inicio() {
  return (
    <>
      <h1 className="sr-only">Borojó, tienda en línea con sabor a Pacífico</h1>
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
