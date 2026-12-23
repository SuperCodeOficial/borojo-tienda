import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useEnvio } from "@/lib/pedido/envio";
import { prepararCarrito } from "@/pruebas/carrito";
import { crearItem } from "@/pruebas/fabricas";
import { PasoEnvio } from "./FormularioEnvio";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, replace: vi.fn(), prefetch: vi.fn() }),
}));

beforeEach(async () => {
  push.mockClear();
  await prepararCarrito([crearItem({ precio: 30_000, cantidad: 1 })]);
});

describe("PasoEnvio", () => {
  it("al enviar vacío marca los campos obligatorios", async () => {
    render(<PasoEnvio />);
    await userEvent.click(screen.getByRole("button", { name: "Guardar y revisar el pedido" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Revisa los 6 campos marcados");
    expect(screen.getByLabelText("Nombre y apellido")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText("Nombre y apellido")).toHaveAccessibleDescription(/escribe tu nombre/i);
    expect(push).not.toHaveBeenCalled();
  });

  it("con datos válidos guarda el envío y pasa a la revisión", async () => {
    render(<PasoEnvio />);
    await userEvent.type(screen.getByLabelText("Nombre y apellido"), "Cliente PRUEBA");
    await userEvent.type(screen.getByLabelText(/^Celular/), "3001234567");
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "prueba@ejemplo.com");
    await userEvent.selectOptions(screen.getByLabelText("Departamento"), "Chocó");
    await userEvent.type(screen.getByLabelText("Ciudad o municipio"), "Quibdó");
    await userEvent.type(screen.getByLabelText(/^Dirección/), "Carrera 1 # 2-3 PRUEBA");
    await userEvent.click(screen.getByRole("button", { name: "Guardar y revisar el pedido" }));

    expect(push).toHaveBeenCalledWith("/pedido/revision");
    expect(useEnvio.getState().datos).toMatchObject({ departamento: "Chocó", metodo: "estandar" });
  });

  it("sin productos muestra el carrito vacío en lugar del formulario", async () => {
    await prepararCarrito([]);
    render(<PasoEnvio />);
    expect(screen.getByRole("heading", { name: "Tu carrito está vacío" })).toBeInTheDocument();
    expect(screen.queryByRole("form")).not.toBeInTheDocument();
  });
});
