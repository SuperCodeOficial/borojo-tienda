import { ImageResponse } from "next/og";
import { LEMA, NOMBRE_TIENDA } from "@/lib/marca";

/** Imagen que se ve al compartir la tienda en redes y chats (1200 × 630). */
export const alt = `${NOMBRE_TIENDA}: ${LEMA}. Tienda de demostración con productos del Pacífico colombiano.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "linear-gradient(135deg, #5b2c1a 0%, #3b1a0f 100%)",
          color: "#fff7ed",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              width: 120,
              height: 120,
              borderRadius: 60,
              background: "#f97316",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 72,
              fontWeight: 700,
              color: "#5b2c1a",
            }}
          >
            B
          </div>
          <div style={{ fontSize: 96, fontWeight: 700 }}>{NOMBRE_TIENDA}</div>
        </div>
        <div style={{ marginTop: 36, fontSize: 48, color: "#fdba74" }}>{LEMA}</div>
        <div style={{ marginTop: 60, fontSize: 30, opacity: 0.85 }}>
          Frutas, pulpas, dulces y cosmética natural del Pacífico · Tienda de demostración
        </div>
      </div>
    ),
    size,
  );
}
