export default function RenJiaMark({ size }: { size: number }) {
  const border = Math.max(2, Math.round(size * 0.035));

  return (
    <div style={{ width: size, height: size, position: "relative", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", borderRadius: size / 2, border: `${border}px solid #D4AF37`, backgroundColor: "#7A1315", color: "#D4AF37" }}>
      <div style={{ position: "absolute", inset: size * 0.075, borderRadius: size / 2, border: `${Math.max(1, Math.round(size * 0.009))}px solid rgba(212,175,55,0.72)` }} />
      <div style={{ position: "absolute", top: size * 0.16, left: size * 0.15, width: size * 0.7, height: size * 0.08, borderTop: `${Math.max(1, Math.round(size * 0.012))}px solid rgba(212,175,55,0.72)`, borderRadius: "50%" }} />
      <div style={{ position: "absolute", bottom: size * 0.19, left: size * 0.18, width: size * 0.64, height: size * 0.11, border: `${Math.max(1, Math.round(size * 0.015))}px solid #D4AF37`, borderRadius: "50%" }} />
      <div style={{ position: "absolute", bottom: size * 0.13, left: size * 0.24, width: size * 0.52, height: size * 0.08, borderBottom: `${Math.max(1, Math.round(size * 0.012))}px solid rgba(212,175,55,0.8)`, borderRadius: "50%" }} />
      <span style={{ position: "relative", zIndex: 1, marginTop: -size * 0.015, fontFamily: "serif", fontSize: size * 0.46, fontWeight: 900, lineHeight: 1, letterSpacing: -size * 0.035, textShadow: "0 1px 1px rgba(0,0,0,0.45)" }}>RJ</span>
      <div style={{ position: "absolute", zIndex: 2, top: size * 0.29, left: size * 0.29, width: size * 0.2, height: size * 0.13, display: "flex", alignItems: "flex-start", justifyContent: "center", border: `${Math.max(1, Math.round(size * 0.012))}px solid #D4AF37`, borderRadius: "50% 50% 45% 45%", backgroundColor: "#FAF7F2" }}>
        <span style={{ color: "#7A1315", fontSize: size * 0.055, fontWeight: 900, lineHeight: 1 }}>⌃⌃</span>
      </div>
    </div>
  );
}
