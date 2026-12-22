import type { MetadataRoute } from "next";
import { URL_SITIO } from "@/lib/sitio";

/** /robots.txt: se indexa la tienda, no el carrito, el pedido ni la API. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/carrito", "/pedido/"],
    },
    sitemap: new URL("/sitemap.xml", URL_SITIO).toString(),
  };
}
