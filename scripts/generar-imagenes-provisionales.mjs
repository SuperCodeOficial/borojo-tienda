/**
 * Genera una imagen provisional (SVG) para cada producto de src/datos/productos.json
 * y la guarda en public/productos/<slug>.svg.
 *
 * Uso: npm run imagenes
 *
 * Son ilustraciones simples (bolsa, botella, frasco, fruta, caja…) con el
 * color de cada producto, para que la tienda se vea completa mientras llegan
 * las fotos reales. Para reemplazar una, basta con dejar la foto en
 * public/productos y cambiar el campo «imagen» del producto en el JSON.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const productos = JSON.parse(await readFile(join(raiz, "src/datos/productos.json"), "utf8"));
const carpetaSalida = join(raiz, "public/productos");

const MARCA = { cafe: "#5b2c1a", naranja: "#f97316", crema: "#fff7ed" };

/** Envase por defecto de cada categoría. */
const FORMA_POR_CATEGORIA = {
  "frutas-del-pacifico": "fruta",
  "pulpas-y-jugos": "bolsa",
  "despensa-natural": "bolsa",
  "dulces-y-conservas": "frasco",
  "bebidas-tradicionales": "caja",
  "cosmetica-natural": "tarro",
  "regalos-y-kits": "caja-regalo",
};

/** Color principal de cada producto y, si hace falta, un envase distinto al de su categoría. */
const ESTILO = {
  "borojo-fresco": { color: "#6b3a22" },
  "chontaduro-fresco": { color: "#d9480f", forma: "racimo" },
  "araza-fresco": { color: "#e0a800" },
  caimito: { color: "#7b3f8c" },
  "coco-del-pacifico": { color: "#8a5a3b", forma: "coco" },
  "pulpa-de-borojo": { color: "#5b2c1a" },
  "pulpa-de-borojo-familiar": { color: "#4a2314" },
  "jugo-de-borojo-con-leche": { color: "#a0674b", forma: "botella" },
  "pulpa-de-chontaduro": { color: "#e8590c" },
  "pulpa-de-araza": { color: "#d4a106" },
  "jugo-de-naidi": { color: "#4c1d4f", forma: "botella" },
  "borojo-deshidratado": { color: "#7a4128" },
  "harina-de-chontaduro": { color: "#f08c00" },
  "miel-de-la-selva": { color: "#c77700", forma: "frasco" },
  "panela-pulverizada": { color: "#b5651d" },
  "cacao-en-grano": { color: "#3e1f14" },
  "granola-de-borojo-y-coco": { color: "#a8642a" },
  "mermelada-de-borojo": { color: "#5b2c1a" },
  "bocadillo-de-borojo": { color: "#7c2d12", forma: "caja" },
  "cocadas-de-borojo": { color: "#c08552", forma: "bolsa" },
  "arequipe-con-borojo": { color: "#b0703c" },
  "chontaduro-en-almibar": { color: "#e8590c" },
  "manjar-de-coco": { color: "#d6b48a" },
  "cafe-de-la-serrania": { color: "#2f6f4e", forma: "bolsa" },
  "chocolate-de-mesa": { color: "#5a2a1b" },
  "aromatica-de-azotea": { color: "#4d7c0f" },
  "avena-con-borojo": { color: "#c9a27e", forma: "botella" },
  "te-frio-de-flor-de-jamaica": { color: "#9d174d", forma: "botella" },
  "jabon-de-borojo-y-avena": { color: "#8d5b3c", forma: "barra" },
  "aceite-de-coco-virgen": { color: "#0f766e", forma: "botella" },
  "crema-corporal-de-cacao": { color: "#6b3a22" },
  "balsamo-labial-de-cacao-y-miel": { color: "#b45309", forma: "labial" },
  "champu-solido-de-sabila": { color: "#3f7d3a", forma: "barra" },
  "exfoliante-de-coco-y-panela": { color: "#a16207" },
  "kit-desayuno-del-pacifico": { color: "#c2410c" },
  "caja-de-dulces-chocoanos": { color: "#9a3412" },
  "kit-de-cuidado-natural": { color: "#3f6212" },
  "canasta-del-tio-borojo": { color: "#8b5a2b", forma: "canasta" },
};

// --- utilidades de color y texto -------------------------------------------

function rgb(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mezclar(hex, otro, cantidad) {
  const [a, b] = [rgb(hex), rgb(otro)];
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * cantidad));
  return `#${c.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

const aclarar = (hex, cantidad) => mezclar(hex, "#ffffff", cantidad);
const oscurecer = (hex, cantidad) => mezclar(hex, "#000000", cantidad);

function luminancia(hex) {
  const [r, g, b] = rgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Texto blanco o café, el que más contraste dé sobre el color. */
function colorTexto(fondo) {
  const l = luminancia(fondo);
  const contraste = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  return contraste(l, 1) >= contraste(l, luminancia(MARCA.cafe)) ? "#ffffff" : MARCA.cafe;
}

const escapar = (texto) =>
  texto.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Parte el nombre en líneas de como mucho `ancho` caracteres. */
function partirEnLineas(texto, ancho, maxLineas = 3) {
  const lineas = [];
  for (const palabra of texto.split(" ")) {
    const ultima = lineas.at(-1);
    if (ultima && `${ultima} ${palabra}`.length <= ancho) lineas[lineas.length - 1] = `${ultima} ${palabra}`;
    else lineas.push(palabra);
  }
  if (lineas.length > maxLineas) {
    lineas.length = maxLineas;
    lineas[maxLineas - 1] += "…";
  }
  return lineas;
}

/** Etiqueta con el nombre del producto, centrada en (cx, cy). */
function etiqueta({ cx, cy, ancho, alto, fondo, nombre, tamano = 34, radio = 18 }) {
  const lineas = partirEnLineas(nombre, Math.floor(ancho / (tamano * 0.56)));
  const tinta = colorTexto(fondo);
  const interlineado = tamano * 1.15;
  const inicio = cy - ((lineas.length - 1) * interlineado) / 2 + tamano * 0.35;
  const texto = lineas
    .map(
      (linea, i) =>
        `<text x="${cx}" y="${(inicio + i * interlineado).toFixed(1)}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="${tamano}" fill="${tinta}">${escapar(linea)}</text>`,
    )
    .join("");
  return `<rect x="${cx - ancho / 2}" y="${cy - alto / 2}" width="${ancho}" height="${alto}" rx="${radio}" fill="${fondo}"/>${texto}`;
}

/** Pequeño borojó de la marca, como sello. */
function sello(cx, cy, r = 26) {
  return `<g><circle cx="${cx}" cy="${cy}" r="${r}" fill="${MARCA.cafe}"/><path d="M${cx} ${cy - r} q ${r * 0.5} ${-r * 0.7} ${r * 1.05} ${-r * 0.55} q ${-r * 0.3} ${r * 0.6} ${-r * 1.05} ${r * 0.55}z" fill="#4d7c0f"/><circle cx="${cx - r * 0.35}" cy="${cy - r * 0.3}" r="${r * 0.22}" fill="#ffffff" opacity=".35"/></g>`;
}

// --- envases -----------------------------------------------------------------

const FORMAS = {
  bolsa({ color, nombre }) {
    const borde = oscurecer(color, 0.25);
    return `
      <path d="M250 200 h300 l30 420 q0 40 -40 40 h-280 q-40 0 -40 -40z" fill="${color}" stroke="${borde}" stroke-width="6"/>
      <rect x="250" y="180" width="300" height="40" rx="8" fill="${borde}"/>
      <line x1="262" y1="240" x2="538" y2="240" stroke="${aclarar(color, 0.35)}" stroke-width="4" stroke-dasharray="10 8"/>
      <path d="M270 260 v360" stroke="#ffffff" stroke-width="14" opacity=".12" stroke-linecap="round"/>
      ${etiqueta({ cx: 400, cy: 440, ancho: 250, alto: 190, fondo: MARCA.crema, nombre })}
      ${sello(400, 315)}`;
  },
  botella({ color, nombre }) {
    const borde = oscurecer(color, 0.3);
    return `
      <rect x="360" y="120" width="80" height="50" rx="8" fill="${borde}"/>
      <path d="M372 170 h56 v60 q90 40 90 140 v250 q0 40 -40 40 h-156 q-40 0 -40 -40 v-250 q0 -100 90 -140z" fill="${color}" stroke="${borde}" stroke-width="6"/>
      <path d="M318 330 v300" stroke="#ffffff" stroke-width="16" opacity=".18" stroke-linecap="round"/>
      ${etiqueta({ cx: 400, cy: 500, ancho: 210, alto: 180, fondo: MARCA.crema, nombre, tamano: 30 })}
      ${sello(400, 380, 22)}`;
  },
  frasco({ color, nombre }) {
    const borde = oscurecer(color, 0.3);
    return `
      <rect x="270" y="190" width="260" height="70" rx="14" fill="${MARCA.naranja}" stroke="${oscurecer(MARCA.naranja, 0.25)}" stroke-width="6"/>
      <path d="M290 260 h220 q40 0 40 40 v300 q0 50 -50 50 h-200 q-50 0 -50 -50 v-300 q0 -40 40 -40z" fill="${color}" stroke="${borde}" stroke-width="6"/>
      <path d="M285 300 v270" stroke="#ffffff" stroke-width="16" opacity=".2" stroke-linecap="round"/>
      ${etiqueta({ cx: 400, cy: 450, ancho: 230, alto: 170, fondo: MARCA.crema, nombre, tamano: 30 })}`;
  },
  tarro({ color, nombre }) {
    const borde = oscurecer(color, 0.3);
    return `
      <rect x="200" y="300" width="400" height="80" rx="20" fill="${aclarar(color, 0.15)}" stroke="${borde}" stroke-width="6"/>
      <path d="M215 380 h370 v190 q0 50 -50 50 h-270 q-50 0 -50 -50z" fill="${color}" stroke="${borde}" stroke-width="6"/>
      <path d="M240 400 v180" stroke="#ffffff" stroke-width="14" opacity=".18" stroke-linecap="round"/>
      ${etiqueta({ cx: 400, cy: 495, ancho: 300, alto: 140, fondo: MARCA.crema, nombre, tamano: 30 })}
      ${sello(400, 340, 22)}`;
  },
  barra({ color, nombre }) {
    const borde = oscurecer(color, 0.25);
    return `
      <rect x="180" y="300" width="440" height="240" rx="60" fill="${color}" stroke="${borde}" stroke-width="6"/>
      <rect x="215" y="330" width="370" height="180" rx="44" fill="none" stroke="${aclarar(color, 0.3)}" stroke-width="5"/>
      ${etiqueta({ cx: 400, cy: 420, ancho: 300, alto: 130, fondo: MARCA.crema, nombre, tamano: 30 })}
      <rect x="230" y="580" width="340" height="40" rx="20" fill="${oscurecer(color, 0.1)}" opacity=".25"/>`;
  },
  labial({ color, nombre }) {
    const borde = oscurecer(color, 0.3);
    return `
      <rect x="350" y="170" width="100" height="120" rx="30" fill="${aclarar(color, 0.35)}" stroke="${borde}" stroke-width="6"/>
      <rect x="330" y="280" width="140" height="330" rx="24" fill="${color}" stroke="${borde}" stroke-width="6"/>
      ${etiqueta({ cx: 400, cy: 450, ancho: 120, alto: 220, fondo: MARCA.crema, nombre, tamano: 22, radio: 12 })}`;
  },
  caja({ color, nombre }) {
    const borde = oscurecer(color, 0.3);
    return `
      <path d="M200 260 l200 -70 l200 70 l-200 70z" fill="${aclarar(color, 0.25)}" stroke="${borde}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M200 260 v300 l200 80 v-310z" fill="${color}" stroke="${borde}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M600 260 v300 l-200 80 v-310z" fill="${oscurecer(color, 0.18)}" stroke="${borde}" stroke-width="6" stroke-linejoin="round"/>
      <g transform="translate(300 450) skewY(19.3)">${etiqueta({ cx: 0, cy: 0, ancho: 170, alto: 150, fondo: MARCA.crema, nombre, tamano: 24, radio: 12 })}</g>
      <g transform="translate(500 450) skewY(-19.3)">${sello(0, 0, 34)}</g>`;
  },
  "caja-regalo"({ color, nombre }) {
    const borde = oscurecer(color, 0.3);
    const cinta = MARCA.naranja;
    return `
      <rect x="190" y="320" width="420" height="300" rx="16" fill="${color}" stroke="${borde}" stroke-width="6"/>
      <rect x="170" y="270" width="460" height="80" rx="14" fill="${aclarar(color, 0.15)}" stroke="${borde}" stroke-width="6"/>
      <rect x="380" y="270" width="40" height="350" fill="${cinta}"/>
      <path d="M400 270 q-110 -110 -130 -30 q-10 40 130 30z M400 270 q110 -110 130 -30 q10 40 -130 30z" fill="${cinta}" stroke="${oscurecer(cinta, 0.25)}" stroke-width="5"/>
      ${etiqueta({ cx: 400, cy: 490, ancho: 300, alto: 130, fondo: MARCA.crema, nombre, tamano: 28 })}`;
  },
  canasta({ color, nombre }) {
    const borde = oscurecer(color, 0.3);
    const tejido = Array.from({ length: 5 }, (_, i) => `<line x1="200" y1="${400 + i * 45}" x2="600" y2="${400 + i * 45}" stroke="${borde}" stroke-width="4" opacity=".5"/>`).join("");
    return `
      <path d="M220 360 q180 -300 360 0" fill="none" stroke="${borde}" stroke-width="22" stroke-linecap="round"/>
      <circle cx="320" cy="345" r="55" fill="${MARCA.cafe}"/><circle cx="420" cy="330" r="50" fill="${MARCA.naranja}"/><circle cx="500" cy="350" r="42" fill="#e0a800"/>
      <path d="M170 360 h460 l-50 270 q-5 25 -30 25 h-300 q-25 0 -30 -25z" fill="${color}" stroke="${borde}" stroke-width="6"/>
      ${tejido}
      ${etiqueta({ cx: 400, cy: 500, ancho: 320, alto: 120, fondo: MARCA.crema, nombre, tamano: 28 })}`;
  },
  fruta({ color, nombre }) {
    return `
      <path d="M400 230 q10 -60 50 -80" stroke="${MARCA.cafe}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path d="M415 200 q80 -70 150 -30 q-60 70 -150 30z" fill="#4d7c0f"/>
      <circle cx="400" cy="420" r="200" fill="${color}" stroke="${oscurecer(color, 0.3)}" stroke-width="6"/>
      <ellipse cx="330" cy="340" rx="60" ry="40" fill="#ffffff" opacity=".22" transform="rotate(-30 330 340)"/>
      ${etiqueta({ cx: 400, cy: 690, ancho: 420, alto: 70, fondo: MARCA.crema, nombre, tamano: 34, radio: 35 })}`;
  },
  racimo({ color, nombre }) {
    const frutos = [
      [330, 360], [420, 340], [510, 370], [290, 450], [380, 440], [470, 450], [550, 460], [340, 530], [430, 530], [510, 540],
    ]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="52" fill="${color}" stroke="${oscurecer(color, 0.3)}" stroke-width="5"/><circle cx="${x - 16}" cy="${y - 18}" r="12" fill="#ffffff" opacity=".3"/>`)
      .join("");
    return `
      <path d="M420 200 q-20 80 0 150" stroke="#4d7c0f" stroke-width="16" fill="none" stroke-linecap="round"/>
      ${frutos}
      ${etiqueta({ cx: 400, cy: 690, ancho: 420, alto: 70, fondo: MARCA.crema, nombre, tamano: 34, radio: 35 })}`;
  },
  coco({ color, nombre }) {
    const borde = oscurecer(color, 0.35);
    return `
      <circle cx="320" cy="430" r="160" fill="${color}" stroke="${borde}" stroke-width="6"/>
      <circle cx="270" cy="380" r="14" fill="${borde}"/><circle cx="310" cy="360" r="14" fill="${borde}"/><circle cx="290" cy="410" r="14" fill="${borde}"/>
      <circle cx="500" cy="450" r="140" fill="${borde}"/>
      <circle cx="500" cy="450" r="112" fill="#fffdf7"/>
      ${etiqueta({ cx: 400, cy: 690, ancho: 420, alto: 70, fondo: MARCA.crema, nombre, tamano: 34, radio: 35 })}`;
  },
};

// --- composición -------------------------------------------------------------

function crearSvg(producto) {
  const estilo = ESTILO[producto.slug];
  if (!estilo) throw new Error(`Falta el estilo de «${producto.slug}» en ESTILO`);
  const forma = estilo.forma ?? FORMA_POR_CATEGORIA[producto.categoria];
  const dibujar = FORMAS[forma];
  if (!dibujar) throw new Error(`Forma desconocida «${forma}» en «${producto.slug}»`);

  const fondo = aclarar(estilo.color, 0.85);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" role="img" aria-label="${escapar(producto.nombre)} (imagen provisional)">
  <defs>
    <radialGradient id="fondo" cx="50%" cy="40%" r="75%">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="${fondo}"/>
    </radialGradient>
  </defs>
  <rect width="800" height="800" fill="url(#fondo)"/>
  <circle cx="400" cy="420" r="300" fill="${aclarar(estilo.color, 0.7)}" opacity=".5"/>
  <ellipse cx="400" cy="655" rx="230" ry="26" fill="${MARCA.cafe}" opacity=".12"/>
  ${dibujar({ color: estilo.color, nombre: producto.nombre })}
  <text x="400" y="772" text-anchor="middle" font-family="Arial, sans-serif" font-size="20" letter-spacing="3" fill="${MARCA.cafe}" opacity=".55">IMAGEN PROVISIONAL · EL TÍO BOROJÓ</text>
</svg>
`;
}

await mkdir(carpetaSalida, { recursive: true });
for (const producto of productos) {
  const destino = join(raiz, "public", producto.imagen);
  await writeFile(destino, crearSvg(producto), "utf8");
}
console.log(`Listo: ${productos.length} imágenes en public/productos`);
