"use client";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

/** QR code SVG net (généré dans le navigateur à partir d'une URL du site). */
export function Qr({ value, size = 240, label, level = "M" }: { value: string; size?: number; label: string; level?: "L" | "M" }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    QRCode.toString(value, { type: "svg", margin: 1, errorCorrectionLevel: level, color: { dark: "#080808", light: "#ffffff" } }).then(setSvg).catch(() => setSvg(""));
  }, [value, level]);
  return (
    <div role="img" aria-label={label} className="rounded-md bg-white p-3" style={{ width: size, height: size }}>
      {svg && <div className="h-full w-full [&>svg]:h-full [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />}
    </div>
  );
}

/** Téléchargement du QR code en PNG haute définition (pour l'imprimer sur les tables). */
export function QrDownload({ value, filename }: { value: string; filename: string }) {
  async function go() {
    const url = await QRCode.toDataURL(value, { width: 1200, margin: 2, errorCorrectionLevel: "M" });
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  }
  return <button type="button" className="btn" onClick={go}>Télécharger le QR code</button>;
}
