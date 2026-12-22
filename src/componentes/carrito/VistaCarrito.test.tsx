import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { useCarrito } from "@/lib/carrito/tienda";
import { prepararCarrito } from "@/pruebas/carrito";
import { crearItem } from "@/pruebas/fabricas";
import { VistaCarrito } from "./VistaCarrito";

const pulpa = crearItem({ id: 1, nombre: "Pulpa PRUEBA", precio: 20_000, cantidad: 2 });
const cocadas = crearItem({ id: 2, nombre: "Cocadas PRUEBA", precio: 5_000, cantidad: 1 });

beforeEach(async () => {
  await prepararCarrito([pulpa, cocadas]);
});

const nombres = () =>
  within(screen.getByRole("list", { name: "Productos en el carrito" }))
    .getAllByRole("heading")
    .map((titulo) => titulo.textContent);

describe("VistaCarrito", () => {
  it("lista los productos", () => {
    render(<VistaCarrito />);
    expect(nombres()).toEqual(["Pulpa PRUEBA", "Cocadas PRUEBA"]);
  });

  it("eliminar se puede deshacer y el producto vuelve a su lugar", async () => {
    render(<VistaCarrito />);
    await userEvent.click(screen.getByRole("button", { name: "Eliminar Pulpa PRUEBA" }));

    expect(nombres()).toEqual(["Cocadas PRUEBA"]);
    expect(screen.getByText(/quitaste/i)).toHaveTextContent("Quitaste Pulpa PRUEBA del carrito.");

    await userEvent.click(screen.getByRole("button", { name: "Deshacer" }));
    expect(nombres()).toEqual(["Pulpa PRUEBA", "Cocadas PRUEBA"]);
  });

  it("vaciar pide confirmación y Cancelar no borra nada", async () => {
    render(<VistaCarrito />);
    await userEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));
    const confirmar = screen.getByRole("group", { name: "Confirmar vaciar carrito" });
    expect(within(confirmar).getByRole("button", { name: "Cancelar" })).toHaveFocus();

    await userEvent.click(within(confirmar).getByRole("button", { name: "Cancelar" }));
    expect(useCarrito.getState().items).toHaveLength(2);

    await userEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));
    await userEvent.click(screen.getByRole("button", { name: "Sí, vaciar" }));
    expect(screen.getByRole("heading", { name: "Tu carrito está vacío" })).toBeInTheDocument();
  });

  it("muestra el estado vacío con enlaces al catálogo", async () => {
    await prepararCarrito([]);
    render(<VistaCarrito />);
    expect(screen.getByRole("link", { name: "Ver el catálogo" })).toHaveAttribute("href", "/productos");
  });
});
