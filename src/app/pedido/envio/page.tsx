import type { Metadata } from "next";
import { PasoEnvio } from "@/componentes/pedido/FormularioEnvio";
import { PasosPedido } from "@/componentes/pedido/PasosPedido";

export const metadata: Metadata = {
  title: "Datos de envío",
};

export default function PaginaEnvio() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PasosPedido actual="envio" />
      <h1 className="mb-8 font-titulo text-4xl font-semibold">Datos de envío</h1>
      <PasoEnvio />
    </div>
  );
}
