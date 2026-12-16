"use client";
import { useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { guestTokenFrom } from "@/lib/live/shared";

type Scan = { token: string; at: string; name: string };

/**
 * Poste de l'atelier le jour J : douchette USB (qui tape le contenu du QR puis Entrée)
 * ou caméra de l'ordinateur / du téléphone. Chaque code scanné télécharge le SVG de gravure.
 */
export function AtelierScanner() {
  const input = useRef<HTMLInputElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [value, setValue] = useState("");
  const [camera, setCamera] = useState(false);
  const [scans, setScans] = useState<Scan[]>([]);
  const [msg, setMsg] = useState("Prêt à scanner.");
  const last = useRef("");

  async function handle(raw: string) {
    const token = guestTokenFrom(raw);
    if (!token) return setMsg("Ce QR code n'est pas un code de gravure L'Atelier Kréa.");
    if (token === last.current) return;
    last.current = token;
    const r = await fetch(`/api/live/svg/${token}`).catch(() => null);
    if (!r?.ok) return setMsg("Code refusé : il a peut-être été modifié ou mal lu. Rescannez.");
    const blob = await r.blob();
    const name = /filename="([^"]+)"/.exec(r.headers.get("Content-Disposition") ?? "")?.[1] ?? "gravure.svg";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    setScans((s) => [{ token, at: new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" }), name }, ...s].slice(0, 50));
    setMsg(`Fichier ${name} téléchargé.`);
  }

  // Caméra : lecture continue des images avec jsQR
  useEffect(() => {
    if (!camera) return;
    let stream: MediaStream | null = null;
    let raf = 0;
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        const v = video.current!;
        v.srcObject = stream;
        await v.play();
        const tick = () => {
          if (v.readyState === v.HAVE_ENOUGH_DATA && ctx) {
            canvas.width = v.videoWidth;
            canvas.height = v.videoHeight;
            ctx.drawImage(v, 0, 0);
            const code = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
            if (code?.data) handle(code.data);
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        setMsg("Caméra indisponible : autorisez son accès ou utilisez une douchette.");
        setCamera(false);
      }
    })();
    return () => { cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); };
  }, [camera]);

  return (
    <div className="grid items-start gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="grid gap-4">
        <form onSubmit={(e) => { e.preventDefault(); handle(value); setValue(""); }}>
          <label>
            <span className="mb-1.5 block text-sm text-muted">Douchette ou lien du code invité</span>
            <input ref={input} autoFocus className="field" value={value} onChange={(e) => setValue(e.target.value)} placeholder="Scannez un code…" />
          </label>
        </form>
        <div className="flex flex-wrap gap-3">
          <button type="button" className="btn" onClick={() => setCamera((c) => !c)}>{camera ? "Arrêter la caméra" : "Scanner avec la caméra"}</button>
          <button type="button" className="btn" onClick={() => { last.current = ""; setMsg("Vous pouvez rescanner le même code."); input.current?.focus(); }}>Autoriser un nouveau scan du même code</button>
        </div>
        {camera && <video ref={video} className="w-full max-w-md rounded-md bg-anthracite" playsInline muted />}
        <p role="status" className="text-neon">{msg}</p>
      </div>
      <div>
        <h2 className="mb-3 text-[28px]">Gravures de la soirée ({scans.length})</h2>
        <ul className="border-t border-anthracite">
          {scans.map((s) => (
            <li key={s.token + s.at} className="flex items-center justify-between gap-3 border-b border-anthracite py-3 text-sm">
              <span className="truncate">{s.name}</span>
              <span className="flex-none text-muted">{s.at}</span>
              <a className="link flex-none" href={`/api/live/svg/${s.token}`}>Retélécharger</a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
