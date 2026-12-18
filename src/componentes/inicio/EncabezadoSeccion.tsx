import Link from "next/link";

/** Título de sección con subtítulo y enlace «Ver todo» a la derecha. */
export function EncabezadoSeccion({
  id,
  titulo,
  subtitulo,
  enlace,
}: {
  id: string;
  titulo: string;
  subtitulo?: string;
  enlace?: { texto: string; href: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 id={id} className="font-titulo text-3xl font-semibold sm:text-4xl">
          {titulo}
        </h2>
        {subtitulo && <p className="mt-1 text-borojo-600">{subtitulo}</p>}
      </div>
      {enlace && (
        <Link
          href={enlace.href}
          className="rounded-md font-semibold text-naranja-700 underline-offset-4 hover:text-naranja-800 hover:underline"
        >
          {enlace.texto} →
        </Link>
      )}
    </div>
  );
}
