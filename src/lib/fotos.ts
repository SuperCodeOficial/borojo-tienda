import type { StaticImageData } from "next/image";
import playaJuna from "@/imagenes/pacifico/playa-juna.jpg";
import quibdoCatedral from "@/imagenes/pacifico/quibdo-catedral.jpg";
import rioAtrato from "@/imagenes/pacifico/rio-atrato.jpg";
import utriaManglar from "@/imagenes/pacifico/utria-manglar.jpg";

/**
 * Fotos del Pacífico colombiano tomadas de Wikimedia Commons.
 * Las licencias CC BY y CC BY-SA exigen dar crédito al autor y enlazar la licencia:
 * el crédito aparece en cada foto y en /nosotros#creditos.
 */

export interface Foto {
  imagen: StaticImageData;
  alt: string;
  lugar: string;
  autor: string;
  licencia: string;
  urlLicencia: string | null;
  urlOriginal: string;
}

export const FOTOS = {
  quibdo: {
    imagen: quibdoCatedral,
    alt: "Catedral de San Francisco de Asís y el malecón de Quibdó a orillas del río Atrato",
    lugar: "Quibdó, Chocó",
    autor: "Mussi Katz",
    licencia: "CC0",
    urlLicencia: "https://creativecommons.org/publicdomain/zero/1.0/deed.es",
    urlOriginal:
      "https://commons.wikimedia.org/wiki/File:Colombia_-_Quibdo_(52417790557).jpg",
  },
  playaJuna: {
    imagen: playaJuna,
    alt: "Río de aguas verdes rodeado de selva y palmeras en Playa Juna, Chocó",
    lugar: "Playa Juna, Chocó",
    autor: "MaraPolanco",
    licencia: "CC BY-SA 4.0",
    urlLicencia: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    urlOriginal:
      "https://commons.wikimedia.org/wiki/File:Playa_Juna,_Choc%C3%B3._Rio,_selva,_mar,_todo_un_espect%C3%A1culo.jpg",
  },
  rioAtrato: {
    imagen: rioAtrato,
    alt: "Atardecer de cielo naranja reflejado en el río Atrato",
    lugar: "Río Atrato, Chocó",
    autor: "Jose Montoya",
    licencia: "CC BY-SA 4.0",
    urlLicencia: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    urlOriginal: "https://commons.wikimedia.org/wiki/File:ATARDECER_RIO_ATRATO.jpg",
  },
  utria: {
    imagen: utriaManglar,
    alt: "Manglar frente a los cerros de selva en la ensenada de Utría, Chocó",
    lugar: "Ensenada de Utría, Chocó",
    autor: "Philipp Weigell",
    licencia: "CC BY 3.0",
    urlLicencia: "https://creativecommons.org/licenses/by/3.0/deed.es",
    urlOriginal:
      "https://commons.wikimedia.org/wiki/File:Ensenada_de_Utr%C3%ADa_-_Mangroven.jpg",
  },
} satisfies Record<string, Foto>;
