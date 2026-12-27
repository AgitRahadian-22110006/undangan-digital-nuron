import { useEffect, useRef, useState } from "react";
import { invitationData as D } from "./data/invitationData";
import { boothSupabase as supabase } from "./lib/boothClient";

const BUCKET = "photobooth";
const NO_CAM = "Kamera tidak bisa dibuka. Izinkan akses kamera, buka di Chrome/Safari, atau pakai foto dari HP.";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const canvas = (width, height) => Object.assign(document.createElement("canvas"), { width, height });
const toBlob = (c) => new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
const publicUrl = (p) => supabase.storage.from(BUCKET).getPublicUrl(p).data.publicUrl;

// kotak foto: [x, y, lebar, tinggi] pada kanvas selebar 1080
const grid = (cols, rows, w, h, x0 = 48, y0 = 48) => Array.from({ length: cols * rows }, (_, i) => [x0 + (i % cols) * (w + 24), y0 + Math.floor(i / cols) * (h + 24), w, h]);
const LAYOUTS = [
  { name: "Potret", h: 1620, slots: grid(1, 1, 984, 1236) },
  { name: "Polaroid", h: 1360, slots: grid(1, 1, 940, 940, 70, 70) },
  { name: "Strip 3", h: 2400, slots: grid(1, 3, 984, 656) },
  { name: "Strip 4", h: 2400, slots: grid(1, 4, 984, 500) },
  { name: "Kolase 4", h: 1620, slots: grid(2, 2, 480, 600) },
  { name: "Editorial", h: 1620, slots: [[48, 48, 984, 800], ...grid(2, 1, 480, 400, 48, 872)] },
];
const THEMES = [["Navy", "#06123d", "#e3c57a"], ["Gading", "#f8f3e6", "#7d5f1d"], ["Marun", "#4a1216", "#efd195"], ["Hitam", "#0d0d0d", "#f2f2f2"], ["Sage", "#3d4c40", "#eadfbf"]];
// [nama, filter pratinjau CSS, olah piksel (ctx.filter tidak didukung semua HP)]
const FILTERS = [
  ["Asli", "none", null],
  ["Cerah", "brightness(1.08) saturate(1.08)", (r, g, b) => [r * 1.07 + 8, g * 1.07 + 8, b * 1.07 + 8]],
  ["Hangat", "sepia(.25) saturate(1.1)", (r, g, b) => [r * 1.07 + 8, g * 1.01 + 3, b * 0.9]],
  ["Film", "sepia(.15) contrast(.9) brightness(1.08)", (r, g, b) => [r * 0.86 + 30, g * 0.86 + 24, b * 0.82 + 24]],
  ["Hitam Putih", "grayscale(1)", (r, g, b) => { const v = (r * 0.3 + g * 0.59 + b * 0.11) * 1.08 - 6; return [v, v, v]; }],
];
const SAMPLES = ["w21", "w18", "w22", "w20"].map((n) => `/images/thumb/${n}.jpeg`);
const loadImg = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

// isi kotak penuh (potong tengah)
function cover(x, img, dx, dy, dw, dh) {
  const w = img.videoWidth || img.width, h = img.videoHeight || img.height;
  const s = Math.max(dw / w, dh / h), sw = dw / s, sh = dh / s;
  x.drawImage(img, (w - sw) / 2, (h - sh) / 2, sw, sh, dx, dy, dw, dh);
}

async function compose(shots, layout, [, bg, fg], [, , fx], scale = 1) {
  await document.fonts?.load('112px "Great Vibes"').catch(() => {});
  const H = layout.h, c = canvas(1080 * scale, H * scale), x = c.getContext("2d");
  x.scale(scale, scale);
  x.fillStyle = bg; x.fillRect(0, 0, 1080, H);
  layout.slots.forEach(([sx, sy, sw, sh], n) => {
    const img = shots[n % shots.length];
    if (img) cover(x, img, sx, sy, sw, sh);
    else { x.fillStyle = "#8887"; x.fillRect(sx, sy, sw, sh); }
    if (!fx) return;
    const d = x.getImageData(sx * scale, sy * scale, sw * scale, sh * scale), p = d.data;
    for (let i = 0; i < p.length; i += 4) [p[i], p[i + 1], p[i + 2]] = fx(p[i], p[i + 1], p[i + 2]);
    x.putImageData(d, sx * scale, sy * scale);
  });
  const diamond = (a, b, r) => { x.beginPath(); x.moveTo(a, b - r); x.lineTo(a + r, b); x.lineTo(a, b + r); x.lineTo(a - r, b); x.fill(); };
  x.strokeStyle = x.fillStyle = fg;
  x.lineWidth = 4; x.strokeRect(18, 18, 1044, H - 36);
  x.lineWidth = 1.5; x.strokeRect(30, 30, 1020, H - 60);
  layout.slots.forEach((s) => x.strokeRect(...s));
  [[24, 24], [1056, 24], [24, H - 24], [1056, H - 24]].forEach(([a, b]) => diamond(a, b, 16));
  const top = Math.max(...layout.slots.map(([, y, , h]) => y + h)), f = H - top;
  x.textAlign = "center";
  x.font = "26px Montserrat, sans-serif"; x.fillText("T H E   W E D D I N G   O F", 540, top + f * 0.22);
  x.font = '112px "Great Vibes", cursive'; x.fillText(D.meta.shareNames, 540, top + f * 0.58, 940);
  x.fillRect(340, top + f * 0.68, 170, 2); x.fillRect(570, top + f * 0.68, 170, 2); diamond(540, top + f * 0.68 + 1, 9);
  x.font = "30px Montserrat, sans-serif"; x.fillText(D.event.akad.dayDate.toUpperCase(), 540, top + f * 0.84);
  return c;
}

async function upload(blob, name) {
  const who = name.replace(/[^a-z0-9 ]/gi, "").trim().replace(/ +/g, "-").slice(0, 30) || "Tamu";
  const file = `${Date.now()}_${who}_${Math.random().toString(36).slice(2, 6)}.jpg`;
  const bmp = await createImageBitmap(blob);
  const t = canvas(360, Math.round((360 * bmp.height) / bmp.width));
  t.getContext("2d").drawImage(bmp, 0, 0, t.width, t.height);
  // versi kecil diunggah dulu agar daftar galeri selalu punya thumbnail
  for (const [path, body] of [[`${D.slug}/thumb/${file}`, await toBlob(t)], [`${D.slug}/${file}`, blob]]) {
    const { error } = await supabase.storage.from(BUCKET).upload(path, body, { contentType: "image/jpeg", cacheControl: "31536000" });
    if (error) throw error;
  }
}

function Gallery({ name, back }) {
  const [items, setItems] = useState([]);
  const [next, setNext] = useState(0);
  const [more, setMore] = useState(false);
  const [zoom, setZoom] = useState(null);
  const [msg, setMsg] = useState("Memuat…");
  const load = async (offset = 0) => {
    const { data, error } = await supabase.storage.from(BUCKET).list(D.slug, { limit: 60, offset, sortBy: { column: "name", order: "desc" } });
    if (error) return setMsg("Galeri belum bisa dimuat. Cek sinyal lalu coba lagi.");
    const files = data.filter((f) => f.id);
    setItems((old) => (offset ? [...old, ...files] : files));
    setNext(offset + data.length);
    setMore(data.length === 60);
    setMsg(files.length || offset ? "" : "Belum ada foto. Jadilah yang pertama!");
  };
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    setMsg("Mengirim…");
    try {
      const bmp = await createImageBitmap(f), s = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
      const c = canvas(Math.round(bmp.width * s), Math.round(bmp.height * s));
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      await upload(await toBlob(c), name);
      await load();
    } catch { setMsg("Gagal mengirim. Coba lagi saat sinyal bagus."); }
  };

  return (
    <>
      <h2 className="font-script gold-text text-5xl">Galeri Tamu</h2>
      <div className="my-5 flex flex-wrap justify-center gap-2">
        <button className="btn-line" onClick={back}>Kembali</button>
        <button className="btn-line" onClick={() => load()}>Muat ulang</button>
        <label className="btn-line">Kirim foto dari HP<input type="file" accept="image/*" hidden onChange={add} /></label>
      </div>
      <p className="mb-3 text-sm">{msg}</p>
      <div className="columns-3 gap-2">
        {items.map((f) => (
          <button key={f.name} onClick={() => setZoom(f.name)} className="mb-2 block w-full break-inside-avoid">
            <img src={publicUrl(`${D.slug}/thumb/${f.name}`)} alt="" loading="lazy" className="w-full rounded-lg" />
            <span className="block truncate text-[11px]">{f.name.split("_")[1]?.replace(/-/g, " ")}</span>
          </button>
        ))}
      </div>
      {more && <button className="btn-line mt-5" onClick={() => load(next)}>Muat lagi</button>}
      {zoom && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-black/95 p-4" onClick={() => setZoom(null)}>
          <img src={publicUrl(`${D.slug}/${zoom}`)} alt="" className="max-h-[85dvh] max-w-full" />
          <p className="text-xs">Tekan lama foto untuk menyimpan · ketuk di luar foto untuk menutup</p>
        </div>
      )}
    </>
  );
}

export default function Photobooth() {
  const [view, setView] = useState("home");
  const [name, setName] = useState(() => new URLSearchParams(window.location.search).get("to") || "");
  const [layout, setLayout] = useState(0);
  const [theme, setTheme] = useState(0);
  const [filter, setFilter] = useState(0);
  const [timer, setTimer] = useState(0);
  const [facing, setFacing] = useState("user");
  const [previews, setPreviews] = useState([]);
  const [zoom, setZoom] = useState(null);
  const [taken, setTaken] = useState(0);
  const [shots, setShots] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [tick, setTick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(false);
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);
  const video = useRef(null);
  const L = LAYOUTS[layout];
  const [, , slotW, slotH] = L.slots[Math.min(taken, L.slots.length - 1)];

  // contoh tiap kolase memakai foto prewedding
  useEffect(() => {
    if (view !== "home") return;
    let stop = false;
    Promise.all(SAMPLES.map(loadImg)).then(async (imgs) => {
      const list = [];
      for (const [i, l] of LAYOUTS.entries()) {
        const order = [...imgs.slice(i % 4), ...imgs.slice(0, i % 4)];
        list.push((await compose(order, l, THEMES[theme], FILTERS[0], 0.25)).toDataURL("image/jpeg", 0.8));
      }
      if (!stop) setPreviews(list);
    });
    return () => { stop = true; };
  }, [view, theme]);

  useEffect(() => {
    if (view !== "camera") return;
    let stream, stop = false;
    setMsg(""); setTaken(0);
    if (!navigator.mediaDevices) return setMsg(NO_CAM);
    navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } } })
      .then((s) => {
        if (stop) return s.getTracks().forEach((t) => t.stop());
        stream = s;
        video.current.srcObject = s;
      })
      .catch(() => setMsg(NO_CAM));
    return () => { stop = true; stream?.getTracks().forEach((t) => t.stop()); };
  }, [view, facing]);

  useEffect(() => {
    if (!shots.length) return;
    let stop = false, url;
    compose(shots, LAYOUTS[layout], THEMES[theme], FILTERS[filter]).then(toBlob).then((blob) => {
      if (stop) return;
      url = URL.createObjectURL(blob);
      setPhoto({ blob, url });
      setSent(false); setMsg("");
    });
    return () => { stop = true; if (url) URL.revokeObjectURL(url); };
  }, [shots, layout, theme, filter]);

  const open = (list) => { setPhoto(null); setShots(list); setMsg(""); setView("result"); };

  const shoot = async () => {
    if (!video.current?.videoWidth) return;
    setBusy(true);
    const list = [];
    for (const [, , w, h] of L.slots) {
      setTaken(list.length);
      for (let t = [3, 5][timer]; t > 0; t--) { setTick(t); await sleep(900); }
      setTick(0); setFlash(true);
      const c = canvas(w, h), x = c.getContext("2d");
      if (facing === "user") { x.translate(w, 0); x.scale(-1, 1); }
      cover(x, video.current, 0, 0, w, h);
      list.push(c);
      await sleep(350); setFlash(false);
    }
    setBusy(false);
    open(list);
  };

  const fromFiles = async (e) => {
    const files = [...e.target.files].slice(0, L.slots.length);
    e.target.value = "";
    if (!files.length) return;
    try { open(await Promise.all(files.map((f) => createImageBitmap(f)))); }
    catch { setMsg("Foto tidak bisa dibaca, coba foto lain."); }
  };

  const save = () => {
    const f = new File([photo.blob], `photobooth-${D.slug}-${Date.now()}.jpg`, { type: "image/jpeg" });
    if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {});
    Object.assign(document.createElement("a"), { href: photo.url, download: f.name }).click();
  };

  const send = async () => {
    setBusy(true); setMsg("");
    try { await upload(photo.blob, name); setSent(true); setMsg("Terkirim ke galeri 🎉"); }
    catch { setMsg("Gagal mengirim. Simpan dulu, lalu kirim lewat Galeri saat sinyal bagus."); }
    setBusy(false);
  };

  const chips = (items, value, set, style) => (
    <div className="scroll-slim overflow-x-auto">
      <div className="mx-auto flex w-max gap-2 p-1">
        {items.map((it, i) => (
          <button key={it[0]} disabled={busy} onClick={() => set(i)} style={style?.(it)} className={`shrink-0 rounded-full border px-4 py-2 text-xs ${value === i ? "border-gold ring-2 ring-gold/60" : "border-gold/30 opacity-70"}`}>{it[0]}</button>
        ))}
      </div>
    </div>
  );
  const themes = chips(THEMES, theme, setTheme, ([, background, color]) => ({ background, color }));

  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 py-8 text-center">
      {view === "home" && (
        <div className="space-y-4">
          <p className="text-[11px] uppercase tracking-[.4em] text-gold">Photobooth</p>
          <h1 className="font-script gold-text py-2 text-6xl">{D.meta.shareNames}</h1>
          <p className="text-xs uppercase tracking-[.2em]">{D.event.akad.dayDate}</p>
          <h2 className="font-serif pt-2 text-2xl text-gold-lt">Pilih gaya kolase</h2>
          <div className="grid grid-cols-3 gap-2">
            {LAYOUTS.map((l, i) => (
              <button key={l.name} onClick={() => (layout === i ? setZoom(previews[i]) : setLayout(i))} className={`rounded-xl border p-1.5 ${layout === i ? "border-gold bg-white/10 ring-2 ring-gold/60" : "border-gold/20"}`}>
                <span className="flex h-36 items-center justify-center">{previews[i] && <img src={previews[i]} alt={`Contoh ${l.name}`} className="max-h-full max-w-full rounded" />}</span>
                <span className="mt-1 block text-xs">{l.name}</span>
                <span className="block text-[10px] opacity-60">{l.slots.length} foto</span>
              </button>
            ))}
          </div>
          <p className="text-[11px] opacity-60">Ketuk lagi pilihan Anda untuk memperbesar contoh</p>
          {themes}
          <input className="input-lux text-center" placeholder="Nama kamu" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
          <button className="btn-gold w-full" onClick={() => setView("camera")}>Mulai Foto</button>
          {supabase && <button className="btn-line w-full" onClick={() => setView("gallery")}>Lihat Galeri Tamu</button>}
          <a href="/" className="block text-xs underline">Buka undangan</a>
        </div>
      )}
      {view === "camera" && (
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-[.25em] text-gold">{L.name} · Foto {Math.min(taken + 1, L.slots.length)} / {L.slots.length}</p>
          <div className="frame overflow-hidden rounded-2xl p-1.5">
            <div className="relative overflow-hidden rounded-xl">
              <video ref={video} autoPlay playsInline muted style={{ aspectRatio: slotW / slotH, filter: FILTERS[filter][1] }} className={`w-full bg-black object-cover ${facing === "user" ? "-scale-x-100" : ""}`} />
              {tick > 0 && <span className="legible absolute inset-0 grid place-items-center text-8xl font-bold text-white">{tick}</span>}
              {flash && <span className="absolute inset-0 bg-white" />}
            </div>
          </div>
          {msg && <p className="text-sm">{msg}</p>}
          {chips(FILTERS, filter, setFilter)}
          {chips([["3 detik"], ["5 detik"]], timer, setTimer)}
          <button aria-label="Jepret" disabled={busy || !!msg} onClick={shoot} className="mx-auto block h-20 w-20 rounded-full border-4 border-gold bg-white/90 ring-4 ring-gold/30 active:scale-95 disabled:opacity-40" />
          {!busy && (
            <div className="flex flex-wrap justify-center gap-2">
              <button className="btn-line" onClick={() => setView("home")}>Kembali</button>
              <button className="btn-line" onClick={() => setFacing(facing === "user" ? "environment" : "user")}>Balik kamera</button>
              <label className="btn-line">Foto dari HP<input type="file" accept="image/*" multiple={L.slots.length > 1} hidden onChange={fromFiles} /></label>
            </div>
          )}
        </div>
      )}
      {view === "result" && (
        <div className="space-y-3">
          {photo ? <img src={photo.url} alt="Hasil foto" className="rise-in mx-auto max-h-[60dvh] max-w-full rounded-lg shadow-2xl" /> : <p>Menyusun foto…</p>}
          {chips(LAYOUTS.map((l) => [l.name]), layout, setLayout)}
          {themes}
          {chips(FILTERS, filter, setFilter)}
          {supabase && <button className="btn-gold w-full disabled:opacity-50" disabled={!photo || busy || sent} onClick={send}>{busy ? "Mengirim…" : sent ? "Sudah terkirim" : "Kirim ke Galeri"}</button>}
          <button className="btn-line w-full" disabled={!photo} onClick={save}>Simpan / Bagikan</button>
          <button className="btn-line w-full" disabled={busy} onClick={() => setView("camera")}>Foto ulang</button>
          <button className="text-xs underline" disabled={busy} onClick={() => setView("home")}>Ke halaman awal</button>
          <p className="text-sm">{msg}</p>
        </div>
      )}
      {view === "gallery" && <Gallery name={name} back={() => setView("home")} />}
      {zoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-6" onClick={() => setZoom(null)}>
          <img src={zoom} alt="Contoh kolase" className="h-[85dvh] max-w-full object-contain" />
        </div>
      )}
    </main>
  );
}