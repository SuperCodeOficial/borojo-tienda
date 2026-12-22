import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  obtenerCategorias,
  obtenerProducto,
  obtenerProductoPorSlug,
  obtenerProductos,
  obtenerRelacionados,
} from "./productos";

/** Pruebas sobre el catálogo real de `src/datos`: si alguien lo edita mal, falla aquí. */
describe("catálogo de la tienda", () => {
  it("cada producto tiene su imagen en /public", async () => {
    const productos = await obtenerProductos();
    const sinImagen = productos.filter(
      (producto) => !existsSync(path.join(process.cwd(), "public", producto.imagen)),
    );
    expect(sinImagen.map((p) => p.slug)).toEqual([]);
  });

  it("cada categoría tiene entre 4 y 7 productos", async () => {
    for (const categoria of await obtenerCategorias()) {
      expect(categoria.total, categoria.slug).toBeGreaterThanOrEqual(4);
      expect(categoria.total, categoria.slug).toBeLessThanOrEqual(7);
    }
  });

  it("busca por id y por slug, y devuelve null si no existe", async () => {
    const [primero] = await obtenerProductos();
    expect(await obtenerProducto(primero.id)).toBe(primero);
    expect(await obtenerProductoPorSlug(primero.slug)).toBe(primero);
    expect(await obtenerProducto(999_999)).toBeNull();
    expect(await obtenerProductoPorSlug("no-existe")).toBeNull();
  });

  it("los relacionados son de la misma categoría, sin el producto y con existencias primero", async () => {
    const [primero] = await obtenerProductos();
    const relacionados = await obtenerRelacionados(primero, 4);
    expect(relacionados.length).toBeLessThanOrEqual(4);
    expect(relacionados.every((p) => p.categoria === primero.categoria && p.id !== primero.id)).toBe(true);
    const existencias = relacionados.map((p) => p.stock > 0);
    expect(existencias).toEqual(existencias.toSorted((a, b) => Number(b) - Number(a)));
  });
});
