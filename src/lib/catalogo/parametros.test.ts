import { describe, expect, it } from "vitest";
import {
  crearUrlCatalogo,
  FILTROS_POR_DEFECTO,
  hayFiltrosActivos,
  leerFiltros,
  rutaProducto,
} from "./parametros";

describe("leerFiltros", () => {
  it("sin parámetros usa los valores por defecto", () => {
    expect(leerFiltros({})).toEqual(FILTROS_POR_DEFECTO);
  });

  it("lee todos los filtros válidos", () => {
    expect(
      leerFiltros({
        q: "  borojó ",
        categoria: "pulpas-y-jugos",
        min: "10000",
        max: "30000",
        orden: "precio-asc",
        pagina: "2",
      }),
    ).toEqual({
      q: "borojó",
      categoria: "pulpas-y-jugos",
      min: 10_000,
      max: 30_000,
      orden: "precio-asc",
      pagina: 2,
    });
  });

  it("entiende precios con puntos, espacios o signo de pesos", () => {
    expect(leerFiltros({ min: "15.000", max: "$ 40 000" })).toMatchObject({ min: 15_000, max: 40_000 });
  });

  it("ignora valores inválidos en lugar de fallar", () => {
    expect(
      leerFiltros({
        categoria: "<script>",
        min: "abc",
        orden: "aleatorio",
        pagina: "-3",
      }),
    ).toEqual(FILTROS_POR_DEFECTO);
  });

  it("intercambia el rango si viene al revés", () => {
    expect(leerFiltros({ min: "50000", max: "10000" })).toMatchObject({ min: 10_000, max: 50_000 });
  });

  it("con parámetros repetidos usa el primero", () => {
    expect(leerFiltros({ q: ["coco", "borojo"] }).q).toBe("coco");
  });

  it("corta búsquedas muy largas", () => {
    expect(leerFiltros({ q: "a".repeat(200) }).q).toBe("");
  });
});

describe("crearUrlCatalogo", () => {
  it("omite los valores por defecto", () => {
    expect(crearUrlCatalogo(FILTROS_POR_DEFECTO)).toBe("/productos");
  });

  it("incluye solo los filtros activos", () => {
    expect(
      crearUrlCatalogo({ q: "coco", categoria: "despensa-natural", min: 0, orden: "nombre", pagina: 2 }),
    ).toBe("/productos?q=coco&categoria=despensa-natural&min=0&orden=nombre&pagina=2");
  });

  it("es la inversa de leerFiltros", () => {
    const filtros = { ...FILTROS_POR_DEFECTO, q: "pulpa de borojó", max: 20_000, pagina: 3 };
    const url = new URL(crearUrlCatalogo(filtros), "http://localhost");
    expect(leerFiltros(Object.fromEntries(url.searchParams))).toEqual(filtros);
  });
});

describe("otros", () => {
  it("hayFiltrosActivos no cuenta el orden ni la página", () => {
    expect(hayFiltrosActivos({ ...FILTROS_POR_DEFECTO, orden: "nombre", pagina: 4 })).toBe(false);
    expect(hayFiltrosActivos({ ...FILTROS_POR_DEFECTO, min: 0 })).toBe(true);
  });

  it("rutaProducto arma la URL del detalle", () => {
    expect(rutaProducto("pulpa-de-borojo")).toBe("/productos/pulpa-de-borojo");
  });
});
