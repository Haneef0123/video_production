import React from "react";

const GRAIN = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.82' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='220' height='220' filter='url(%23n)' opacity='.34'/></svg>")`;

/**
 * Film grain and corner vignette. Both are static overlays, exactly like
 * the HTML engine; they give the flat paper its print feel.
 */
export const Overlays: React.FC = () => (
  <>
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        opacity: 0.5,
        mixBlendMode: "multiply",
        backgroundImage: GRAIN,
        backgroundSize: "220px 220px",
      }}
    />
    <div
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        background:
          "radial-gradient(120% 80% at 50% 42%, rgba(0,0,0,0) 45%, rgba(64,58,46,.09) 100%)",
      }}
    />
  </>
);
