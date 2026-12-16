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
          <path d={BUDI_MARK_PATH} transform="translate(13)" fill="#ff6a00" fillRule="evenodd" />
        </svg>
      </div>
    ),
    { ...size },
  );
}
