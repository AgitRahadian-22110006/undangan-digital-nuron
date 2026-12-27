import { useEffect, useRef, useState } from "react";
import { invitationData as D } from "./data/invitationData";
import { boothSupabase as supabase } from "./lib/boothClient";

const BUCKET = "photobooth";
const THEMES = [["Navy", "#06123d", "#e3c57a"], ["Gading", "#f8f3e6", "#7d5f1d"], ["Marun", "#4a1216", "#efd195"]];
const NO_CAM = "Kamera tidak bisa dibuka. Izinkan akses kamera, buka di Chrome/Safari, atau pakai tombol foto di bawah.";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const canvas = (width, height) => Object.assign(document.createElement("canvas"), { width, height });
const toBlob = (c) => new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
const publicUrl = (p) => supabase.storage.from(BUCKET).getPublicUrl(p).data.publicUrl;

// isi kotak penuh (potong tengah)
function cover(x, img, dx, dy, dw, dh) {
  const w = img.videoWidth || img.width, h = img.videoHeight || img.height;
  const s = Math.max(dw / w, dh / h), sw = dw / s, sh = dh / s;
  x.drawImage(img, (w - sw) / 2, (h - sh) / 2, sw, sh, dx, dy, dw, dh);
}

async function compose(shots, [, bg, fg]) {
  await document.fonts?.load('120px "Great Vibes"').catch(() => {});
  const n = shots.length, h = n === 1 ? 1236 : 656;
  const c = canvas(1080, 48 + n * h + (n - 1) * 24 + 336), x = c.getContext("2d");
  x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
  shots.forEach((s, i) => cover(x, s, 48, 48 + i * (h + 24), 984, h));
  x.strokeStyle = fg; x.lineWidth = 4; x.strokeRect(20, 20, 1040, c.height - 40);
  x.fillStyle = fg; x.textAlign = "center";
  const y = c.height - 336;
  x.font = "30px Montserrat, sans-serif"; x.fillText("THE WEDDING OF", 540, y + 76);
  x.font = '120px "Great Vibes", cursive'; x.fillText(D.meta.shareNames, 540, y + 196, 960);
  x.font = "36px Montserrat, sans-serif"; x.fillText(D.event.akad.dayDate, 540, y + 268);
  return toBlob(c);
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
      <div className="grid grid-cols-3 gap-2">
        {items.map((f) => (
          <button key={f.name} onClick={() => setZoom(f.name)}>
            <img src={publicUrl(`${D.slug}/thumb/${f.name}`)} alt="" loading="lazy" className="aspect-2/3 w-full rounded-lg object-cover" />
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
  const [count, setCount] = useState(1);
  const [theme, setTheme] = useState(0);
  const [facing, setFacing] = useState("user");
  const [shots, setShots] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [tick, setTick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(false);
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);
  const video = useRef(null);
  const slot = count === 1 ? 1236 : 656;

  useEffect(() => {
    if (view !== "camera") return;
    let stream, stop = false;
    setMsg("");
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
    compose(shots, THEMES[theme]).then((blob) => {
      if (stop) return;
      url = URL.createObjectURL(blob);
      setPhoto({ blob, url });
      setSent(false);
    });
    return () => { stop = true; if (url) URL.revokeObjectURL(url); };
  }, [shots, theme]);

  const open = (list) => { setPhoto(null); setShots(list); setMsg(""); setView("result"); };

  const grab = () => {
    const c = canvas(984, slot), x = c.getContext("2d");
    if (facing === "user") { x.translate(c.width, 0); x.scale(-1, 1); }
    cover(x, video.current, 0, 0, c.width, c.height);
    return c;
  };

  const shoot = async () => {
    if (!video.current?.videoWidth) return;
    setBusy(true);
    const list = [];
    for (let i = 0; i < count; i++) {
      for (let t = 3; t > 0; t--) { setTick(t); await sleep(900); }
      setTick(0); setFlash(true); list.push(grab()); await sleep(250); setFlash(false);
    }
    setBusy(false);
    open(list);
  };

  const fromFiles = async (e) => {
    const files = [...e.target.files].slice(0, count);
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

  const frames = (
    <div className="my-4 flex justify-center gap-3">
      {THEMES.map(([label, bg, fg], i) => (
        <button key={label} onClick={() => setTheme(i)} style={{ background: bg, color: fg, borderColor: fg }} className={`rounded-full border-2 px-4 py-2 text-xs ${theme === i ? "ring-4 ring-gold/50" : "opacity-60"}`}>{label}</button>
      ))}
    </div>
  );

  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 py-8 text-center">
      {view === "home" && (
        <div className="space-y-4">
          <p className="text-xs uppercase tracking-[.3em] text-gold">Photobooth Virtual</p>
          <h1 className="font-script gold-text py-2 text-6xl">{D.meta.shareNames}</h1>
          <p className="text-sm">{D.event.akad.dayDate}</p>
          <input className="input-lux" placeholder="Nama kamu" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
          <div className="flex justify-center gap-2">
            {[[1, "1 Foto"], [3, "Strip 3 Foto"]].map(([n, label]) => (
              <button key={n} onClick={() => setCount(n)} className={count === n ? "btn-gold" : "btn-line"}>{label}</button>
            ))}
          </div>
          <p className="text-xs text-gold">Pilih bingkai</p>
          {frames}
          <button className="btn-gold w-full" onClick={() => setView("camera")}>Mulai Foto</button>
          {supabase && <button className="btn-line w-full" onClick={() => setView("gallery")}>Lihat Galeri Tamu</button>}
          <a href="/" className="block text-xs underline">Buka undangan</a>
        </div>
      )}
      {view === "camera" && (
        <>
          <div className="relative overflow-hidden rounded-2xl">
            <video ref={video} autoPlay playsInline muted className={`w-full bg-black object-cover ${count === 1 ? "aspect-984/1236" : "aspect-984/656"} ${facing === "user" ? "-scale-x-100" : ""}`} />
            {tick > 0 && <span className="legible absolute inset-0 grid place-items-center text-8xl font-bold text-white">{tick}</span>}
            {flash && <span className="absolute inset-0 bg-white" />}
          </div>
          <p className="my-3 text-sm">{msg || (count > 1 ? "3 foto otomatis, ganti gaya tiap hitungan" : "Siap? Senyum!")}</p>
          <button className="btn-gold w-full disabled:opacity-50" disabled={busy || !!msg} onClick={shoot}>Jepret</button>
          {!busy && (
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <button className="btn-line" onClick={() => setView("home")}>Kembali</button>
              <button className="btn-line" onClick={() => setFacing(facing === "user" ? "environment" : "user")}>Balik kamera</button>
              <label className="btn-line">Pakai foto dari HP<input type="file" accept="image/*" multiple={count > 1} hidden onChange={fromFiles} /></label>
            </div>
          )}
        </>
      )}
      {view === "result" && (
        <>
          {photo ? <img src={photo.url} alt="Hasil foto" className="mx-auto max-h-[65dvh] max-w-full rounded-xl" /> : <p>Menyusun foto…</p>}
          {frames}
          <div className="space-y-3">
            {supabase && <button className="btn-gold w-full disabled:opacity-50" disabled={!photo || busy || sent} onClick={send}>{busy ? "Mengirim…" : sent ? "Sudah terkirim" : "Kirim ke Galeri"}</button>}
            <button className="btn-line w-full" disabled={!photo} onClick={save}>Simpan / Bagikan</button>
            <button className="btn-line w-full" disabled={busy} onClick={() => setView("camera")}>Foto lagi</button>
            {supabase && <button className="text-xs underline" disabled={busy} onClick={() => setView("gallery")}>Lihat galeri</button>}
            <p className="text-sm">{msg}</p>
          </div>
        </>
      )}
      {view === "gallery" && <Gallery name={name} back={() => setView("home")} />}
    </main>
  );
}