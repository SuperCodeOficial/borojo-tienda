import type { SVGProps } from "react";

/** Iconos de trazo (24×24). Son decorativos: el texto accesible va en el botón o enlace. */
function Icono({ children, className = "size-6", ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  );
}

type P = SVGProps<SVGSVGElement>;

export const IconoLupa = (p: P) => (
  <Icono {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </Icono>
);

export const IconoCarrito = (p: P) => (
  <Icono {...p}>
    <path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2" />
    <circle cx="10" cy="20.5" r="1" />
    <circle cx="17" cy="20.5" r="1" />
  </Icono>
);

export const IconoMenu = (p: P) => (
  <Icono {...p}>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Icono>
);

export const IconoCerrar = (p: P) => (
  <Icono {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Icono>
);

export const IconoFlechaAbajo = (p: P) => (
  <Icono {...p}>
    <path d="m6 9 6 6 6-6" />
  </Icono>
);

export const IconoFlechaIzquierda = (p: P) => (
  <Icono {...p}>
    <path d="m15 6-6 6 6 6" />
  </Icono>
);

export const IconoFlechaDerecha = (p: P) => (
  <Icono {...p}>
    <path d="m9 6 6 6-6 6" />
  </Icono>
);

export const IconoPausa = (p: P) => (
  <Icono {...p}>
    <path d="M9 6v12M15 6v12" />
  </Icono>
);

export const IconoReproducir = (p: P) => (
  <Icono {...p}>
    <path d="M8 5.5v13l10-6.5-10-6.5Z" />
  </Icono>
);

export const IconoCamion = (p: P) => (
  <Icono {...p}>
    <path d="M3 6h11v10H3zM14 9h4l3 3.5V16h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17.5" cy="17.5" r="1.8" />
  </Icono>
);

export const IconoDevolucion = (p: P) => (
  <Icono {...p}>
    <path d="M4 10h11a5 5 0 0 1 0 10H9" />
    <path d="m8 6-4 4 4 4" />
  </Icono>
);

export const IconoEscudo = (p: P) => (
  <Icono {...p}>
    <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Icono>
);

export const IconoHoja = (p: P) => (
  <Icono {...p}>
    <path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15Z" />
    <path d="M5 19 13 11" />
  </Icono>
);

export const IconoAyuda = (p: P) => (
  <Icono {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5V14" />
    <path d="M12 17.5h.01" />
  </Icono>
);

export const IconoEtiqueta = (p: P) => (
  <Icono {...p}>
    <path d="M3 12V4h8l10 10-8 8L3 12Z" />
    <circle cx="7.5" cy="8.5" r="1.3" />
  </Icono>
);

export const IconoMas = (p: P) => (
  <Icono {...p}>
    <path d="M12 5v14M5 12h14" />
  </Icono>
);

export const IconoMenos = (p: P) => (
  <Icono {...p}>
    <path d="M5 12h14" />
  </Icono>
);

export const IconoBasura = (p: P) => (
  <Icono {...p}>
    <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
  </Icono>
);

export const IconoCheck = (p: P) => (
  <Icono {...p}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </Icono>
);
