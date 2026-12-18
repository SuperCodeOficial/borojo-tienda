import type { Metadata } from "next";
import { PasosPedido } from "@/componentes/pedido/PasosPedido";
import { RevisionPedido } from "@/componentes/pedido/RevisionPedido";

export const metadata: Metadata = {
  title: "Revisa tu pedido",
};

export default function PaginaRevision() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <PasosPedido actual="revision" />
      <h1 className="mb-8 font-titulo text-4xl font-semibold">Revisa tu pedido</h1>
      <RevisionPedido />
    </div>
  );
}
