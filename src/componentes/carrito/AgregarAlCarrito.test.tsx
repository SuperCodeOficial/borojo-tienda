import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { aProductoCarrito } from "@/lib/carrito/calculos";
import { useCarrito } from "@/lib/carrito/tienda";
import { prepararCarrito } from "@/pruebas/carrito";
import { crearItem, crearProducto } from "@/pruebas/fabricas";
import { AgregarAlCarrito } from "./AgregarAlCarrito";
import { BotonAgregarRapido } from "./BotonAgregarRapido";

const pulpa = aProductoCarrito(crearProducto({ id: 1, nombre: "Pulpa PRUEBA", stock: 4 }));

beforeEach(async () => {
  await prepararCarrito();
});

describe("AgregarAlCarrito", () => {
  it("agrega la cantidad elegida y lo anuncia", async () => {
    render(<AgregarAlCarrito producto={pulpa} />);
    await userEvent.click(screen.getByRole("button", { name: "Agregar una unidad" }));
    await userEvent.click(screen.getByRole("button", { name: /agregar al carrito/i }));

    expect(useCarrito.getState().items).toMatchObject([{ id: 1, cantidad: 2 }]);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Agregaste 2 unidades de Pulpa PRUEBA al carrito.",
    );
    expect(screen.getByRole("link", { name: "Ver carrito" })).toHaveAttribute("href", "/carrito");
  });

  it("no deja pasar del stock y avisa cuando ya está el máximo", async () => {
    await prepararCarrito([crearItem({ ...pulpa, cantidad: 4 })]);
    render(<AgregarAlCarrito producto={pulpa} />);
    expect(screen.getByRole("button", { name: /agregar al carrito/i })).toBeDisabled();
    expect(screen.getByText(/ya tienes en el carrito el máximo disponible/i)).toBeInTheDocument();
  });

  it("muestra «agotado» si no hay existencias", () => {
    render(<AgregarAlCarrito producto={{ ...pulpa, stock: 0 }} />);
    expect(screen.getByText(/está agotado/i)).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

describe("BotonAgregarRapido", () => {
  it("suma una unidad y cambia el texto a «Agregado»", async () => {
    render(<BotonAgregarRapido producto={pulpa} />);
    const boton = screen.getByRole("button", { name: "Agregar Pulpa PRUEBA al carrito" });
    await userEvent.click(boton);
    expect(boton).toHaveTextContent("Agregado");
    expect(useCarrito.getState().items[0].cantidad).toBe(1);
  });

  it("se desactiva con el máximo en el carrito", async () => {
    await prepararCarrito([crearItem({ ...pulpa, cantidad: 4 })]);
    render(<BotonAgregarRapido producto={pulpa} />);
    expect(screen.getByRole("button")).toHaveTextContent("Máximo en el carrito");
    expect(screen.getByRole("button")).toBeDisabled();
  });
});
