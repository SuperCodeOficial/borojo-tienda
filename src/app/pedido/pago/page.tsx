import type { Metadata } from "next";
import { PasoPago } from "@/componentes/pedido/PasoPago";
import { PasosPedido } from "@/componentes/pedido/PasosPedido";

export const metadata: Metadata = {
  title: "Pago",
};

export default function PaginaPago() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PasosPedido actual="pago" />
      <h1 className="mb-8 font-titulo text-4xl font-semibold">Pago</h1>
      <PasoPago />
    </div>
  );
}
