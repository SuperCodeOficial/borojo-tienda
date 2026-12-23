import type { ItemCarrito } from "@/lib/carrito/calculos";
import type { Producto } from "@/lib/datos/esquemas";
import type { DatosEnvio, SolicitudPedido } from "@/lib/pedido/esquemas";

/**
 * Datos de ejemplo para las pruebas. Cada fábrica recibe solo lo que la
 * prueba necesita cambiar; el resto toma valores por defecto válidos.
 */

let siguienteId = 1000;

export function crearProducto(cambios: Partial<Producto> = {}): Producto {
  const id = cambios.id ?? siguienteId++;
  return {
    id,
    slug: `producto-prueba-${id}`,
    nombre: `Producto PRUEBA ${id}`,
    descripcion: "Producto de prueba.",
    categoria: "frutas-del-pacifico",
    precio: 10_000,
    descuento: 0,
    valoracion: 4,
    resenas: 10,
    stock: 20,
    presentacion: "500 g",
    origen: "Quibdó, Chocó",
    imagen: `/productos/producto-prueba-${id}.svg`,
    etiquetas: [],
    ...cambios,
  };
}

export function crearItem(cambios: Partial<ItemCarrito> = {}): ItemCarrito {
  const { id, slug, nombre, precio, descuento, imagen, presentacion, stock } = crearProducto(cambios);
  return { id, slug, nombre, precio, descuento, imagen, presentacion, stock, cantidad: 1, ...cambios };
}

export function crearEnvio(cambios: Partial<DatosEnvio> = {}): DatosEnvio {
  return {
    nombre: "Cliente PRUEBA",
    celular: "3001234567",
    correo: "prueba@ejemplo.com",
    departamento: "Chocó",
    ciudad: "Quibdó",
    direccion: "Carrera 1 # 2-3 PRUEBA",
    barrio: "",
    indicaciones: "",
    metodo: "estandar",
    ...cambios,
  };
}

export function crearSolicitud(
  items: SolicitudPedido["items"],
  pago: SolicitudPedido["pago"] = { metodo: "tarjeta", ultimos4: "4242", cuotas: 1 },
  envio: Partial<DatosEnvio> = {},
): SolicitudPedido {
  return { items, envio: crearEnvio(envio), pago };
}
