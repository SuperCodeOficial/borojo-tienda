import { describe, expect, it } from "vitest";
import { crearProducto } from "@/pruebas/fabricas";
import { FILTROS_POR_DEFECTO } from "./parametros";
import {
  consultarCatalogo,
  descuentoVisible,
  filtrarProductos,
  fotoPorCategoria,
  mejoresOfertas,
  normalizar,
  ordenarProductos,
  paginar,
  paginasVisibles,
  precioAnterior,
} from "./filtrar";

const borojo = crearProducto({
  id: 1,
  nombre: "Pulpa de borojó",
  categoria: "pulpas-y-jugos",
  precio: 15_000,
  valoracion: 4.8,
  resenas: 50,
  descuento: 10,
});
const chontaduro = crearProducto({
  id: 2,
  nombre: "Chontaduro cocido",
  categoria: "frutas-del-pacifico",
  precio: 8_000,
  valoracion: 4.8,
  resenas: 120,
  etiquetas: ["tradicional"],
});
const jabon = crearProducto({
  id: 3,
  nombre: "Jabón de coco",
  categoria: "cosmetica-natural",
  precio: 22_000,
  valoracion: 4.2,
  descuento: 25,
  stock: 0,
  descripcion: "Hecho con aceite de coco y un toque de borojó.",
});
const catalogo = [borojo, chontaduro, jabon];

const sinFiltros = { q: "", categoria: null, min: null, max: null };

describe("normalizar", () => {
  it("quita tildes y pasa a minúsculas", () => {
    expect(normalizar("Pañuelo ÁCIDO Borojó")).toBe("panuelo acido borojo");
  });
});

describe("filtrarProductos", () => {
  it("sin filtros devuelve todo", () => {
    expect(filtrarProductos(catalogo, sinFiltros)).toHaveLength(3);
  });

  it("busca sin importar tildes ni mayúsculas, también en la descripción", () => {
    const ids = filtrarProductos(catalogo, { ...sinFiltros, q: "BOROJO" }).map((p) => p.id);
    expect(ids).toEqual([1, 3]);
  });

  it("exige que aparezcan todos los términos", () => {
    expect(filtrarProductos(catalogo, { ...sinFiltros, q: "pulpa coco" })).toEqual([]);
  });

  it("busca en etiquetas y en el nombre de la categoría", () => {
    expect(filtrarProductos(catalogo, { ...sinFiltros, q: "tradicional" })).toEqual([chontaduro]);
    expect(filtrarProductos(catalogo, { ...sinFiltros, q: "cosmética" })).toEqual([jabon]);
  });

  it("filtra por categoría y por rango de precio (inclusive)", () => {
    expect(filtrarProductos(catalogo, { ...sinFiltros, categoria: "pulpas-y-jugos" })).toEqual([borojo]);
    const enRango = filtrarProductos(catalogo, { ...sinFiltros, min: 8_000, max: 15_000 });
    expect(enRango.map((p) => p.id)).toEqual([1, 2]);
  });
});

describe("ordenarProductos", () => {
  it("ordena por precio en ambos sentidos sin modificar la lista original", () => {
    const copia = [...catalogo];
    expect(ordenarProductos(catalogo, "precio-asc").map((p) => p.id)).toEqual([2, 1, 3]);
    expect(ordenarProductos(catalogo, "precio-desc").map((p) => p.id)).toEqual([3, 1, 2]);
    expect(catalogo).toEqual(copia);
  });

  it("a igual valoración, gana el que tiene más reseñas", () => {
    expect(ordenarProductos(catalogo, "valoracion").map((p) => p.id)).toEqual([2, 1, 3]);
  });

  it("ordena por descuento y por nombre en español", () => {
    expect(ordenarProductos(catalogo, "descuento").map((p) => p.id)).toEqual([3, 1, 2]);
    expect(ordenarProductos(catalogo, "nombre").map((p) => p.id)).toEqual([2, 3, 1]);
  });

  it("por relevancia, primero los que tienen el término en el título", () => {
    expect(ordenarProductos([jabon, borojo], "relevancia", "borojo").map((p) => p.id)).toEqual([1, 3]);
    expect(ordenarProductos(catalogo, "relevancia")).toBe(catalogo);
  });
});

describe("paginar", () => {
  const lista = Array.from({ length: 25 }, (_, i) => i + 1);

  it("calcula la página, el total y el rango mostrado", () => {
    expect(paginar(lista, 3, 12)).toEqual({
      elementos: [25],
      pagina: 3,
      totalPaginas: 3,
      total: 25,
      desde: 25,
      hasta: 25,
    });
  });

  it("una lista vacía tiene una página y rango 0", () => {
    expect(paginar([], 1)).toMatchObject({ totalPaginas: 1, desde: 0, hasta: 0 });
  });

  it("una página fuera de rango queda vacía", () => {
    expect(paginar(lista, 9, 12).elementos).toEqual([]);
  });
});

describe("paginasVisibles", () => {
  it("pone «…» en los saltos", () => {
    expect(paginasVisibles(6, 12)).toEqual([1, "…", 5, 6, 7, "…", 12]);
  });

  it("muestra la página en lugar de «…» cuando solo falta una", () => {
    expect(paginasVisibles(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("con una sola página devuelve [1]", () => {
    expect(paginasVisibles(1, 1)).toEqual([1]);
  });
});

describe("precios y ofertas", () => {
  it("precioAnterior redondea a centenas", () => {
    expect(precioAnterior(17_000, 15)).toBe(20_000);
    expect(precioAnterior(26_900, 10)).toBe(29_900);
  });

  it("descuentoVisible oculta descuentos bajo el mínimo", () => {
    expect(descuentoVisible(borojo)).toBe(10);
    expect(descuentoVisible(chontaduro)).toBeNull();
    expect(descuentoVisible(borojo, 15)).toBeNull();
  });

  it("mejoresOfertas descarta los agotados y los que no tienen descuento", () => {
    expect(mejoresOfertas(catalogo)).toEqual([borojo]);
  });

  it("fotoPorCategoria toma la primera imagen de cada categoría", () => {
    const otraFruta = crearProducto({ categoria: "frutas-del-pacifico", imagen: "/otra.svg" });
    const fotos = fotoPorCategoria([...catalogo, otraFruta]);
    expect(fotos.get("frutas-del-pacifico")).toBe(chontaduro.imagen);
    expect(fotos.size).toBe(3);
  });
});

describe("consultarCatalogo", () => {
  it("filtra, ordena y pagina en un paso", () => {
    const resultado = consultarCatalogo(catalogo, {
      ...FILTROS_POR_DEFECTO,
      q: "borojo",
      orden: "precio-desc",
    });
    expect(resultado.elementos.map((p) => p.id)).toEqual([3, 1]);
    expect(resultado.total).toBe(2);
  });
});
