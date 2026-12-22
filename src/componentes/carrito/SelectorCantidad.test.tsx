import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SelectorCantidad } from "./SelectorCantidad";

function dibujar(valor: number, maximo = 5) {
  const onCambiar = vi.fn();
  render(
    <SelectorCantidad id="cantidad" etiqueta="Cantidad de Pulpa" valor={valor} maximo={maximo} onCambiar={onCambiar} />,
  );
  return { onCambiar, campo: screen.getByLabelText("Cantidad") };
}

describe("SelectorCantidad", () => {
  it("es un grupo con nombre accesible", () => {
    dibujar(1);
    expect(screen.getByRole("group", { name: "Cantidad de Pulpa" })).toBeInTheDocument();
  });

  it("los botones suman y restan una unidad", async () => {
    const { onCambiar } = dibujar(3);
    await userEvent.click(screen.getByRole("button", { name: "Agregar una unidad" }));
    expect(onCambiar).toHaveBeenLastCalledWith(4);
    await userEvent.click(screen.getByRole("button", { name: "Quitar una unidad" }));
    expect(onCambiar).toHaveBeenLastCalledWith(2);
  });

  it("desactiva − en 1 y + en el máximo", () => {
    dibujar(1, 1);
    expect(screen.getByRole("button", { name: "Quitar una unidad" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Agregar una unidad" })).toBeDisabled();
  });

  it("lo escrito se ajusta al máximo al presionar Enter", async () => {
    const { onCambiar, campo } = dibujar(2);
    await userEvent.clear(campo);
    await userEvent.type(campo, "50{Enter}");
    expect(onCambiar).toHaveBeenCalledWith(5);
    expect(campo).toHaveValue(5);
  });

  it("si se borra el número, al salir vuelve al valor anterior", async () => {
    const { onCambiar, campo } = dibujar(2);
    await userEvent.clear(campo);
    await userEvent.tab();
    expect(campo).toHaveValue(2);
    expect(onCambiar).not.toHaveBeenCalled();
  });
});
