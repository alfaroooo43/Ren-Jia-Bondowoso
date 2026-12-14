import { ImageResponse } from "next/og";
import RenJiaMark from "./RenJiaMark";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Ren Jia Order • Bondowoso";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", position: "relative", display: "flex", alignItems: "center", background: "radial-gradient(circle at 24% 50%, rgba(212,175,55,0.2) 0%, rgba(122,19,21,1) 58%)", color: "#FAF7F2", fontFamily: "Arial, sans-serif" }}>
      <div style={{ position: "absolute", inset: 18, border: "3px solid #D4AF37" }} />
      <div style={{ position: "absolute", inset: 29, border: "1px solid rgba(212,175,55,0.72)" }} />
      <div style={{ width: "39%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <RenJiaMark size={340} />
      </div>
      <div style={{ width: "58%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: "42px 54px 42px 4px" }}>
        <div style={{ display: "flex", alignItems: "center", alignSelf: "flex-start", border: "1px solid #D4AF37", borderRadius: 28, padding: "10px 20px", color: "#D4AF37", fontSize: 16, fontWeight: 800, letterSpacing: 1.4 }}>
          BONDOWOSO • FRESH FROM THE STEAMER
        </div>
        <div style={{ marginTop: 26, color: "#FAF7F2", fontSize: 64, fontWeight: 800, lineHeight: 1.05 }}>
          Ren Jia Order
        </div>
        <div style={{ marginTop: 20, color: "#D4AF37", fontSize: 28, fontWeight: 700, lineHeight: 1.25 }}>
          Xiaolongbao Ayam Kukus Segar &amp; Chili Oil Ekstra Spesial
        </div>
        <div style={{ marginTop: 18, color: "rgba(250,247,242,0.9)", fontSize: 22, lineHeight: 1.45 }}>
          Kulit tipis lembut dengan kaldu gurih hangat • Original, Pedas &amp; Paket Bundling Hemat
        </div>
      </div>
    </div>,
    size,
  );
}
