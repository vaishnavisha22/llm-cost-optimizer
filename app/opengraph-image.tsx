import { ImageResponse } from "next/og";

export const alt = "LLM Cost Optimizer";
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
          background: "#0b1220",
          color: "white",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", fontSize: 40, color: "#86efac" }}>LLM Cost Optimizer</div>
        <div style={{ display: "flex", fontSize: 88, fontWeight: 700, marginTop: 16 }}>
          What should your LLM bill actually cost?
        </div>
        <div style={{ display: "flex", fontSize: 36, color: "#d1d5db", marginTop: 24 }}>
          Free. Describe your workload and see cheaper models, caching and batch savings.
        </div>
      </div>
    ),
    { ...size }
  );
}