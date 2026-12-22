import type { Metadata } from "next";
import { Fraunces, Nunito_Sans } from "next/font/google";
import { HidratarTiendas } from "@/componentes/carrito/HidratarTiendas";
import { AvisoDemo } from "@/componentes/diseno/AvisoDemo";
import { Encabezado } from "@/componentes/diseno/Encabezado";
import { PiePagina } from "@/componentes/diseno/PiePagina";
import { LEMA, NOMBRE_TIENDA } from "@/lib/marca";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: `${NOMBRE_TIENDA} · ${LEMA}`,
    template: `%s · ${NOMBRE_TIENDA}`,
  },
  description:
    `${NOMBRE_TIENDA} es una tienda en línea de demostración: catálogo, búsqueda, filtros y carrito. Los productos y los pagos son ficticios.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${fraunces.variable} ${nunitoSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-superficie focus:px-4 focus:py-2 focus:font-semibold focus:shadow-lg"
        >
          Saltar al contenido
        </a>
        <HidratarTiendas />
        <AvisoDemo />
        <Encabezado />
        <main id="contenido" className="flex-1">
          {children}
        </main>
        <PiePagina />
      </body>
    </html>
  );
}
