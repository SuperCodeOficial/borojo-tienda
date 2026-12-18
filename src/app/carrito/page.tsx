import type { Metadata } from "next";
import { VistaCarrito } from "@/componentes/carrito/VistaCarrito";
import { PasosPedido } from "@/componentes/pedido/PasosPedido";

export const metadata: Metadata = {
  title: "Carrito",
};

/** El carrito vive en el navegador (localStorage): la página es un cascarón estático. */
export default function Carrito() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PasosPedido actual="carrito" />
      <h1 className="mb-8 font-titulo text-4xl font-semibold">Tu carrito</h1>
      <VistaCarrito />
    </div>
  );
}
