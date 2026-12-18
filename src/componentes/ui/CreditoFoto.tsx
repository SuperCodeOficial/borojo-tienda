import type { Foto } from "@/lib/fotos";

/** «Foto: autor · licencia», enlazado al original en Wikimedia Commons. */
export function CreditoFoto({ foto, className = "" }: { foto: Foto; className?: string }) {
  return (
    <p
      className={`rounded-full bg-borojo-950/70 px-2.5 py-1 text-xs text-white backdrop-blur-sm ${className}`}
    >
      Foto:{" "}
      <a href={foto.urlOriginal} className="underline underline-offset-2 hover:text-naranja-200">
        {foto.autor}
      </a>{" "}
      · {foto.licencia}
    </p>
  );
}
