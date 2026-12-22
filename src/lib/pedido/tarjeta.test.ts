import { describe, expect, it } from "vitest";
import {
  buscarTarjetaPrueba,
  formatearNumeroTarjeta,
  formatearVencimiento,
  resultadoPorUltimos4,
  vencimientoValido,
} from "./tarjeta";

describe("formatos mientras se escribe", () => {
  it("agrupa el número de 4 en 4 y corta en 16 dígitos", () => {
    expect(formatearNumeroTarjeta("4242424242424242999")).toBe("4242 4242 4242 4242");
    expect(formatearNumeroTarjeta("42-42 4")).toBe("4242 4");
  });

  it("inserta la barra del vencimiento", () => {
    expect(formatearVencimiento("1")).toBe("1");
    expect(formatearVencimiento("12")).toBe("12");
    expect(formatearVencimiento("1230")).toBe("12/30");
    expect(formatearVencimiento("12/305")).toBe("12/30");
  });
});

describe("tarjetas de prueba", () => {
  it("reconoce solo las tarjetas de la lista, con o sin espacios", () => {
    expect(buscarTarjetaPrueba("4242 4242 4242 4242")?.marca).toBe("Visa");
    expect(buscarTarjetaPrueba("4111111111111111")).toBeUndefined();
  });

  it("el servidor decide con los últimos 4 dígitos", () => {
    expect(resultadoPorUltimos4("4242")).toBe("aprobada");
    expect(resultadoPorUltimos4("4444")).toBe("aprobada");
    expect(resultadoPorUltimos4("0002")).toBe("rechazada");
    expect(resultadoPorUltimos4("1111")).toBeNull();
  });
});

describe("vencimientoValido", () => {
  const hoy = new Date(2026, 11, 21); // 21 de diciembre de 2026

  it("acepta el mes actual y los futuros", () => {
    expect(vencimientoValido("12/26", hoy)).toBe(true);
    expect(vencimientoValido("01/27", hoy)).toBe(true);
  });

  it("rechaza tarjetas vencidas y formatos inválidos", () => {
    expect(vencimientoValido("11/26", hoy)).toBe(false);
    expect(vencimientoValido("13/30", hoy)).toBe(false);
    expect(vencimientoValido("1/30", hoy)).toBe(false);
    expect(vencimientoValido("", hoy)).toBe(false);
  });
});
