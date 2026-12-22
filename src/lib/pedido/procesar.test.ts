import { describe, expect, it } from "vitest";
import { crearProducto, crearSolicitud } from "@/pruebas/fabricas";
import { esquemaPedido } from "./esquemas";
import { crearNumeroPedido, procesarPedido } from "./procesar";

const pulpa = crearProducto({ id: 1, nombre: "Pulpa PRUEBA", precio: 26_900, descuento: 10 });
const agotado = crearProducto({ id: 2, nombre: "Avena PRUEBA", stock: 0 });
const escaso = crearProducto({ id: 3, nombre: "Caimito PRUEBA", stock: 3, precio: 9_000 });
const catalogo = [pulpa, agotado, escaso];

const opciones = { fecha: new Date("2026-12-21T15:00:00Z"), numero: "TB-20261221-ABC123" };

describe("procesarPedido", () => {
  it("aprueba con tarjeta de prueba y recalcula los totales en el servidor", () => {
    const resultado = procesarPedido(
      crearSolicitud([{ id: 1, cantidad: 2, precio: 26_900 }], {
        metodo: "tarjeta",
        ultimos4: "4444",
        cuotas: 3,
      }),
      catalogo,
      opciones,
    );

    expect(resultado.ok).toBe(true);
    if (!resultado.ok) return;
    const { pedido } = resultado;
    expect(pedido.numero).toBe(opciones.numero);
    expect(pedido.totales).toMatchObject({ unidades: 2, subtotal: 53_800, envio: 12_000, total: 65_800 });
    expect(pedido.pago.descripcion).toBe("Tarjeta de prueba terminada en 4444 · 3 cuotas");
    // La respuesta cumple el mismo esquema que valida el navegador.
    expect(esquemaPedido.safeParse(pedido).success).toBe(true);
  });

  it("acepta pago contra entrega", () => {
    const resultado = procesarPedido(
      crearSolicitud([{ id: 3, cantidad: 1, precio: 9_000 }], { metodo: "contraentrega" }),
      catalogo,
      opciones,
    );
    expect(resultado).toMatchObject({ ok: true, pedido: { pago: { descripcion: "Pago contra entrega" } } });
  });

  it("devuelve 409 con todos los motivos si el carrito cambió", () => {
    const resultado = procesarPedido(
      crearSolicitud([
        { id: 1, cantidad: 1, precio: 20_000 },
        { id: 2, cantidad: 1, precio: agotado.precio },
        { id: 3, cantidad: 5, precio: 9_000 },
        { id: 99, cantidad: 1, precio: 1_000 },
      ]),
      catalogo,
      opciones,
    );
    expect(resultado.ok).toBe(false);
    if (resultado.ok) return;
    expect(resultado.estado).toBe(409);
    expect(resultado.detalles).toEqual([
      expect.stringContaining("El precio de Pulpa PRUEBA cambió"),
      "Avena PRUEBA se agotó.",
      "De Caimito PRUEBA solo puedes pedir 3.",
      "Un producto del carrito ya no está disponible (id 99).",
    ]);
  });

  it("devuelve 402 con la tarjeta que simula fondos insuficientes", () => {
    const resultado = procesarPedido(
      crearSolicitud([{ id: 1, cantidad: 1, precio: 26_900 }], { metodo: "tarjeta", ultimos4: "0002", cuotas: 1 }),
      catalogo,
      opciones,
    );
    expect(resultado).toMatchObject({ ok: false, estado: 402 });
  });

  it("devuelve 422 con una tarjeta que no es de prueba", () => {
    const resultado = procesarPedido(
      crearSolicitud([{ id: 1, cantidad: 1, precio: 26_900 }], { metodo: "tarjeta", ultimos4: "1111", cuotas: 1 }),
      catalogo,
      opciones,
    );
    expect(resultado).toMatchObject({ ok: false, estado: 422 });
  });
});

describe("crearNumeroPedido", () => {
  it("usa la fecha y 6 caracteres aleatorios en mayúscula", () => {
    expect(crearNumeroPedido(new Date("2026-12-21T10:00:00Z"), "7f3a-9c2b-ffff")).toBe("TB-20261221-7F3A9C");
  });
});
