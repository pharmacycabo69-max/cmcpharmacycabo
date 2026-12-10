import { ImageResponse } from "next/og";

/** Share image (1200×630) with each landing page's own heading and price. */
export const ogImage = (title: string, sub: string) => new ImageResponse(
  (
    <div style={{ width: "100%", height: "100%", background: "#f0fdfa", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80 }}>
      <div style={{ display: "flex", alignItems: "center" }}>
        <svg width="96" height="96" viewBox="0 0 64 64">
          <rect width="64" height="64" rx="14" fill="#0f766e" />
          <path fill="#fff" d="M26 12h12a2 2 0 0 1 2 2v10h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H40v10a2 2 0 0 1-2 2H26a2 2 0 0 1-2-2V40H14a2 2 0 0 1-2-2V26a2 2 0 0 1 2-2h10V14a2 2 0 0 1 2-2Z" />
          <circle cx="32" cy="32" r="5" fill="#0f766e" />
        </svg>
        <div style={{ marginLeft: 28, fontSize: 52, fontWeight: 700, color: "#0f172a" }}>CMC Pharmacy Cabo</div>
      </div>
      <div style={{ marginTop: 56, fontSize: 76, fontWeight: 700, color: "#0f172a", lineHeight: 1.1 }}>{title}</div>
      <div style={{ marginTop: 36, fontSize: 34, color: "#0f766e" }}>{sub}</div>
    </div>
  ),
  { width: 1200, height: 630 },
);
