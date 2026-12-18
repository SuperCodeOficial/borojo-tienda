import type { Metadata } from "next";
import { ConfirmacionPedido } from "@/componentes/pedido/ConfirmacionPedido";

export const metadata: Metadata = {
  title: "Pedido confirmado",
  robots: { index: false },
};

/** El pedido se lee del navegador; la página es un cascarón estático. */
export default function PaginaConfirmacion() {
  return (
    <div className="px-4 py-10 sm:px-6">
      <ConfirmacionPedido />
    </div>
  );
}
