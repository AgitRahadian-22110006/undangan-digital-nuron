import { useEffect, useRef, useState } from "react";
import { Mic } from "lucide-react";
import VoiceNote from "./VoiceNote";
import { invitationData as D } from "./data/invitationData";
import { boothSupabase as supabase } from "./lib/boothClient";
import { LAYOUTS, THEMES, FRAMES, compose, cover, shapeD } from "./lib/boothFrames";

const BUCKET = "photobooth";
const NO_CAM = "Kamera tidak bisa dibuka. Izinkan akses kamera, buka di Chrome atau Safari, atau pilih foto dari HP.";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const canvas = (width, height) => Object.assign(document.createElement("canvas"), { width, height });
const toBlob = (c) => new Promise((r) => c.toBlob(r, "image/jpeg", 0.85));
const publicUrl = (p) => supabase.storage.from(BUCKET).getPublicUrl(p).data.publicUrl;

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

const BAR = "sticky bottom-0 z-10 -mx-4 space-y-2 border-t border-gold/20 bg-black/70 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md";
const LINK = "min-h-11 px-3 text-sm underline underline-offset-4 opacity-80 disabled:opacity-40";

async function upload(blob, name, voice) {
  const who = name.replace(/[^a-z0-9 ]/gi, "").trim().replace(/ +/g, "-").slice(0, 30) || "Tamu";
  const base = `${Date.now()}_${who}_${Math.random().toString(36).slice(2, 6)}`;
  const file = `${base}.jpg`;
  const bmp = await createImageBitmap(blob);
  const t = canvas(360, Math.round((360 * bmp.height) / bmp.width));
  t.getContext("2d").drawImage(bmp, 0, 0, t.width, t.height);
  // versi kecil diunggah dulu agar daftar galeri selalu punya thumbnail
  const files = [[`${D.slug}/thumb/${file}`, await toBlob(t)], [`${D.slug}/${file}`, blob]];
  // voice note bernama sama dengan fotonya, supaya galeri bisa memasangkannya
  if (voice) files.unshift([`${D.slug}/voice/${base}.${voice.type.split("/")[1]}`, voice]);
  for (const [path, body] of files) {
    const { error } = await supabase.storage.from(BUCKET).upload(path, body, { contentType: body.type, cacheControl: "31536000" });
    if (error) throw error;
  }
}

const TIMERS = [["Tanpa timer", 0], ["3 detik", 3], ["5 detik", 5]];
const HOME = { view: "home", depth: 0 };

function TopBar({ title, onBack }) {
  return (
    <div className="flex items-center gap-2">
      <button className="min-h-11 w-24 shrink-0 rounded-full border border-gold/50 text-sm" onClick={onBack}>‹ Kembali</button>
      <p className="flex-1 font-serif text-lg text-gold-lt">{title}</p>
      <span className="w-24 shrink-0" />
    </div>
  );
}

// satu handler saja, supaya sekali ketuk tidak mundur dua layar
function Zoom({ src, close, note, audio }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center gap-3 bg-black/95 px-4 pb-6 pt-[max(1rem,env(safe-area-inset-top))]" onClick={(e) => !["IMG", "AUDIO"].includes(e.target.tagName) && close()}>
      <button className="min-h-11 self-end rounded-full border border-white/60 px-5 text-sm text-white">✕ Tutup</button>
      <img src={src} alt="Foto diperbesar" className="min-h-0 w-full flex-1 object-contain" />
      {audio && <audio controls src={audio} className="h-11 w-full max-w-md shrink-0" />}
      {note && <p className="text-sm text-white/80">{note}</p>}
    </div>
  );
}

function GalleryButton({ label, ...props }) {
  return (
    <button className="min-h-12 w-full rounded-full border border-gold bg-[#f8f3e6] px-4 font-serif text-lg tracking-wide text-ink shadow-lg shadow-black/30 active:scale-95 disabled:opacity-50" {...props}>
      {label}
    </button>
  );
}

function Section({ title, note, children }) {
  return (
    <section className="space-y-2">
      <div className="flex items-baseline justify-between px-1 text-left">
        <h2 className="font-serif text-lg text-gold-lt">{title}</h2>
        <span className="text-xs opacity-60">{note}</span>
      </div>
      {children}
    </section>
  );
}

function Gallery({ name, back, zoom, open }) {
  const [items, setItems] = useState([]);
  const [voices, setVoices] = useState({});
  const [next, setNext] = useState(0);
  const [more, setMore] = useState(false);
  const [msg, setMsg] = useState("Memuat foto…");
  const base = (file) => file.replace(/\.\w+$/, "");
  const load = async (offset = 0) => {
    if (!offset) supabase.storage.from(BUCKET).list(`${D.slug}/voice`, { limit: 1000, sortBy: { column: "name", order: "desc" } })
      .then(({ data }) => data && setVoices(Object.fromEntries(data.map((v) => [base(v.name), v.name]))));
    const { data, error } = await supabase.storage.from(BUCKET).list(D.slug, { limit: 60, offset, sortBy: { column: "name", order: "desc" } });
    if (error) return setMsg("Galeri belum bisa dimuat. Periksa sinyal, lalu muat ulang.");
    const files = data.filter((f) => f.id);
    setItems((old) => (offset ? [...old, ...files] : files));
    setNext(offset + data.length);
    setMore(data.length === 60);
    setMsg(files.length || offset ? "" : "Belum ada foto. Jadilah yang pertama.");
  };
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    const f = e.target.files[0];
    e.target.value = "";
    if (!f) return;
    setMsg("Mengirim foto…");
    try {
      const bmp = await createImageBitmap(f), s = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
      const c = canvas(Math.round(bmp.width * s), Math.round(bmp.height * s));
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      await upload(await toBlob(c), name);
      await load();
    } catch { setMsg("Foto gagal terkirim. Coba lagi saat sinyal lebih baik."); }
  };

  return (
    <div className="space-y-4">
      <TopBar title="Galeri Tamu" onBack={back} />
      <p className="text-sm opacity-80">{msg}</p>
      <div className="columns-3 gap-2">
        {items.map((f) => (
          <button key={f.name} onClick={() => open(f.name)} className="relative mb-2 block w-full break-inside-avoid">
            {voices[base(f.name)] && <span className="absolute right-1 top-1 rounded-full bg-black/70 p-1.5 text-gold-lt"><Mic size={12} aria-label="Ada voice note" /></span>}
            <img src={publicUrl(`${D.slug}/thumb/${f.name}`)} alt="" loading="lazy" className="w-full rounded-lg" />
            <span className="mt-1 block truncate text-xs opacity-70">{f.name.split("_")[1]?.replace(/-/g, " ")}</span>
          </button>
        ))}
      </div>
      {more && <button className="btn-line" onClick={() => load(next)}>Lihat lebih banyak</button>}
      <div className={BAR}>
        <label className="btn-gold block w-full cursor-pointer">Unggah foto dari HP<input type="file" accept="image/*" hidden onChange={add} /></label>
        <div className="flex justify-center gap-4">
          <button className={LINK} onClick={() => load()}>Muat ulang</button>
        </div>
      </div>
      {typeof zoom === "string" && <Zoom src={publicUrl(`${D.slug}/${zoom}`)} close={back} note="Tekan lama foto untuk menyimpannya" audio={voices[base(zoom)] && publicUrl(`${D.slug}/voice/${voices[base(zoom)]}`)} />}
    </div>
  );
}

export default function Photobooth() {
  const [nav, setNav] = useState(() => window.history.state?.booth || HOME);
  const [name, setName] = useState(() => new URLSearchParams(window.location.search).get("to") || "");
  const [layout, setLayout] = useState(0);
  const [theme, setTheme] = useState(0);
  const [filter, setFilter] = useState(0);
  const [timer, setTimer] = useState(1);
  const [frame, setFrame] = useState(1);
  const [tab, setTab] = useState(0);
  const [facing, setFacing] = useState("user");
  const [previews, setPreviews] = useState([]);
  const [taken, setTaken] = useState(0);
  const [shots, setShots] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [tick, setTick] = useState(0);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState(false);
  const [msg, setMsg] = useState("");
  const [sent, setSent] = useState(false);
  const [voice, setVoice] = useState(null);
  const [recording, setRecording] = useState(false);
  const video = useRef(null);
  const run = useRef(0);
  const snaps = useRef([]);
  const leaving = useRef(false);
  const view = nav.view === "result" && !shots.length ? "camera" : nav.view;
  const zoom = nav.zoom;

  // tiap pindah layar dicatat di riwayat, jadi tombol back HP mundur satu layar
  const go = (to, z) => {
    const booth = { view: to, zoom: z, depth: (window.history.state?.booth?.depth || 0) + 1 };
    window.history.pushState({ ...window.history.state, booth }, "");
    setNav(booth);
  };
  const jump = (steps) => { if (leaving.current) return; leaving.current = true; window.history.go(-steps); };
  const back = () => jump(1);
  const home = () => jump(window.history.state?.booth?.depth || 1);
  useEffect(() => {
    const pop = (e) => { leaving.current = false; setNav(e.state?.booth || HOME); };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  const L = LAYOUTS[layout];
  const [, , slotW, slotH, shape] = L.slots[Math.min(taken, L.slots.length - 1)];

  useEffect(() => {
    window.scrollTo(0, 0);
    run.current++; // hentikan hitung mundur yang masih berjalan
    snaps.current = [];
    setTaken(0); setBusy(false); setTick(0); setFlash(false);
  }, [view]);

  // contoh tiap kolase memakai foto prewedding
  useEffect(() => {
    if (view !== "home") return;
    let stop = false;
    Promise.all(SAMPLES.map(loadImg)).then(async (imgs) => {
      const list = [];
      for (const [i, l] of LAYOUTS.entries()) {
        const order = [...imgs.slice(i % 4), ...imgs.slice(0, i % 4)];
        list.push((await compose(order, l, THEMES[theme], FILTERS[0], 0.35, FRAMES[frame])).toDataURL("image/jpeg", 0.85));
        if (stop) return;
        setPreviews([...list]);
      }
    });
    return () => { stop = true; };
  }, [view, theme, frame]);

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
    compose(shots, LAYOUTS[layout], THEMES[theme], FILTERS[filter], 1, FRAMES[frame]).then(toBlob).then((blob) => {
      if (stop) return;
      url = URL.createObjectURL(blob);
      setPhoto({ blob, url });
      setSent(false); setMsg("");
    });
    return () => { stop = true; if (url) URL.revokeObjectURL(url); };
  }, [shots, layout, theme, filter, frame]);

  const open = (next) => { setPhoto(null); setVoice(null); setShots(next); setMsg(""); go("result"); };

  // dengan timer: semua foto otomatis. Tanpa timer: satu ketukan satu foto
  const shoot = async () => {
    if (!video.current?.videoWidth) return;
    const id = run.current, wait = TIMERS[timer][1];
    setBusy(true);
    do {
      const [, , w, h] = L.slots[snaps.current.length];
      for (let t = wait; t > 0; t--) { setTick(t); await sleep(900); if (id !== run.current) return; }
      setTick(0); setFlash(true);
      const c = canvas(w, h), x = c.getContext("2d");
      if (facing === "user") { x.translate(w, 0); x.scale(-1, 1); }
      cover(x, video.current, 0, 0, w, h);
      snaps.current.push(c);
      await sleep(350);
      if (id !== run.current) return;
      setFlash(false);
      setTaken(snaps.current.length);
    } while (wait && snaps.current.length < L.slots.length);
    setBusy(false);
    if (snaps.current.length === L.slots.length) open([...snaps.current]);
  };

  const fromFiles = async (e) => {
    const files = [...e.target.files].slice(0, L.slots.length);
    e.target.value = "";
    if (!files.length) return;
    try { open(await Promise.all(files.map((f) => createImageBitmap(f)))); }
    catch { setMsg("Foto tidak bisa dibaca. Coba foto lain."); }
  };

  const save = () => {
    const f = new File([photo.blob], `photobooth-${D.slug}-${Date.now()}.jpg`, { type: "image/jpeg" });
    if (navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {});
    Object.assign(document.createElement("a"), { href: photo.url, download: f.name }).click();
  };

  const send = async () => {
    setBusy(true); setMsg("");
    try { await upload(photo.blob, name, voice); setSent(true); setMsg(`Foto${voice ? " dan voice note" : ""} Anda sudah masuk galeri. Terima kasih!`); }
    catch { setMsg(voice ? "Gagal terkirim. Coba lagi, atau hapus voice note lalu kirim foto saja." : "Foto gagal terkirim. Simpan dulu, lalu unggah lewat Galeri Tamu."); }
    setBusy(false);
  };

  const chips = (items, value, set) => (
    <div className="scroll-slim overflow-x-auto">
      <div className="mx-auto flex w-max gap-2 p-1">
        {items.map((it, i) => (
          <button key={it[0]} disabled={busy} onClick={() => set(i)} className={`min-h-11 shrink-0 rounded-full border px-5 text-sm ${value === i ? "border-gold bg-gold/20 text-gold-lt" : "border-gold/25 opacity-70"}`}>{it[0]}</button>
        ))}
      </div>
    </div>
  );
  const layouts = chips(LAYOUTS.map((l) => [l.name]), layout, setLayout);
  const frames = chips(FRAMES.map((n) => [n]), frame, setFrame);
  const filters = chips(FILTERS, filter, setFilter);
  const themes = (
    <div className="scroll-slim overflow-x-auto">
      <div className="mx-auto flex w-max gap-3 p-1.5">
        {THEMES.map(([n, bg, fg], i) => (
          <button key={n} aria-label={n} title={n} disabled={busy} onClick={() => setTheme(i)} style={{ background: bg, borderColor: fg }} className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border-2 ${theme === i ? "ring-2 ring-gold ring-offset-2 ring-offset-black" : ""}`}>
            <span className="h-3 w-3 rotate-45" style={{ background: fg }} />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pt-6 text-center">
      {view === "home" && (
        <div className="space-y-6">
          <header>
            <h1 className="font-script gold-text py-2 text-5xl">{D.meta.shareNames}</h1>
            <p className="text-sm opacity-80">Abadikan momen bahagia bersama kami</p>
          </header>
          <div>
            <button onClick={() => go("home", true)} disabled={!previews[layout]} className="flex h-[42dvh] w-full items-center justify-center">
              {previews[layout] ? <img src={previews[layout]} alt={`Contoh ${L.name}`} className="max-h-full max-w-full rounded-lg shadow-2xl" /> : <span className="text-sm opacity-60">Menyiapkan contoh…</span>}
            </button>
            <p className="mt-2 text-xs opacity-60">Ketuk contoh untuk memperbesar</p>
          </div>
          <Section title="Kolase" note={`${L.name}, ${L.slots.length} foto`}>
            <div className="scroll-slim flex snap-x gap-2 overflow-x-auto p-1">
              {LAYOUTS.map((l, i) => (
                <button key={l.name} onClick={() => setLayout(i)} className={`w-20 shrink-0 snap-start rounded-xl border p-1.5 ${layout === i ? "border-gold bg-gold/20" : "border-gold/20"}`}>
                  <span className="flex h-24 items-center justify-center">{previews[i] && <img src={previews[i]} alt="" className="max-h-full max-w-full rounded" />}</span>
                  <span className="mt-1 block truncate text-[11px]">{l.name}</span>
                </button>
              ))}
            </div>
          </Section>
          <Section title="Bingkai" note={FRAMES[frame]}>{frames}</Section>
          <Section title="Warna" note={THEMES[theme][0]}>{themes}</Section>
          <Section title="Nama Anda" note="tampil di galeri">
            <input className="input-lux w-full text-center text-base" aria-label="Nama Anda" placeholder="Tulis nama di sini" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
          </Section>
          <a href="/" className={`${LINK} inline-flex items-center`}>Buka undangan</a>
          <div className={BAR}>
            <button className="btn-gold w-full" onClick={() => go("camera")}>Mulai foto</button>
            {supabase && <GalleryButton label="Lihat galeri tamu" onClick={() => go("gallery")} />}
          </div>
        </div>
      )}
      {view === "camera" && (
        <div className="space-y-4 pb-6">
          <TopBar title={`Foto ${Math.min(taken + 1, L.slots.length)} dari ${L.slots.length}`} onBack={back} />
          <div className="frame mx-auto overflow-hidden rounded-2xl p-1.5" style={{ width: `min(100%, calc(56dvh * ${slotW / slotH}))` }}>
            <div className="relative overflow-hidden rounded-xl">
              <video ref={video} autoPlay playsInline muted style={{ aspectRatio: slotW / slotH, filter: FILTERS[filter][1] }} className={`w-full bg-black object-cover ${facing === "user" ? "-scale-x-100" : ""}`} />
              {shape && (
                <svg viewBox={`0 0 ${slotW} ${slotH}`} className="pointer-events-none absolute inset-0 h-full w-full">
                  <path d={`M0 0H${slotW}V${slotH}H0Z${shapeD(shape, 0, 0, slotW, slotH)}`} fill="#000b" fillRule="evenodd" />
                  <path d={shapeD(shape, 0, 0, slotW, slotH)} fill="none" stroke="#e3c57a" strokeWidth="6" />
                </svg>
              )}
              {tick > 0 && <span className="legible absolute inset-0 grid place-items-center text-8xl font-bold text-white">{tick}</span>}
              {flash && <span className="absolute inset-0 bg-white" />}
            </div>
          </div>
          {msg && <p className="text-sm">{msg}</p>}
          {filters}
          {chips(TIMERS, timer, setTimer)}
          {!timer && L.slots.length > 1 && <p className="text-xs opacity-70">Tekan tombol bulat sekali untuk tiap foto</p>}
          <div className="grid grid-cols-3 items-center">
            <label className={`${LINK} flex cursor-pointer items-center justify-center ${busy ? "invisible" : ""}`}>Dari HP<input type="file" accept="image/*" multiple={L.slots.length > 1} hidden onChange={fromFiles} /></label>
            <button aria-label="Jepret" disabled={busy || msg === NO_CAM} onClick={shoot} className="mx-auto h-20 w-20 rounded-full border-4 border-gold bg-white/90 ring-4 ring-gold/30 active:scale-95 disabled:opacity-40" />
            <button className={LINK} disabled={busy} onClick={() => setFacing(facing === "user" ? "environment" : "user")}>Balik kamera</button>
          </div>
        </div>
      )}
      {view === "result" && (
        <div className="space-y-4">
          <TopBar title="Hasil Foto" onBack={back} />
          <div className="flex h-[42dvh] items-center justify-center">
            {photo ? <img src={photo.url} alt="Hasil foto" onClick={() => go("result", true)} className="cursor-pointer rise-in max-h-full max-w-full rounded-lg shadow-2xl" /> : <p className="text-sm">Menyusun foto…</p>}
          </div>
          <p className="text-xs opacity-60">Ketuk foto untuk memperbesar</p>
          {supabase && <VoiceNote value={voice} onChange={setVoice} disabled={busy || sent} onRecording={setRecording} />}
          <div className="grid grid-cols-4 border-b border-gold/20">
            {["Kolase", "Bingkai", "Warna", "Filter"].map((t, i) => (
              <button key={t} onClick={() => setTab(i)} className={`min-h-11 border-b-2 text-sm ${tab === i ? "border-gold text-gold-lt" : "border-transparent opacity-60"}`}>{t}</button>
            ))}
          </div>
          {[layouts, frames, themes, filters][tab]}
          <div className="flex justify-center gap-4">
            <button className={LINK} disabled={busy} onClick={back}>Foto ulang</button>
            <button className={LINK} disabled={busy} onClick={home}>Halaman awal</button>
          </div>
          <div className={BAR}>
            {msg && <p className="text-sm" role="status">{msg}</p>}
            <div className={supabase ? "grid grid-cols-2 gap-2" : ""}>
              {supabase && <button className="btn-gold w-full disabled:opacity-50" disabled={!photo || busy || sent || recording} onClick={send}>{busy ? "Mengirim…" : sent ? "Sudah terkirim" : voice ? "Kirim foto + suara" : "Kirim ke galeri"}</button>}
              <button className="btn-line w-full" disabled={!photo} onClick={save}>Simpan / bagikan</button>
            </div>
            {supabase && sent && <GalleryButton label="Lihat foto Anda di galeri" disabled={busy} onClick={() => go("gallery")} />}
          </div>
        </div>
      )}
      {view === "gallery" && <Gallery name={name} zoom={zoom} open={(f) => go("gallery", f)} back={back} />}
      {zoom && view === "home" && previews[layout] && <Zoom src={previews[layout]} close={back} />}
      {zoom && view === "result" && photo && <Zoom src={photo.url} close={back} />}
    </main>
  );
}