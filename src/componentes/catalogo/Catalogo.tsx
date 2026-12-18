import Link from "next/link";
import { botonSecundario } from "@/componentes/ui/clases";
import { EstadoVacio } from "@/componentes/ui/EstadoVacio";
import { obtenerCategorias, obtenerProductos } from "@/lib/api/dummyjson";
import { traducirCategorias } from "@/lib/categorias";
import { consultarCatalogo } from "@/lib/catalogo/filtrar";
import {
  crearUrlCatalogo,
  leerFiltros,
  RUTA_CATALOGO,
  type ParametrosUrl,
} from "@/lib/catalogo/parametros";
import { FiltrosActivos } from "./FiltrosActivos";
import { ProveedorNavegacion, ZonaResultados } from "./NavegacionCatalogo";
import { Paginacion } from "./Paginacion";
import { PanelFiltros } from "./PanelFiltros";
import { RejillaProductos } from "./RejillaProductos";
import { ResumenResultados } from "./ResumenResultados";

/**
 * Lee los filtros de la URL y muestra panel + resultados.
 * Depende de la URL, así que la página lo envuelve en <Suspense>.
 */
export async function Catalogo({ parametros }: { parametros: Promise<ParametrosUrl> }) {
  const filtros = leerFiltros(await parametros);
  const [productos, categoriasApi] = await Promise.all([
    obtenerProductos(),
    obtenerCategorias(),
  ]);
  const categorias = traducirCategorias(categoriasApi);
  const resultado = consultarCatalogo(productos, filtros);

  let contenido;
  if (resultado.total === 0) {
    contenido = (
      <EstadoVacio
        titulo="No encontramos productos"
        accion={
          <Link href={RUTA_CATALOGO} className={botonSecundario}>
            Quitar todos los filtros
          </Link>
        }
      >
        <p>
          Prueba con otra palabra, revisa la ortografía o amplía el rango de
          precio. Los nombres de los productos están en inglés.
        </p>
      </EstadoVacio>
    );
  } else if (resultado.elementos.length === 0) {
    contenido = (
      <EstadoVacio
        titulo="Esa página no existe"
        accion={
          <Link
            href={crearUrlCatalogo({ ...filtros, pagina: 1 })}
            className={botonSecundario}
          >
            Ir a la primera página
          </Link>
        }
      >
        <p>Los resultados de esta búsqueda tienen {resultado.totalPaginas} páginas.</p>
      </EstadoVacio>
    );
  } else {
    contenido = (
      <>
        {/* 4 = columnas en escritorio ancho: la primera fila visible. */}
        <RejillaProductos productos={resultado.elementos} prioritarias={4} />
        <Paginacion filtros={filtros} totalPaginas={resultado.totalPaginas} />
      </>
    );
  }

  return (
    <ProveedorNavegacion>
      <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
        {/* key: si la URL cambia por un enlace (chip, «Limpiar»), el formulario se reinicia con los valores nuevos. */}
        <PanelFiltros
          key={crearUrlCatalogo(filtros)}
          filtros={filtros}
          categorias={categorias}
        />
        <ZonaResultados>
          <div className="mb-6 flex flex-col gap-3">
            <ResumenResultados resultado={resultado} />
            <FiltrosActivos filtros={filtros} categorias={categorias} />
          </div>
          {contenido}
        </ZonaResultados>
      </div>
    </ProveedorNavegacion>
  );
}
