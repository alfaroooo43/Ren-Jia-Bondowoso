import { ImageResponse } from "next/og";
import RenJiaMark from "./RenJiaMark";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<RenJiaMark size={64} />, size);
}
