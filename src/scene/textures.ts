import * as THREE from "three";

// טקסטורות פרוצדורליות: נוצרות בקנבס, בלי קבצים חיצוניים. כל אחת נבנית פעם אחת ונשמרת.
const cache = new Map<string, THREE.CanvasTexture>();

function make(key: string, size: number, draw: (g: CanvasRenderingContext2D, s: number) => void, repeat: [number, number] = [1, 1]) {
  const k = `${key}:${repeat.join("x")}`;
  const hit = cache.get(k);
  if (hit) return hit;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d")!;
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(k, t);
  return t;
}

// רעש דטרמיניסטי: אותה טקסטורה בכל טעינה
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
function noise(g: CanvasRenderingContext2D, s: number, base: string, spread: number, dots: number, seed: number) {
  g.fillStyle = base;
  g.fillRect(0, 0, s, s);
  const r = rng(seed);
  for (let i = 0; i < dots; i++) {
    const v = Math.floor((r() - 0.5) * spread);
    g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 255})`;
    const d = 1 + r() * 2;
    g.fillRect(r() * s, r() * s, d, d);
  }
}

export const tex = {
  asphalt: (rx: number, ry: number) => make("asphalt", 256, (g, s) => noise(g, s, "#4a4b4d", 90, 9000, 3), [rx, ry]),
  parking: (rx: number, ry: number) =>
    make("parking", 256, (g, s) => {
      noise(g, s, "#58595b", 80, 8000, 5);
      g.fillStyle = "rgba(255,255,255,0.75)";
      g.fillRect(0, 0, 6, s);
    }, [rx, ry]),
  pavers: (rx: number, ry: number) =>
    make("pavers", 256, (g, s) => {
      noise(g, s, "#cfc9bd", 50, 5000, 7);
      g.strokeStyle = "rgba(90,80,70,0.35)";
      g.lineWidth = 3;
      const n = 4;
      for (let i = 0; i <= n; i++) {
        g.beginPath(); g.moveTo(0, (i * s) / n); g.lineTo(s, (i * s) / n); g.stroke();
        for (let j = 0; j <= n; j++) {
          const off = i % 2 ? s / n / 2 : 0;
          g.beginPath(); g.moveTo(off + (j * s) / n, (i * s) / n); g.lineTo(off + (j * s) / n, ((i + 1) * s) / n); g.stroke();
        }
      }
    }, [rx, ry]),
  walk: (rx: number, ry: number) => make("walk", 128, (g, s) => noise(g, s, "#d9c9a8", 40, 2000, 9), [rx, ry]),
  grass: (rx: number, ry: number) =>
    make("grass", 256, (g, s) => {
      noise(g, s, "#5f8a45", 70, 14000, 11);
      const r = rng(13);
      for (let i = 0; i < 900; i++) {
        g.strokeStyle = r() > 0.5 ? "rgba(40,80,30,0.5)" : "rgba(140,180,90,0.45)";
        const x = r() * s, y = r() * s;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 3 - r() * 4); g.stroke();
      }
    }, [rx, ry]),
  soil: (rx: number, ry: number) => make("soil", 256, (g, s) => noise(g, s, "#8a6f4e", 90, 9000, 17), [rx, ry]),
  hedge: () => make("hedge", 128, (g, s) => noise(g, s, "#3f6f35", 110, 4000, 19)),
  rubber: (rx: number, ry: number) => make("rubber", 128, (g, s) => noise(g, s, "#2f8f8a", 60, 2500, 23), [rx, ry]),
  wood: () =>
    make("wood", 128, (g, s) => {
      g.fillStyle = "#9a6a3c";
      g.fillRect(0, 0, s, s);
      for (let y = 0; y < s; y += 16) {
        g.fillStyle = "rgba(60,35,15,0.35)";
        g.fillRect(0, y, s, 2);
      }
    }),
  // חזית: טיח עם חלונות, קומה לכל שורה
  facade: (floors: number, bays: number) =>
    make(`facade${floors}x${bays}`, 512, (g, s) => {
      noise(g, s, "#e9e2d6", 30, 4000, 29);
      const fh = s / floors;
      const bw = s / bays;
      const r = rng(31);
      for (let f = 0; f < floors; f++)
        for (let b = 0; b < bays; b++) {
          const x = b * bw + bw * 0.22;
          const y = f * fh + fh * 0.22;
          g.fillStyle = "#6f6a63";
          g.fillRect(x - 2, y - 2, bw * 0.56 + 4, fh * 0.52 + 4);
          g.fillStyle = r() > 0.8 ? "#f1d58a" : "#2d3a48";
          g.fillRect(x, y, bw * 0.56, fh * 0.52);
          g.fillStyle = "rgba(255,255,255,0.18)";
          g.fillRect(x, y, bw * 0.56, fh * 0.12);
        }
      for (let f = 1; f < floors; f++) {
        g.fillStyle = "rgba(120,110,95,0.5)";
        g.fillRect(0, f * fh - 2, s, 3);
      }
    }),
  roof: () => make("roof", 128, (g, s) => noise(g, s, "#8d8a85", 50, 2500, 37)),
  glass: () =>
    make("glass", 64, (g, s) => {
      const gr = g.createLinearGradient(0, 0, s, s);
      gr.addColorStop(0, "#3b5468");
      gr.addColorStop(1, "#1d2a36");
      g.fillStyle = gr;
      g.fillRect(0, 0, s, s);
    }),
  hatch: (color: string, rx: number, ry: number) =>
    make(`hatch${color}`, 128, (g, s) => {
      g.fillStyle = "#f3f0ea";
      g.fillRect(0, 0, s, s);
      g.strokeStyle = color;
      g.lineWidth = 14;
      for (let i = -s; i < 2 * s; i += 32) {
        g.beginPath(); g.moveTo(i, 0); g.lineTo(i + s, s); g.stroke();
      }
    }, [rx, ry]),
  zebra: () =>
    make("zebra", 128, (g, s) => {
      g.fillStyle = "#4a4b4d";
      g.fillRect(0, 0, s, s);
      g.fillStyle = "#f4f4f0";
      for (let y = 0; y < s; y += 32) g.fillRect(0, y, s, 18);
    }),
  dash: (color: string) =>
    make(`dash${color}`, 64, (g, s) => {
      g.clearRect(0, 0, s, s);
      g.fillStyle = color;
      g.fillRect(0, 0, s / 2, s);
    }, [40, 1]),
  // זרימה בצינור: פסים עם חץ, ההיסט שלהם זז כשהמודל מונפש
  flow: () =>
    make("flow", 128, (g, s) => {
      g.fillStyle = "#ffffff";
      g.fillRect(0, 0, s, s);
      g.fillStyle = "rgba(0,0,0,0.28)";
      g.beginPath();
      g.moveTo(s * 0.2, s * 0.15);
      g.lineTo(s * 0.55, s * 0.5);
      g.lineTo(s * 0.2, s * 0.85);
      g.lineTo(s * 0.35, s * 0.85);
      g.lineTo(s * 0.7, s * 0.5);
      g.lineTo(s * 0.35, s * 0.15);
      g.closePath();
      g.fill();
    }, [30, 1]),
  sky: () =>
    make("sky", 256, (g, s) => {
      const gr = g.createLinearGradient(0, 0, 0, s);
      gr.addColorStop(0, "#9cc3e4");
      gr.addColorStop(0.6, "#dbe8f1");
      gr.addColorStop(1, "#f4f1ea");
      g.fillStyle = gr;
      g.fillRect(0, 0, s, s);
    }),
};
