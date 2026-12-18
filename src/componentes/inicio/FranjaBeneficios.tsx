import { IconoCamion, IconoDevolucion, IconoEscudo, IconoHoja } from "@/componentes/ui/iconos";
import { ENVIO_GRATIS_DESDE, formatearPrecio } from "@/lib/formato";

const BENEFICIOS = [
  { Icono: IconoCamion, titulo: "Envío gratis", texto: `En compras desde ${formatearPrecio(ENVIO_GRATIS_DESDE)}` },
  { Icono: IconoDevolucion, titulo: "Devoluciones fáciles", texto: "Tienes 30 días para cambiar" },
  { Icono: IconoEscudo, titulo: "Pago protegido", texto: "Pago simulado: es una demo" },
  { Icono: IconoHoja, titulo: "Hecho con raíz", texto: "Inspirado en el Chocó" },
];

export function FranjaBeneficios() {
  return (
    <section aria-label="Beneficios" className="border-b border-naranja-200 bg-superficie">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-6 px-4 py-6 sm:px-6 lg:grid-cols-4">
        {BENEFICIOS.map(({ Icono, titulo, texto }) => (
          <li key={titulo} className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-naranja-100 text-naranja-700">
              <Icono />
            </span>
            <span>
              <span className="block font-bold">{titulo}</span>
              <span className="block text-sm text-borojo-600">{texto}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
