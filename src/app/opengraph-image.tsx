import { BUDI_WORDMARK_PATH } from "@/lib/brand";
import { ImageResponse } from "next/og";
import { publicIdentity, siteConfig } from "@/config/site";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage(): ImageResponse {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
      justifyContent: "space-between", boxSizing: "border-box", padding: "65px 84px",
      background: "#100d0c", color: "#f5f0e9", fontFamily: "sans-serif", borderTop: "10px solid #ff7100" }}>
      <svg width="208" height="130" viewBox="0 0 114 72" aria-hidden="true">
        <path fill="#ff780b" fillRule="evenodd" d={BUDI_WORDMARK_PATH} />
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: -3 }}>{siteConfig.author}</div>
        <div style={{ fontSize: 39, color: "#ffae74" }}>{publicIdentity.en.role}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid #63432e", paddingTop: 24, fontSize: 23 }}>
        <span>Suez, Egypt</span><span>{new URL(siteConfig.url).host}</span>
      </div>
    </div>,
    size,
  );
}
