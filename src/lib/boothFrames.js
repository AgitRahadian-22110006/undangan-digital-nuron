import { invitationData as D } from "../data/invitationData";

const grid = (cols, rows, w, h, x0 = 48, y0 = 48) => Array.from({ length: cols * rows }, (_, i) => [x0 + (i % cols) * (w + 24), y0 + Math.floor(i / cols) * (h + 24), w, h]);
const as = (shape, list) => list.map((s) => [...s, shape]);

// slot: [x, y, lebar, tinggi, bentuk]
export const LAYOUTS = [
  { name: "Potret", h: 1620, slots: grid(1, 1, 984, 1236) },
  { name: "Polaroid", h: 1360, slots: grid(1, 1, 940, 940, 70, 70) },
  { name: "Bulat", h: 1400, slots: [[90, 90, 900, 900, "oval"]] },
  { name: "Oval", h: 1620, slots: [[140, 80, 800, 1150, "oval"]] },
  { name: "Kubah", h: 1620, slots: [[90, 90, 900, 1150, "arch"]] },
  { name: "Hati", h: 1360, slots: [[70, 80, 940, 900, "heart"]] },
  { name: "Strip 3", h: 2400, slots: grid(1, 3, 984, 656) },
  { name: "Strip 4", h: 2400, slots: grid(1, 4, 984, 500) },
  { name: "Trio Bulat", h: 2400, slots: as("oval", grid(1, 3, 656, 656, 212, 70)) },
  { name: "Trio Kubah", h: 1400, slots: as("arch", [[60, 120, 304, 860], [388, 60, 304, 960], [716, 120, 304, 860]]) },
  { name: "Kolase 4", h: 1620, slots: grid(2, 2, 480, 600) },
  { name: "Kolase Bulat", h: 1400, slots: as("oval", grid(2, 2, 456, 456, 72, 72)) },
  { name: "Editorial", h: 1620, slots: [[48, 48, 984, 800], ...grid(2, 1, 480, 400, 48, 872)] },
  { name: "Keluarga", h: 1750, slots: as("oval", [[190, 80, 700, 880], [90, 990, 360, 360], [630, 990, 360, 360]]) },
];
export const THEMES = [["Navy", "#06123d", "#e3c57a"], ["Gading", "#f8f3e6", "#8a6a22"], ["Marun", "#4a1216", "#efd195"], ["Hitam", "#0d0d0d", "#e9d9ae"], ["Sage", "#3d4c40", "#eadfbf"], ["Zamrud", "#0b3d2e", "#e6c77e"], ["Blush", "#f3ded9", "#8a4b52"], ["Putih", "#ffffff", "#a8843c"], ["Terakota", "#8f4a32", "#f6e3c5"], ["Plum", "#2e1437", "#e8c6a0"]];
export const FRAMES = ["Klasik", "Bunga", "Daun", "Melati", "Art Deco", "Kawung", "Mutiara", "Polos"];

export function shapeD(shape, x, y, w, h) {
  const r = x + w, b = y + h, cx = x + w / 2, cy = y + h / 2;
  if (shape === "oval") return `M${x} ${cy}a${w / 2} ${h / 2} 0 1 0 ${w} 0a${w / 2} ${h / 2} 0 1 0 ${-w} 0Z`;
  if (shape === "arch") { const a = Math.min(w / 2, h / 2); return `M${x} ${b}V${y + a}A${w / 2} ${a} 0 0 1 ${r} ${y + a}V${b}Z`; }
  if (shape === "heart") return `M${cx} ${y + h * 0.22}C${cx - w * 0.12} ${y - h * 0.06} ${x} ${y - h * 0.02} ${x} ${y + h * 0.34}C${x} ${y + h * 0.62} ${cx - w * 0.2} ${y + h * 0.8} ${cx} ${b}C${cx + w * 0.2} ${y + h * 0.8} ${r} ${y + h * 0.62} ${r} ${y + h * 0.34}C${r} ${y - h * 0.02} ${cx + w * 0.12} ${y - h * 0.06} ${cx} ${y + h * 0.22}Z`;
  return `M${x} ${y}H${r}V${b}H${x}Z`;
}

export function cover(x, img, dx, dy, dw, dh) {
  const w = img.videoWidth || img.width, h = img.videoHeight || img.height;
  const s = Math.max(dw / w, dh / h), sw = dw / s, sh = dh / s;
  x.drawImage(img, (w - sw) / 2, (h - sh) / 2, sw, sh, dx, dy, dw, dh);
}

const oval = (x, a, b, rx, ry = rx, rot = 0) => { x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, Math.PI * 2); x.fill(); };
const leaf = (x, a, b, len, ang, color) => {
  x.save(); x.translate(a, b); x.rotate(ang); x.fillStyle = color;
  x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len / 2, -len * 0.36, len, 0); x.quadraticCurveTo(len / 2, len * 0.36, 0, 0); x.fill();
  x.restore();
};
const flower = (x, a, b, r, petal, fg) => {
  x.save(); x.lineWidth = 2; x.strokeStyle = fg;
  [[8, 1, 0], [6, 0.66, 0.4], [4, 0.38, 0.1]].forEach(([n, k, off]) => {
    for (let i = 0; i < n; i++) {
      const t = off + (i * Math.PI * 2) / n;
      x.fillStyle = petal; oval(x, a + Math.cos(t) * r * k * 0.5, b + Math.sin(t) * r * k * 0.5, r * k * 0.55, r * k * 0.42, t); x.stroke();
    }
  });
  x.fillStyle = fg; oval(x, a, b, r * 0.13);
  x.restore();
};
const bouquet = (x, fg, s) => {
  x.save(); x.scale(s, s);
  [[260, 30, -0.05], [190, 100, 0.3], [30, 265, 1.62], [100, 190, 1.25], [150, 150, 0.8]].forEach(([a, b, t], i) => leaf(x, a - Math.cos(t) * 100, b - Math.sin(t) * 100, 135, t, i % 2 ? "#8fa58a" : "#5f7a63"));
  flower(x, 72, 72, 88, "#f6d5d1", fg); flower(x, 190, 48, 50, "#fff6ec", fg); flower(x, 48, 190, 50, "#fff6ec", fg);
  [[245, 75], [268, 55], [75, 245], [55, 268], [165, 115]].forEach(([a, b]) => { x.fillStyle = fg; oval(x, a, b, 8); });
  x.restore();
};
const corners = (x, H, draw) => [[0, 0, 1, 1], [1080, H, -1, -1], [1080, 0, -1, 1], [0, H, 1, -1]].forEach(([a, b, sx, sy], i) => { x.save(); x.translate(a, b); x.scale(sx, sy); draw(i); x.restore(); });
const along = (H, m, step, fn) => {
  for (let a = m; a <= 1080 - m; a += step) { fn(a, m, 0); fn(a, H - m, 0); }
  for (let b = m + step; b <= H - m - step; b += step) { fn(m, b, 1); fn(1080 - m, b, 1); }
};
const lines = (x) => { x.lineWidth = 4; x.strokeRect(18, 18, 1044, x.H - 36); x.lineWidth = 1.5; x.strokeRect(32, 32, 1016, x.H - 64); };

const DECOR = {
  Klasik: (x, H, fg) => { lines(x); corners(x, H, () => { x.fillStyle = fg; oval(x, 25, 25, 13); x.strokeRect(10, 10, 62, 62); }); },
  Bunga: (x, H, fg) => { lines(x); corners(x, H, (i) => bouquet(x, fg, i < 2 ? 1 : 0.5)); },
  Daun: (x, H, fg) => {
    lines(x);
    [34, 1046].forEach((a) => { for (let b = 90, i = 0; b < H - 90; b += 46, i++) leaf(x, a, b, 62, Math.PI / 2 + (i % 2 ? 0.6 : -0.6), i % 3 ? "#7f9a7c" : fg); });
    corners(x, H, () => [0, 0.4, 0.8, 1.2, 1.57].forEach((t, i) => leaf(x, 25, 25, i % 2 ? 110 : 160, t, i % 2 ? fg : "#5f7a63")));
  },
  Melati: (x, H, fg) => {
    lines(x);
    const bud = (a, b, t) => { x.fillStyle = "#fffdf4"; x.strokeStyle = "#b9a96f"; x.lineWidth = 1; oval(x, a, b, 9, 15, t); x.stroke(); };
    for (let s = 0; s < 4; s++) for (let i = 0; i <= 12; i++) { const t = i / 12; bud(30 + s * 255 + t * 255, 24 + Math.sin(t * Math.PI) * 42, -Math.cos(t * Math.PI)); }
    [30, 1050].forEach((a) => { const end = H * 0.42; for (let b = 45; b < end; b += 25) bud(a, b, b % 50 < 25 ? 0.5 : -0.5); flower(x, a, end + 25, 34, "#b3293f", fg); });
  },
  "Art Deco": (x, H, fg) => {
    lines(x);
    corners(x, H, () => {
      x.lineWidth = 3;
      [50, 90, 130, 150].forEach((r) => { x.beginPath(); x.arc(18, 18, r, 0, Math.PI / 2); x.stroke(); });
      for (let i = 0; i <= 6; i++) { const t = (i * Math.PI) / 12; x.beginPath(); x.moveTo(18, 18); x.lineTo(18 + 150 * Math.cos(t), 18 + 150 * Math.sin(t)); x.stroke(); }
    });
  },
  Kawung: (x, H) => along(H, 24, 43, (a, b) => { for (let i = 0; i < 4; i++) { const t = Math.PI / 4 + (i * Math.PI) / 2; oval(x, a + Math.cos(t) * 11, b + Math.sin(t) * 11, 12, 7, t); } }),
  Mutiara: (x, H) => { lines(x); along(H, 25, 30, (a, b) => { x.save(); x.fillStyle = "#fffaf0"; x.shadowColor = "#0007"; x.shadowBlur = 6; oval(x, a, b, 10); x.restore(); }); },
  Polos: () => {},
};

const tint = (hex, k) => "#" + hex.slice(1).match(/../g).map((v) => { const n = parseInt(v, 16); return Math.round(n + (k > 0 ? 255 - n : n) * k).toString(16).padStart(2, "0"); }).join("");

export async function compose(shots, layout, [, bg, fg], [, , fx], scale = 1, frame = "Klasik") {
  await document.fonts?.load('112px "Great Vibes"').catch(() => {});
  const H = layout.h, c = Object.assign(document.createElement("canvas"), { width: 1080 * scale, height: H * scale }), x = c.getContext("2d");
  x.scale(scale, scale);
  x.H = H;
  const back = x.createRadialGradient(540, H * 0.4, 100, 540, H / 2, H * 0.75);
  back.addColorStop(0, tint(bg, 0.08)); back.addColorStop(1, tint(bg, -0.15));
  x.fillStyle = back; x.fillRect(0, 0, 1080, H);
  const foil = x.createLinearGradient(0, 0, 1080, H);
  [fg, tint(fg, 0.55), fg, tint(fg, -0.15), tint(fg, 0.4), fg].forEach((col, i) => foil.addColorStop(i / 5, col));

  layout.slots.forEach(([sx, sy, sw, sh, shape], n) => {
    const img = shots[n % shots.length], path = new Path2D(shapeD(shape, sx, sy, sw, sh));
    x.save(); x.clip(path);
    x.fillStyle = "#8887"; x.fillRect(sx, sy, sw, sh);
    if (img) {
      // filter diolah di kanvas terpisah supaya tidak bocor ke luar bentuk
      const t = Object.assign(document.createElement("canvas"), { width: Math.round(sw * scale), height: Math.round(sh * scale) }), tx = t.getContext("2d");
      cover(tx, img, 0, 0, t.width, t.height);
      if (fx) {
        const d = tx.getImageData(0, 0, t.width, t.height), p = d.data;
        for (let i = 0; i < p.length; i += 4) [p[i], p[i + 1], p[i + 2]] = fx(p[i], p[i + 1], p[i + 2]);
        tx.putImageData(d, 0, 0);
      }
      x.drawImage(t, sx, sy, sw, sh);
    }
    x.restore();
    x.strokeStyle = foil; x.lineWidth = 5; x.stroke(path);
    if (frame !== "Polos") { x.lineWidth = 1.5; x.stroke(new Path2D(shapeD(shape, sx - 11, sy - 11, sw + 22, sh + 22))); }
  });

  x.strokeStyle = x.fillStyle = foil;
  DECOR[frame](x, H, fg);
  x.fillStyle = foil;
  const top = Math.max(...layout.slots.map(([, y, , h]) => y + h)), f = H - top;
  x.textAlign = "center";
  x.font = "26px Montserrat, sans-serif"; x.fillText("T H E   W E D D I N G   O F", 540, top + f * 0.22);
  x.font = '112px "Great Vibes", cursive'; x.fillText(D.meta.shareNames, 540, top + f * 0.55, 680);
  x.fillRect(340, top + f * 0.66, 170, 2); x.fillRect(570, top + f * 0.66, 170, 2); oval(x, 540, top + f * 0.66, 7);
  x.font = "30px Montserrat, sans-serif"; x.fillText(D.event.akad.dayDate.toUpperCase(), 540, top + f * 0.82, 620);
  return c;
}