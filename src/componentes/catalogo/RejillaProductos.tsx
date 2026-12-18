import type { Producto } from "@/lib/datos/esquemas";
import { TarjetaProducto } from "./TarjetaProducto";

export const clasesRejilla =
  "grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 xl:grid-cols-4";

export function RejillaProductos({
  productos,
  prioritarias = 0,
}: {
  productos: Producto[];
  /** Cuántas imágenes cargar sin esperar al scroll (la fila visible al entrar). */
  prioritarias?: number;
}) {
  return (
    <ul className={clasesRejilla}>
      {productos.map((producto, indice) => (
        <li key={producto.id}>
          <TarjetaProducto producto={producto} prioritaria={indice < prioritarias} />
        </li>
      ))}
    </ul>
  );
}
