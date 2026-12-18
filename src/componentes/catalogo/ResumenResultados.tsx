import type { Pagina } from "@/lib/catalogo/filtrar";

/** «Mostrando 13–24 de 48 productos». role="status" lo anuncia al cambiar. */
export function ResumenResultados({ resultado }: { resultado: Pagina<unknown> }) {
  const { total, desde, hasta } = resultado;

  let texto: string;
  if (total === 0) {
    texto = "Ningún producto coincide con tu búsqueda.";
  } else if (desde === 0) {
    texto = `${total} productos en total.`;
  } else if (total === 1) {
    texto = "1 producto encontrado.";
  } else {
    texto = `Mostrando ${desde}–${hasta} de ${total} productos.`;
  }

  return (
    <p role="status" className="text-borojo-600">
      {texto}
    </p>
  );
}
