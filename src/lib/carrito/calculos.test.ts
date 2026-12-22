import { describe, expect, it } from "vitest";
import { crearItem, crearProducto } from "@/pruebas/fabricas";
import {
  aProductoCarrito,
  calcularAhorro,
  calcularTotales,
  costoEnvio,
  faltaParaEnvioGratis,
  limitarCantidad,
  MAXIMO_POR_PRODUCTO,
  maximoPermitido,
} from "./calculos";

describe("cantidades", () => {
  it("el máximo es el menor entre el stock y el tope por producto", () => {
    expect(maximoPermitido(3)).toBe(3);
    expect(maximoPermitido(500)).toBe(MAXIMO_POR_PRODUCTO);
    expect(maximoPermitido(0)).toBe(0);
  });

  it("limitarCantidad lleva cualquier valor al rango válido", () => {
    expect(limitarCantidad(50, 20)).toBe(10);
    expect(limitarCantidad(5, 3)).toBe(3);
    expect(limitarCantidad(0, 20)).toBe(1);
    expect(limitarCantidad(-4, 20)).toBe(1);
    expect(limitarCantidad(2.7, 20)).toBe(2);
    expect(limitarCantidad(Number.NaN, 20)).toBe(1);
    expect(limitarCantidad(3, 0)).toBe(0);
  });
});

describe("aProductoCarrito", () => {
  it("guarda solo los datos que necesita el carrito", () => {
    const producto = crearProducto({ id: 7, etiquetas: ["x"] });
    expect(Object.keys(aProductoCarrito(producto)).sort()).toEqual(
      ["descuento", "id", "imagen", "nombre", "precio", "presentacion", "slug", "stock"],
    );
  });
});

describe("envío", () => {
  it("el estándar es gratis desde 150.000 y el exprés nunca", () => {
    expect(costoEnvio(149_999, "estandar")).toBe(12_000);
    expect(costoEnvio(150_000, "estandar")).toBe(0);
    expect(costoEnvio(500_000, "express")).toBe(18_000);
  });

  it("un carrito vacío no paga envío", () => {
    expect(costoEnvio(0, "express")).toBe(0);
  });

  it("calcula cuánto falta para el envío gratis", () => {
    expect(faltaParaEnvioGratis(120_000)).toBe(30_000);
    expect(faltaParaEnvioGratis(200_000)).toBe(0);
  });
});

describe("calcularTotales", () => {
  const items = [
    crearItem({ precio: 17_000, descuento: 15, cantidad: 2 }), // antes 20.000 → ahorra 6.000
    crearItem({ precio: 9_900, cantidad: 3 }),
  ];

  it("suma unidades, subtotal, ahorro y envío", () => {
    expect(calcularTotales(items, "estandar")).toEqual({
      unidades: 5,
      subtotal: 63_700,
      ahorro: 6_000,
      envio: 12_000,
      total: 75_700,
    });
  });

  it("el ahorro no cuenta productos sin descuento", () => {
    expect(calcularAhorro([crearItem({ precio: 5_000, cantidad: 4 })])).toBe(0);
  });

  it("con envío gratis el total es el subtotal", () => {
    const grande = [crearItem({ precio: 50_000, cantidad: 3 })];
    expect(calcularTotales(grande, "estandar")).toMatchObject({ envio: 0, total: 150_000 });
  });
});
