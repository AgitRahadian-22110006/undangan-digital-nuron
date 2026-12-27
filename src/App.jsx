import { useEffect, useRef, useState } from "react";
import {
  CalendarDays, Check, Clock, Copy, Gift, Heart, Images, MapPin,
  MessageCircle, Pause, Play, Send, Sparkles, Users, X,
} from "lucide-react";
import { invitationData as D } from "./data/invitationData";
import { supabase } from "./lib/supabaseClient";
import VoiceNote from "./VoiceNote";

const SLUG = D.slug || "demo";
const COLS = "id, guest_name, recipient_name, attendance, guest_total, message, created_at, voice_path";

// foto halaman depan (file ada di public/images)
const COVER_PHOTOS = [
  { side: "left", src: "/images/cover_pria.webp" },
  { side: "right", src: "/images/cover_wanita.webp" },
];

// versi kecil untuk galeri (public/images/thumb); foto besar hanya dibuka saat diklik
const thumb = (src) => src.replace("/images/", "/images/thumb/");

const norm = (r) => ({
  id: r.id, name: r.guest_name, attendance: r.attendance,
  guestTotal: r.guest_total, message: r.message,
  voice: r.voice_path && supabase.storage.from("voice-notes").getPublicUrl(r.voice_path).data.publicUrl,
});

function remaining(target) {
  const x = Math.max(target - Date.now(), 0);
  return {
    Hari: Math.floor(x / 864e5), Jam: Math.floor(x / 36e5) % 24,
    Menit: Math.floor(x / 6e4) % 60, Detik: Math.floor(x / 1e3) % 60,
  };
}

function useCountdown(target) {
  const [t, setT] = useState(() => remaining(target));
  useEffect(() => {
    const tick = () => setT(remaining(target));
    tick();
    const i = setInterval(tick, 1000);
    return () => clearInterval(i);
  }, [target]);
  return t;
}

// dipisah supaya hitung mundur tiap detik tidak me-render ulang seluruh halaman
function Countdown() {
  const time = useCountdown(new Date(D.event.dateTarget).getTime());
  return (
    <>
            <div className="relative mx-auto mt-12 grid max-w-3xl grid-cols-4 gap-2 md:gap-5">
              {Object.entries(time).map(([k, v]) => (
                <div key={k} className="reveal frame rounded-2xl bg-ink-2/65 py-5 text-center md:py-8">
                  <div className="gold-text font-serif text-4xl font-semibold md:text-6xl">{String(v).padStart(2, "0")}</div>
                  <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.25em] text-white/60 md:text-xs">{k}</div>
                </div>
              ))}
            </div>
            {Object.values(time).every((v) => v === 0) && <p className="relative mt-8 text-center font-serif text-2xl text-gold-lt">Hari bahagia telah tiba. Mohon doa restu Anda.</p>}
    </>
  );
}

function Particles({ count = 16 }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="particle" style={{
          left: `${(i * 37 + 11) % 100}%`, bottom: `-${(i % 4) * 4}%`,
          width: 3 + (i % 3) * 2, height: 3 + (i % 3) * 2,
          animationDuration: `${9 + (i % 6) * 2}s`, animationDelay: `${(i * 0.9) % 9}s`,
        }} />
      ))}
    </div>
  );
}

// foto latar section: lapisan gelap tipis; teks dijaga terbaca oleh class "on-photo" (sumber: D.media.sectionBg)
// -z-10 butuh section yang memakai "isolate" supaya foto tetap di atas warna latar section
function SectionBg({ src, tone = "ink" }) {
  if (!src) return null;
  const veil = tone === "ink-2" ? "from-ink-2/70 via-ink-2/30 to-ink-2/70" : "from-ink/70 via-ink/30 to-ink/70";
  return (
    <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <img src={src} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" style={{ objectPosition: "50% 42%" }} />
      <div className={`absolute inset-0 bg-linear-to-b ${veil}`} />
    </div>
  );
}

function Divider({ className = "" }) {
  return (
    <div className={`mx-auto flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-linear-to-r from-transparent to-gold" />
      <span className="h-2 w-2 rotate-45 border border-gold" />
      <span className="h-px w-16 bg-linear-to-l from-transparent to-gold" />
    </div>
  );
}

function Title({ label, title, desc, light }) {
  return (
    <div className="reveal mx-auto max-w-2xl text-center">
      <p className="text-[11px] font-semibold uppercase tracking-[0.5em] text-gold">{label}</p>
      <h2 className={`mt-4 font-script text-5xl leading-tight md:text-7xl ${light ? "gold-text" : "text-ink"}`}>{title}</h2>
      <Divider className="mt-5" />
      {desc && <p className={`mx-auto mt-5 max-w-xl text-balance font-serif text-[17px] leading-7 md:text-xl md:leading-8 ${light ? "text-white/70" : "text-ink/75"}`}>{desc}</p>}
    </div>
  );
}

// Nama mempelai bertumpuk: Nuron / & / Saripah (dipakai di halaman depan, hero, dan penutup).
// Lengkungan huruf Great Vibes (mis. "N") menjulur keluar dari kotak barisnya, dan .gold-text
// (background-clip: text) tidak mewarnai bagian yang keluar kotak sehingga tampak terpotong.
// Karena itu baris tidak dibuat terlalu rapat dan kotaknya diberi ruang (padding dalam em).
// ornamen emas di sudut halaman depan
function Corner({ className }) {
  return (
    <svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" className={`pointer-events-none absolute h-20 w-20 text-gold md:h-32 md:w-32 ${className}`}>
      <path d="M3 77V20C3 10 10 3 20 3h57" />
      <path d="M9 56C9 28 28 9 56 9" />
      <path d="M9 40c9-1 15 5 12 11s-11 3-8-3M40 9c-1 9 5 15 11 12s3-11-3-8" />
      <path d="M16 16c10 1 15 6 16 16-10-1-15-6-16-16z" fill="currentColor" />
    </svg>
  );
}

function CoupleNames({ as: Tag = "h1", className = "", row }) {
  const line = row ? "mx-[0.08em]" : "block"; // row = satu baris
  return (
    <Tag className={`gold-text font-script leading-[1.1] px-[0.15em] pt-[0.15em] pb-[0.12em] ${row ? "whitespace-nowrap" : ""} ${className}`}>
      <span className={line}>{D.couple.groom.nickName}</span>
      <span className={`${line} text-[0.62em] text-white/80`} style={{ WebkitTextFillColor: "currentcolor" }}>&amp;</span>
      <span className={line}>{D.couple.bride.nickName}</span>
    </Tag>
  );
}

// tanda hubung tidak boleh jadi tempat pindah baris (mis. "putra-putri")
const keepHyphen = (s = "") => s.replace(/-/g, "\u2060-\u2060");

// alamat hanya boleh pindah baris setelah koma
const tidyAddress = (s = "") => s.split(", ").map((x) => x.replace(/\//g, "\u2060/\u2060").replace(/ /g, "\u00a0")).join(", ");

// ukuran nama mengikuti nama terpanjang, supaya kedua mempelai seragam dan selalu muat 1 baris
const LONGEST_NAME = Math.max(...[D.couple.groom, D.couple.bride].map((p) => p.fullName.split(",")[0].length));
const NAME_SIZE = `min(3.25rem, ${(230 / LONGEST_NAME).toFixed(1)}cqi)`;

function Person({ p, role, child, delay }) {
  const [name, ...degree] = p.fullName.split(/,\s*/); // gelar ditaruh di bawah nama
  return (
    <div className="reveal @container text-center" style={{ transitionDelay: `${delay}ms` }}>
      <div className="frame arch-glow mx-auto h-64 w-52 rounded-t-full p-2 md:h-80 md:w-64">
        <img src={p.photo} alt={p.fullName} loading="lazy" decoding="async" className="h-full w-full rounded-t-full object-cover object-top" />
      </div>
      <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">{role}</p>
      <h3 className="mt-2 whitespace-nowrap font-script leading-[1.3] text-ink" style={{ fontSize: NAME_SIZE }}>{name}</h3>
      {degree.length > 0 && <p className="font-script leading-[1.3] text-ink" style={{ fontSize: `calc(${NAME_SIZE} * 0.68)` }}>{degree.join(", ")}</p>}
      <span aria-hidden="true" className="mx-auto my-4 block h-px w-12 bg-gold/60" />
      <p className="mx-auto max-w-xs font-serif text-[17px] leading-7 text-ink/75 md:text-lg">
        <span className="block">{p.childOrder || child}</span>
        <span className="block italic">{p.father && p.mother ? "pasangan" : "dari"}</span>
        {[p.father, p.mother].filter(Boolean).map((n, i) => (
          <span key={n} className="block">
            {i > 0 && <span className="block leading-6 text-gold">&amp;</span>}
            <b className="font-semibold text-ink">{n}</b>
          </span>
        ))}
      </p>
      {p.instagram && <a href={p.instagramUrl || `https://www.instagram.com/${p.instagram.replace("@", "")}`} target="_blank" rel="noopener noreferrer" className="btn-line mt-4 px-4! py-2! normal-case!">{p.instagram}</a>}
    </div>
  );
}

// akad & resepsi dalam satu kartu (tanggal dan lokasi sama, beda jam)
function EventCard({ akad, resepsi }) {
  return (
    <div className="reveal frame mx-auto mt-14 max-w-2xl rounded-3xl bg-ink-2/60 px-5 py-10 text-center md:p-10">
      <Sparkles className="mx-auto text-gold" size={26} />
      <h3 className="mt-4 font-script text-4xl text-gold-lt md:text-5xl">Akad & Resepsi</h3>
      <Divider className="my-5" />
      <p className="flex items-center justify-center gap-2 font-serif text-xl text-white/85"><CalendarDays size={18} className="text-gold" />{akad.dayDate}</p>
      <div className="mt-6 grid grid-cols-2 divide-x divide-gold/30">
        {[akad, resepsi].map((e) => (
          <div key={e.title} className="px-2">
            <p className="flex min-h-10 items-center justify-center text-balance text-sm font-semibold leading-5 text-gold">{e.title}</p>
            <p className="mt-2 flex flex-col items-center gap-1 font-serif text-lg text-white md:text-xl"><Clock size={18} className="text-gold" />
              <span className="whitespace-nowrap">{e.time.split(" - ")[0]}</span>
              {e.time.includes(" - ") && <span className="text-sm text-white/65">s.d. {e.time.split(" - ")[1]}</span>}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-6 font-serif text-[17px] leading-7 md:text-lg">
        <b className="mb-1 block text-xl text-white">{akad.venue}</b>
        <span className="mx-auto block max-w-xs text-white/70 md:max-w-md">{tidyAddress(akad.address)}</span>
      </p>
      {akad.mapsUrl && (
        <a href={akad.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-line mt-7">
          <MapPin size={16} /> Buka Maps
        </a>
      )}
    </div>
  );
}

export default function App() {
  const g = D.couple.groom, b = D.couple.bride;
  const audioRef = useRef(null);

  const [stage, setStage] = useState("cover"); // cover -> invite
  const [guest, setGuest] = useState("Tamu Undangan");
  const [playing, setPlaying] = useState(false);
  const [heroIn, setHeroIn] = useState(false); // animasi masuk halaman undangan
  const [lightbox, setLightbox] = useState(null);
  const [copied, setCopied] = useState("");
  const [wishes, setWishes] = useState([]);
  const [loadingW, setLoadingW] = useState(true);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState(null);
  const [voice, setVoice] = useState(null);
  const [recording, setRecording] = useState(false);
  const recordingRef = useRef(false);
  const [form, setForm] = useState({ name: "", attendance: "Hadir", guestTotal: "1", message: "" });

  useEffect(() => {
    document.title = D.meta?.title || `${g.fullName} & ${b.fullName}`;
    const to = new URLSearchParams(window.location.search).get("to");
    if (to) setGuest(to.trim());
  }, [g.fullName, b.fullName]);

  // kunci scroll selama halaman depan
  useEffect(() => {
    document.body.style.overflow = stage === "invite" ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [stage]);

  // muat foto hero lebih awal supaya saat tirai dibuka langsung tampil
  useEffect(() => { [D.media.hero, g.photo, b.photo].forEach((src) => { const i = new Image(); i.src = src; i.decode().catch(() => {}); }); }, [g.photo, b.photo]);

  useEffect(() => {
    if (stage !== "invite") return;
    const t = setTimeout(() => setHeroIn(true), 300);
    return () => clearTimeout(t);
  }, [stage]);

  useEffect(() => {
    if (!supabase) { setLoadingW(false); return; }
    supabase.from("rsvp_wishes").select(COLS).eq("wedding_slug", SLUG).eq("is_approved", true)
      .order("created_at", { ascending: false }).limit(50)
      .then(({ data, error }) => {
        if (error) { console.error(error); setNotice({ ok: false, text: "Ucapan belum bisa dimuat. Coba refresh halaman." }); }
        else setWishes((data ?? []).map(norm));
        setLoadingW(false);
      });
  }, []);

  useEffect(() => {
    if (stage !== "invite") return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    }), { threshold: 0.1 });
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [stage, wishes.length, loadingW]);

  useEffect(() => {
    if (!lightbox) return;
    const h = (e) => e.key === "Escape" && setLightbox(null);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [lightbox]);

  const playMusic = async () => {
    const a = audioRef.current;
    if (!a) return;
    try {
      a.volume = 0; // musik masuk perlahan (fade-in)
      await a.play();
      setPlaying(true);
      let vol = 0;
      const iv = setInterval(() => {
        vol = Math.min(vol + 0.03, 0.55);
        a.volume = vol;
        if (vol >= 0.55) clearInterval(iv);
      }, 100);
    } catch { setPlaying(false); }
  };

  const openInvitation = () => {
    setStage("invite");
    window.scrollTo(0, 0);
    playMusic(); // dipanggil langsung dari klik supaya diizinkan browser
  };

  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) { a.pause(); setPlaying(false); } else playMusic();
  };

  // musik latar dibisukan saat merekam atau memutar voice note
  const voices = () => [...document.querySelectorAll("audio[data-voice]")];
  const hush = (on) => { if (audioRef.current) audioRef.current.muted = on; };
  const playVoice = (e) => { voices().forEach((a) => a !== e.target && a.pause()); hush(true); };
  const stopVoice = () => hush(recordingRef.current || voices().some((a) => !a.paused));
  const onRecording = (on) => {
    recordingRef.current = on;
    setRecording(on);
    if (on) voices().forEach((a) => a.pause());
    hush(on);
  };

  const submit = async (e) => {
    e.preventDefault();
    const name = form.name.trim(), message = form.message.trim(), total = Number(form.guestTotal);
    if (name.length < 2 || name.length > 80) return setNotice({ ok: false, text: "Nama harus 2 sampai 80 karakter." });
    if (message.length < 2 || message.length > 500) return setNotice({ ok: false, text: "Ucapan harus 2 sampai 500 karakter." });
    if (Number.isNaN(total) || total < 0 || total > 10) return setNotice({ ok: false, text: "Jumlah tamu harus antara 0 sampai 10." });
    if (form.attendance === "Hadir" && total < 1) return setNotice({ ok: false, text: "Jumlah tamu minimal 1 jika Anda hadir." });
    if (!supabase) return setNotice({ ok: false, text: "Fitur ucapan sedang tidak aktif." });
    setSending(true); setNotice(null);
    let voice_path;
    if (voice) {
      voice_path = `${SLUG}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${voice.type.split("/")[1]}`;
      const up = await supabase.storage.from("voice-notes").upload(voice_path, voice);
      if (up.error) {
        console.error(up.error); setSending(false);
        return setNotice({ ok: false, text: "Voice note gagal diunggah. Coba lagi, atau hapus rekaman lalu kirim tanpa voice note." });
      }
    }
    const { data, error } = await supabase.from("rsvp_wishes").insert({
      wedding_slug: SLUG, guest_name: name, recipient_name: guest,
      attendance: form.attendance, guest_total: total, message,
      ...(voice_path && { voice_path }),
    }).select(COLS).single();
    setSending(false);
    if (error) { console.error(error); return setNotice({ ok: false, text: "Maaf, ucapan belum berhasil dikirim. Silakan coba lagi." }); }
    setWishes((p) => [norm(data), ...p]);
    setVoice(null);
    setForm({ name: "", attendance: "Hadir", guestTotal: "1", message: "" });
    setNotice({ ok: true, text: "Terima kasih, ucapan Anda berhasil dikirim." });
  };

  const copyAccount = async (number) => {
    const t = String(number).replace(/\s/g, "");
    try { await navigator.clipboard.writeText(t); setCopied(number); setTimeout(() => setCopied(""), 1800); } catch { window.prompt("Salin nomor rekening:", t); }
  };

  const fadeIn = `transition-opacity duration-1000 delay-500 ${heroIn ? "opacity-100" : "opacity-0"}`;
  const accounts = D.gift?.accounts ?? [];
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const NAV = [["home", "Home", Heart], ["couple", "Mempelai", Users], ["acara", "Acara", CalendarDays], ["gallery", "Galeri", Images], ["gift", "Gift", Gift], ["rsvp", "Ucapan", MessageCircle]].filter(([id]) => id !== "gift" || accounts.length > 0);

  return (
    <>
      <audio ref={audioRef} src={D.media.music} loop preload="none" />

      {/* HALAMAN DEPAN + NAMA PENERIMA */}
      {stage !== "invite" && (
        <main className="relative h-dvh overflow-hidden bg-[#024aac] text-center">
          <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600&family=Pinyon+Script&display=swap" />
          {/* foto mempelai: setengah wajah di tepi kiri & kanan */}
          {COVER_PHOTOS.map(({ src, side }) => (
            <img
              key={side} src={src} alt=""
              // --u = ukuran wajah, --eye = tinggi mata, --face = jarak tengah wajah dari tepi layar
              // wajah kurang kelihatan? besarkan --face. kurang besar? besarkan --u.
              className={`fade-in pointer-events-none absolute w-auto max-w-none [--eye:33dvh] [--u:min(19vw,10dvh)] [--face:0px] md:[--eye:36dvh] md:[--u:min(13.5dvh,13vw)] mask-b-from-75% top-[calc(var(--eye)-2*var(--u))] h-[calc(8.5*var(--u))] ${side === "left" ? "left-[calc(var(--face)-3.1*var(--u))]" : "right-[calc(var(--face)-3.1*var(--u))]"}`}
            />
          ))}
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-linear-to-t from-[#024aac] from-12% via-[#024aac]/60 to-transparent" />
          <Particles />
          <div className="cover-frame" style={{ inset: 3 }} aria-hidden="true" />
          {["top-0 left-0", "top-0 right-0 -scale-x-100", "bottom-0 left-0 -scale-y-100", "bottom-0 right-0 -scale-100"].map((c) => <Corner key={c} className={c} />)}

          <div className="rise-in relative mx-auto flex h-full max-w-xl flex-col items-center justify-between px-7 pt-[5dvh] pb-[4dvh]">
            <div>
              <p className="font-display legible text-xs font-semibold uppercase tracking-[0.35em] text-gold-lt">The Wedding of</p>
              <CoupleNames row className="font-names mt-1 text-[clamp(2.75rem,min(12.5vw,9dvh),6rem)]" />
              <Divider className="my-1" />
              <p className="font-display legible text-[13px] uppercase tracking-[0.14em] text-white md:text-base">{D.event.akad.dayDate}</p>
            </div>

            <div className="w-full max-w-sm">
              <div className="cover-card px-6 pt-6 pb-4">
                <span aria-hidden="true" className="absolute -top-2 left-1/2 h-3.5 w-3.5 -translate-x-1/2 rotate-45 border border-gold bg-ink" />
                <p className="font-display text-[11px] uppercase tracking-[0.25em] text-gold">Kepada Yth.</p>
                <p className="font-serif text-sm italic text-white/75">Bapak/Ibu/Saudara/i</p>
                <p className="mt-2 wrap-break-word font-serif text-3xl font-semibold leading-tight text-gold-lt">{guest}</p>
                <Divider className="my-3" />
                <button onClick={openInvitation} className="btn-gold font-display w-full">
                  <Sparkles size={16} /> Buka Undangan
                </button>
                <p className="mt-3 text-[10px] text-white/55">Mohon maaf apabila ada kesalahan penulisan nama atau gelar</p>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* ISI UNDANGAN */}
      {stage === "invite" && (
        <main className="fade-in pb-20 md:pb-0">
          <nav className={`fixed left-1/2 top-5 z-50 hidden -translate-x-1/2 rounded-full border border-gold/30 bg-ink/95 px-2 py-1.5 md:block ${fadeIn}`}>
            {NAV.map(([id, label]) => (
              <button key={id} onClick={() => jump(id)} className="rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75 transition hover:bg-gold hover:text-ink">{label}</button>
            ))}
          </nav>
          <nav className={`pb-safe fixed inset-x-0 bottom-0 z-50 grid border-t border-gold/25 bg-ink/97 md:hidden ${fadeIn}`} style={{ gridTemplateColumns: `repeat(${NAV.length}, minmax(0, 1fr))` }}>
            {NAV.map(([id, label, Icon]) => (
              <button key={id} onClick={() => jump(id)} className="flex flex-col items-center gap-1 py-2.5 text-[10px] text-white/70 active:text-gold">
                <Icon size={18} className="text-gold" />{label}
              </button>
            ))}
          </nav>
          <button onClick={toggleMusic} aria-label="Musik" className={`fixed bottom-20 right-4 z-50 flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full border border-gold/60 bg-ink/95 text-gold shadow-xl md:bottom-6 md:right-6 ${fadeIn}`}>
            {playing ? <Pause size={20} /> : <Play size={20} />}
          </button>

          <section id="home" className="on-photo relative flex min-h-svh items-center justify-center overflow-hidden bg-ink px-5 pb-16 text-center md:pb-0">
            <div className={`absolute inset-0 transition-transform duration-2600 ease-out ${heroIn ? "scale-100" : "scale-110"}`}>
              <img src={D.media.hero} alt="" className="kenburns h-full w-full object-cover opacity-95" />
            </div>
            <div className="absolute inset-0 bg-linear-to-b from-ink/45 via-ink/15 to-ink/90" />
            <Particles />
            <div className={`relative max-w-3xl py-16 md:py-24 transition-[translate,opacity] duration-1800 ease-out ${heroIn ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.55em] text-gold-lt">We Are Getting Married</p>
              <CoupleNames className="mt-3 text-6xl md:text-8xl" />
              <Divider className="mt-5" />
              <p className="legible mx-auto mt-5 max-w-xl text-balance font-serif text-lg leading-8 text-white/90 md:text-2xl md:leading-10">{keepHyphen(D.text.opening)}</p>
              <p className="legible mt-5 font-serif text-2xl tracking-wide text-gold-lt">{D.event.akad.dayDate}</p>
            </div>
          </section>

          <section className="bg-ivory px-5 py-20 text-center md:py-28">
            <div className="reveal frame paper mx-auto max-w-3xl rounded-4xl px-6 py-12 md:px-14">
              <Heart className="mx-auto text-gold" size={26} />
              <p className="mt-6 text-balance font-serif text-xl italic leading-8 text-ink/80 md:text-3xl md:leading-10">“{D.text.quote}”</p>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-gold">{D.text.quoteSource}</p>
            </div>
          </section>

          <section id="couple" className="bg-ivory px-5 pb-24 md:pb-32">
            <Title label="Mempelai" title="Bride & Groom" desc="Dua hati yang dipersatukan dalam ikatan suci pernikahan." />
            <div className="mx-auto mt-16 grid max-w-5xl gap-16 md:grid-cols-2">
              <Person p={g} role="Mempelai Pria" child="Putra" delay={0} />
              <Person p={b} role="Mempelai Wanita" child="Putri" delay={150} />
            </div>
          </section>

          <section className="on-photo relative isolate overflow-hidden bg-ink px-5 py-20 md:py-28">
            <SectionBg src={D.media.sectionBg?.countdown} />
            <Particles count={10} />
            <Title light label="Countdown" title="Menuju Hari Bahagia" />
            <Countdown />
          </section>

          <section id="acara" className="on-photo relative isolate overflow-hidden bg-ink-2 px-5 py-20 md:py-28">
            <SectionBg tone="ink-2" src={D.media.sectionBg?.acara} />
            <Title light label="Acara" title="Jadwal & Lokasi" desc={D.text.closing} />
            <EventCard akad={D.event.akad} resepsi={D.event.reception} />
          </section>

          <section className="bg-ivory px-5 py-20 md:py-28">
            <Title label="Love Story" title="Cerita Cinta Kami" />
            <div className="relative mx-auto mt-14 max-w-2xl">
              <span className="absolute bottom-2 left-4.75 top-2 w-px bg-linear-to-b from-gold via-gold/50 to-transparent" />
              {D.loveStory.map((s, i) => (
                <div key={s.title} className="reveal relative pb-10 pl-14 last:pb-0" style={{ transitionDelay: `${i * 80}ms` }}>
                  <span className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-gold bg-ivory font-serif text-lg font-semibold text-gold">{i + 1}</span>
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{s.date}</p>
                  <h3 className="mt-1 font-script text-4xl text-ink">{s.title}</h3>
                  <p className="mt-2 font-serif text-[17px] leading-7 text-ink/70 md:text-lg md:leading-8">{s.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="gallery" className="bg-ink px-5 py-20 md:py-28">
            <Title light label="Galeri" title="Momen Bahagia" />
            {(Array.isArray(D.media.gallery[0]) ? D.media.gallery : [D.media.gallery]).map((group, n) => (
              <div key={n} className={`mx-auto grid max-w-3xl grid-cols-2 items-center gap-3 md:gap-4 ${n === 0 ? "mt-12" : "mt-3 md:mt-4"}`}>
                {group.map((src, i) => {
                  const wide = D.media.galleryWide?.includes(src);
                  const alone = group.length % 2 === 1 && i === group.length - 1; // sisa 1 foto: taruh di tengah
                  return (
                    <button key={src} onClick={() => setLightbox(src)} className={`frame block overflow-hidden rounded-2xl p-1.5 ${wide ? "aspect-3/2" : "aspect-2/3"} ${alone ? "col-span-2 w-[calc(50%-0.375rem)] justify-self-center md:w-[calc(50%-0.5rem)]" : "w-full"}`}>
                      <img src={thumb(src)} onError={(e) => { if (e.currentTarget.getAttribute("src") !== src) e.currentTarget.src = src; }} alt="Foto galeri" width={wide ? 900 : 600} height={wide ? 600 : 900} loading="lazy" decoding="async" className="h-full w-full rounded-xl object-cover transition-transform duration-700 hover:scale-105" />
                    </button>
                  );
                })}
              </div>
            ))}
          </section>

          {accounts.length > 0 && (
          <section id="gift" className="bg-ivory px-5 py-20 md:py-28">
            <div className="reveal frame paper mx-auto max-w-2xl rounded-4xl px-4 py-10 text-center md:px-12">
              <Gift className="mx-auto text-gold" size={30} />
              <h2 className="mt-3 font-script text-5xl text-ink">Wedding Gift</h2>
              <p className="mx-auto mt-3 max-w-md text-balance font-serif text-[17px] leading-7 text-ink/70 md:text-lg">Doa restu Anda merupakan hadiah terindah bagi kami. Namun bila ingin memberi tanda kasih, dapat melalui rekening berikut.</p>
              <div className="mx-auto mt-7 max-w-sm divide-y divide-gold/25 rounded-2xl bg-ink px-4 text-white">
                {accounts.map((acc) => (
                  <div key={acc.accountNumber} className="py-5">
                    {acc.logo && (
                      <img
                        src={acc.logo}
                        alt={`Logo ${acc.bank}`}
                        loading="lazy" decoding="async"
                        className={`glow mx-auto mb-2 h-12 w-12 rounded-full ring-2 ring-gold/40 ${acc.logoContain ? "bg-white object-contain p-1.5" : "object-cover"}`}
                        onError={(e) => { e.currentTarget.style.display = "none"; }}
                      />
                    )}
                    <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{acc.bank}</p>
                    <p className="gold-text mt-1 font-serif text-2xl font-semibold tracking-wider">{acc.accountNumber}</p>
                    <p className="text-sm text-white/65">a.n. {acc.accountName}</p>
                    <button onClick={() => copyAccount(acc.accountNumber)} className="btn-gold mt-3 px-5! py-2.5!">{copied === acc.accountNumber ? <Check size={15} /> : <Copy size={15} />}{copied === acc.accountNumber ? "Tersalin" : "Salin Nomor"}</button>
                  </div>
                ))}
              </div>
              {D.gift.giftAddress && <p className="mx-auto mt-6 max-w-xs text-sm leading-6 text-ink/60"><b className="block text-ink/80">Alamat kirim kado</b>{tidyAddress(D.gift.giftAddress)}</p>}
            </div>
          </section>
          )}

          <section id="rsvp" className="on-photo relative isolate overflow-hidden bg-ink-2 px-5 py-20 md:py-28">
            <SectionBg tone="ink-2" src={D.media.sectionBg?.rsvp} />
            <Title light label="RSVP" title="Ucapan & Doa" desc="Kirimkan doa terbaik serta konfirmasi kehadiran Anda." />
            <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
              <form onSubmit={submit} className="reveal frame space-y-3 rounded-3xl bg-ink/60 p-6 md:p-8">
                <input className="input-lux" placeholder="Nama Anda" value={form.name} disabled={sending} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <select className="input-lux" value={form.attendance} disabled={sending} onChange={(e) => setForm({ ...form, attendance: e.target.value, guestTotal: e.target.value === "Belum bisa hadir" ? "0" : form.guestTotal === "0" ? "1" : form.guestTotal })}>
                  <option>Hadir</option><option>Belum bisa hadir</option>
                </select>
                <input className="input-lux" type="number" inputMode="numeric" min="0" max="10" placeholder="Jumlah tamu" value={form.guestTotal} disabled={sending} onChange={(e) => setForm({ ...form, guestTotal: e.target.value })} />
                <textarea className="input-lux min-h-32 resize-none" placeholder="Tulis ucapan dan doa" value={form.message} disabled={sending} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                <VoiceNote value={voice} onChange={setVoice} disabled={sending} onRecording={onRecording} onPlay={playVoice} onStop={stopVoice} />
                {notice && <p className={`rounded-xl px-4 py-3 text-sm ${notice.ok ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300"}`}>{notice.text}</p>}
                <button type="submit" disabled={sending || recording} className="btn-gold w-full disabled:opacity-60"><Send size={15} />{sending ? "Mengirim..." : "Kirim Ucapan"}</button>
              </form>

              <div className="reveal frame rounded-3xl bg-ink/60 p-6 md:p-8">
                <h3 className="font-script text-4xl text-gold-lt">Doa dari Tamu</h3>
                <div className="scroll-slim mt-5 max-h-104 space-y-3 overflow-auto pr-1">
                  {loadingW ? <p className="text-white/55">Memuat ucapan...</p>
                    : wishes.length ? wishes.map((w) => (
                      <div key={w.id} className="rounded-2xl border border-gold/20 bg-white/5 p-4">
                        <div className="flex items-center justify-between gap-3">
                          <b className="font-serif text-lg text-white">{w.name}</b>
                          <span className="rounded-full border border-gold/40 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-gold">{w.attendance}</span>
                        </div>
                        <p className="mt-2 text-sm leading-7 text-white/75">{w.message}</p>
                        {w.voice && <audio data-voice controls preload="none" src={w.voice} onPlay={playVoice} onPause={stopVoice} className="mt-3 h-10 w-full" />}
                      </div>
                    )) : <p className="text-white/55">Belum ada ucapan. Jadilah yang pertama mengirim doa.</p>}
                </div>
              </div>
            </div>
          </section>

          <footer className="on-photo relative overflow-hidden bg-ink px-5 py-24 text-center">
            <img src={D.media.cover} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-ink/55" />
            <div className="reveal relative mx-auto max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.5em] text-gold">Terima Kasih</p>
              <CoupleNames as="h2" className="mt-3 text-6xl md:text-8xl" />
              <Divider className="mt-6" />
              <p className="mx-auto mt-6 max-w-md text-balance font-serif text-[17px] leading-7 text-white/75 md:text-xl md:leading-8">Terima kasih atas doa dan restu yang diberikan. Kehadiran Anda adalah kebahagiaan dan kehormatan bagi kami sekeluarga.</p>
            </div>
          </footer>
        </main>
      )}

      {lightbox && (
        <div className="fixed inset-0 z-90 flex items-center justify-center bg-black/90 p-4" onClick={() => setLightbox(null)}>
          <button className="absolute right-4 top-4 text-white" aria-label="Tutup"><X size={28} /></button>
          <img src={lightbox} alt="" className="max-h-full max-w-full rounded-xl object-contain" />
        </div>
      )}
    </>
  );
}