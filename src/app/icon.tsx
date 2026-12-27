import { BUDI_MARK_PATH } from "@/lib/brand";
import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon(): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width="64" height="64" viewBox="0 0 84 84">
          <g transform="translate(5 1) scale(1.29 .97)" fillRule="evenodd">
            <path d={BUDI_MARK_PATH} fill="none" stroke="#49121e" strokeWidth={4} strokeLinejoin="round" />
            <path d={BUDI_MARK_PATH} fill="#fff1d6" />
          </g>
        </svg>
      </div>
    ),
    { ...size },
  );
}
