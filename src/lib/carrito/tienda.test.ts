import { beforeEach, describe, expect, it } from "vitest";
import { crearItem, crearProducto } from "@/pruebas/fabricas";
import { aProductoCarrito } from "./calculos";
import { CLAVE_CARRITO, useCarrito } from "./tienda";

const carrito = () => useCarrito.getState();
const pulpa = aProductoCarrito(crearProducto({ id: 1, stock: 20 }));
const caimito = aProductoCarrito(crearProducto({ id: 2, stock: 3 }));

beforeEach(() => {
  useCarrito.setState({ items: [] });
});

describe("useCarrito", () => {
  it("agrega productos y suma unidades si ya estaban", () => {
    expect(carrito().agregar(pulpa, 2)).toBe(2);
    expect(carrito().agregar(pulpa)).toBe(1);
    expect(carrito().items).toMatchObject([{ id: 1, cantidad: 3 }]);
  });

  it("no pasa del stock y dice cuántas agregó de verdad", () => {
    expect(carrito().agregar(caimito, 2)).toBe(2);
    expect(carrito().agregar(caimito, 5)).toBe(1);
    expect(carrito().agregar(caimito)).toBe(0);
    expect(carrito().items[0].cantidad).toBe(3);
  });

  it("cambiarCantidad respeta los límites", () => {
    carrito().agregar(pulpa);
    carrito().cambiarCantidad(1, 99);
    expect(carrito().items[0].cantidad).toBe(10);
    carrito().cambiarCantidad(1, 0);
    expect(carrito().items[0].cantidad).toBe(1);
  });

  it("quitar y restaurar devuelve el producto a su posición", () => {
    carrito().agregar(pulpa);
    carrito().agregar(caimito);
    const [primero] = carrito().items;
    carrito().quitar(1);
    expect(carrito().items.map((i) => i.id)).toEqual([2]);
    carrito().restaurar(primero, 0);
    expect(carrito().items.map((i) => i.id)).toEqual([1, 2]);
    // Restaurar dos veces no lo duplica.
    carrito().restaurar(primero, 0);
    expect(carrito().items).toHaveLength(2);
  });

  it("vaciar deja el carrito sin productos", () => {
    carrito().agregar(pulpa);
    carrito().vaciar();
    expect(carrito().items).toEqual([]);
  });

  it("se guarda en localStorage", () => {
    carrito().agregar(pulpa, 2);
    const guardado = JSON.parse(localStorage.getItem(CLAVE_CARRITO) ?? "{}");
    expect(guardado.state.items).toMatchObject([{ id: 1, cantidad: 2 }]);
  });

  it("al rehidratar ignora datos guardados inválidos", async () => {
    localStorage.setItem(
      CLAVE_CARRITO,
      JSON.stringify({ state: { items: [{ id: "x", cantidad: 999 }] }, version: 1 }),
    );
    await useCarrito.persist.rehydrate();
    expect(carrito().items).toEqual([]);
  });

  it("al rehidratar carga los datos válidos", async () => {
    const item = crearItem({ id: 5, cantidad: 4 });
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify({ state: { items: [item] }, version: 1 }));
    await useCarrito.persist.rehydrate();
    expect(carrito().items).toEqual([item]);
  });
});
