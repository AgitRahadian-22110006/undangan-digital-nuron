import { useEffect, useRef, useState } from "react";
import {
  CalendarDays, Check, Clock, Copy, Gift, Heart, Images, MapPin,
  MessageCircle, Pause, Play, Send, Sparkles, Users, X,
} from "lucide-react";
import { invitationData as D } from "./data/invitationData";
import { supabase } from "./lib/supabaseClient";

const SLUG = D.slug || "demo";
const SHOW_SKIP = true; // false = sembunyikan tombol "Lewati" saat video
const VIDEO_SECONDS = 59; // durasi video pembuka
const STALL_LIMIT_S = 20; // jaga-jaga: video macet lebih dari 20 detik → langsung masuk undangan
const COLS = "id, guest_name, recipient_name, attendance, guest_total, message, created_at";

const norm = (r) => ({
  id: r.id, name: r.guest_name, attendance: r.attendance,
  guestTotal: r.guest_total, message: r.message,
});

function useCountdown(target) {
  const [t, setT] = useState({ Hari: 0, Jam: 0, Menit: 0, Detik: 0 });
  useEffect(() => {
    const tick = () => {
      const x = Math.max(target - Date.now(), 0);
      setT({
        Hari: Math.floor(x / 864e5), Jam: Math.floor(x / 36e5) % 24,
        Menit: Math.floor(x / 6e4) % 60, Detik: Math.floor(x / 1e3) % 60,
      });
    };
    tick();
    const i = setInterval(tick, 1000);
    return () => clearInterval(i);
  }, [target]);
  return t;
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
      {desc && <p className={`mx-auto mt-5 max-w-xl font-serif text-lg leading-8 md:text-xl ${light ? "text-white/70" : "text-ink/65"}`}>{desc}</p>}
    </div>
  );
}

// Nama mempelai bertumpuk: Nuron / & / Saripah (dipakai di halaman depan, hero, dan penutup).
// Lengkungan huruf Great Vibes (mis. "N") menjulur keluar dari kotak barisnya, dan .gold-text
// (background-clip: text) tidak mewarnai bagian yang keluar kotak sehingga tampak terpotong.
// Karena itu baris tidak dibuat terlalu rapat dan kotaknya diberi ruang (padding dalam em).
function CoupleNames({ as: Tag = "h1", className = "" }) {
  return (
    <Tag className={`gold-text glow font-script leading-[1.1] px-[0.15em] pt-[0.15em] pb-[0.12em] ${className}`}>
      <span className="block">{D.couple.groom.nickName}</span>
      <span className="block text-[0.62em] text-white/80" style={{ WebkitTextFillColor: "currentcolor" }}>&amp;</span>
      <span className="block">{D.couple.bride.nickName}</span>
    </Tag>
  );
}

// tanda hubung tidak boleh jadi tempat pindah baris (mis. "putra-putri")
const keepHyphen = (s = "") => s.replace(/-/g, "\u2060-\u2060");

function Person({ p, role, child, delay }) {
  return (
    <div className="reveal text-center" style={{ transitionDelay: `${delay}ms` }}>
      <div className="frame arch-glow mx-auto h-64 w-52 rounded-t-full p-2 md:h-80 md:w-64">
        <img src={p.photo} alt={p.fullName} loading="lazy" className="h-full w-full rounded-t-full object-cover object-top" />
      </div>
      <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.4em] text-gold">{role}</p>
      <h3 className="mt-2 font-script text-5xl leading-[1.15] text-ink md:text-6xl">{p.fullName}</h3>
      <p className="mt-3 font-serif text-lg leading-7 text-ink/70">
        {p.childOrder || child}<br />{[p.father, p.mother].filter(Boolean).length === 2 ? "pasangan " : "dari "}
        {[p.father, p.mother].filter(Boolean).map((n, i) => <span key={n}>{i > 0 && " & "}<b className="text-ink">{n}</b></span>)}
      </p>
      {p.instagram && <p className="mt-3 text-xs tracking-widest text-gold">{p.instagram}</p>}
    </div>
  );
}

function EventCard({ e, delay }) {
  return (
    <div className="reveal frame rounded-3xl bg-ink-2/70 p-8 text-center md:p-10" style={{ transitionDelay: `${delay}ms` }}>
      <Sparkles className="mx-auto text-gold" size={26} />
      <h3 className="mt-4 font-script text-4xl text-gold-lt md:text-5xl">{e.title}</h3>
      <Divider className="my-5" />
      <ul className="space-y-3 font-serif text-xl text-white/85">
        <li className="flex items-center justify-center gap-2"><CalendarDays size={18} className="text-gold" />{e.dayDate}</li>
        <li className="flex items-center justify-center gap-2"><Clock size={18} className="text-gold" />{e.time}</li>
        <li className="pt-1"><b className="text-white">{e.venue}</b><br /><span className="text-white/65">{e.address}</span></li>
      </ul>
      {e.mapsUrl && (
      <a href={e.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-line mt-7">
          <MapPin size={16} /> Buka Maps
        </a>
      )}
    </div>
  );
}

export default function App() {
  const g = D.couple.groom, b = D.couple.bride;
  const audioRef = useRef(null), videoRef = useRef(null);
  const stageRef = useRef("cover"), failedRef = useRef(false);

  const [stage, setStage] = useState("cover"); // cover -> video -> invite
  const [guest, setGuest] = useState("Tamu Undangan");
  const [playing, setPlaying] = useState(false);
  const [vProgress, setVProgress] = useState(0);
  const [videoVisible, setVideoVisible] = useState(false); // tirai hitam + video
  const [buffering, setBuffering] = useState(false);
  const [vidFade, setVidFade] = useState(false); // video memudar ke hitam di akhir
  const [heroIn, setHeroIn] = useState(false); // animasi masuk halaman undangan
  const [lightbox, setLightbox] = useState(null);
  const [copied, setCopied] = useState(false);
  const [wishes, setWishes] = useState([]);
  const [loadingW, setLoadingW] = useState(true);
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState(null);
  const [form, setForm] = useState({ name: "", attendance: "Hadir", guestTotal: "1", message: "" });
  const time = useCountdown(new Date(D.event.dateTarget).getTime());

  const go = (s) => { stageRef.current = s; setStage(s); };

  useEffect(() => {
    document.title = D.meta?.title || `${g.fullName} & ${b.fullName}`;
    const to = new URLSearchParams(window.location.search).get("to");
    if (to) setGuest(to.trim());
  }, [g.fullName, b.fullName]);

  // kunci scroll selama cover & video
  useEffect(() => {
    document.body.style.overflow = stage === "invite" ? "" : "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [stage]);

  // muat foto hero lebih awal supaya saat tirai dibuka langsung tampil
  useEffect(() => { const i = new Image(); i.src = D.media.hero; }, []);

  useEffect(() => {
    if (stage !== "invite") return;
    const t = setTimeout(() => setHeroIn(true), 300);
    return () => clearTimeout(t);
  }, [stage]);

  // pengawas video: kalau macet terlalu lama, masuk undangan; kalau terhenti sistem (mis. layar HP), lanjutkan
  useEffect(() => {
    if (stage !== "video") return;
    let last = -1, still = 0;
    const iv = setInterval(() => {
      const v = videoRef.current;
      if (!v || document.hidden) return;
      if (v.paused && !v.ended) v.play().catch(() => {});
      still = v.currentTime === last ? still + 1 : 0;
      last = v.currentTime;
      if (still >= STALL_LIMIT_S) enterInvitation();
    }, 1000);
    return () => clearInterval(iv);
  }, [stage]); // eslint-disable-line react-hooks/exhaustive-deps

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

  function enterInvitation() {
    if (stageRef.current === "invite") return;
    const v = videoRef.current;
    setBuffering(false);
    go("invite"); // halaman undangan dipasang DI BAWAH tirai hitam
    window.scrollTo(0, 0);
    playMusic();
    if (v && !v.ended) {
      // kalau dilewati: suara video diredam pelan-pelan, bukan dipotong
      const iv = setInterval(() => {
        try { v.volume = Math.max(v.volume - 0.1, 0); } catch { /* iOS: volume read-only */ }
        if (v.volume <= 0.01) clearInterval(iv);
      }, 60);
      setTimeout(() => { clearInterval(iv); v.pause(); }, 800);
    }
    // beri React waktu memasang halaman, lalu buka tirai hitam dengan lembut
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => setVideoVisible(false), 250)));
  }

  const openInvitation = () => {
    const v = videoRef.current;
    if (!v || failedRef.current) { enterInvitation(); return; }
    // "membuka kunci" audio untuk iOS (harus di dalam klik), musik asli baru jalan setelah video
    const a = audioRef.current;
    if (a) a.play().then(() => a.pause()).catch(() => {});
    try { v.volume = 1; } catch { /* iOS */ }
    v.currentTime = 0;
    setVidFade(false);
    setVProgress(0);
    setBuffering(true);
    setVideoVisible(true); // tirai hitam menutup halaman depan pelan-pelan
    go("video");
    v.play().catch(() => enterInvitation());
  };

  const toggleMusic = () => {
    const a = audioRef.current;
    if (!a) return;
    if (playing) { a.pause(); setPlaying(false); } else playMusic();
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
    const { data, error } = await supabase.from("rsvp_wishes").insert({
      wedding_slug: SLUG, guest_name: name, recipient_name: guest,
      attendance: form.attendance, guest_total: total, message,
    }).select(COLS).single();
    setSending(false);
    if (error) { console.error(error); return setNotice({ ok: false, text: "Maaf, ucapan belum berhasil dikirim. Silakan coba lagi." }); }
    setWishes((p) => [norm(data), ...p]);
    setForm({ name: "", attendance: "Hadir", guestTotal: "1", message: "" });
    setNotice({ ok: true, text: "Terima kasih, ucapan Anda berhasil dikirim." });
  };

  const copyAccount = async () => {
    const t = String(D.gift.accountNumber).replace(/\s/g, "");
    try { await navigator.clipboard.writeText(t); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { window.prompt("Salin nomor rekening:", t); }
  };

  const fadeIn = `transition-opacity duration-1000 delay-500 ${heroIn ? "opacity-100" : "opacity-0"}`;
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const NAV = [["home", "Home", Heart], ["couple", "Mempelai", Users], ["acara", "Acara", CalendarDays], ["gallery", "Galeri", Images], ["gift", "Gift", Gift], ["rsvp", "Ucapan", MessageCircle]].filter(([id]) => id !== "gift" || D.gift?.accountNumber);

  return (
    <>
      <audio ref={audioRef} src={D.media.music} loop preload="auto" />

      {/* VIDEO PEMBUKA (durasi: VIDEO_SECONDS) */}
      <div className={`fixed inset-0 z-100 bg-black transition-[opacity,visibility] ease-in-out ${videoVisible ? "visible opacity-100 duration-900" : "pointer-events-none invisible opacity-0 duration-1800"}`}>
        <video
          ref={videoRef} src={D.media.video} playsInline preload="auto"
          className={`h-dvh w-full object-contain transition-opacity ease-in-out ${stage === "video" && !vidFade ? "opacity-100 duration-1000 delay-300" : "opacity-0 duration-700"}`}
          onEnded={enterInvitation}
          onWaiting={() => setBuffering(true)}
          onPlaying={() => setBuffering(false)}
          onError={() => { failedRef.current = true; if (stageRef.current === "video") enterInvitation(); }}
          onTimeUpdate={(e) => {
            const { currentTime: t, duration: d } = e.target;
            setVProgress((t / (d || VIDEO_SECONDS)) * 100);
            if (d && d - t <= 0.9) setVidFade(true); // redup ke hitam sebelum video berakhir
          }}
        />
        {buffering && <p className="absolute inset-x-0 top-1/2 text-center text-[11px] font-semibold uppercase tracking-[0.3em] text-gold-lt">Memuat video...</p>}
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-white/10">
          <div className="h-full bg-linear-to-r from-gold-lt to-gold" style={{ width: `${vProgress}%` }} />
        </div>
        {SHOW_SKIP && (
          <button onClick={enterInvitation} className="glass absolute bottom-8 right-5 rounded-full border border-white/20 px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/85 pb-safe">
            Lewati
          </button>
        )}
      </div>

      {/* HALAMAN DEPAN + NAMA PENERIMA */}
      {stage !== "invite" && (
        <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-ink px-5 py-10 text-center">
          <img src={D.media.cover} alt="" className="kenburns absolute inset-0 h-full w-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-linear-to-b from-ink/80 via-ink/55 to-ink/95" />
          <Particles />
          <div className="frame absolute inset-4 rounded-4xl md:inset-8" aria-hidden="true" />

          <div className="rise-in relative mx-auto w-full max-w-xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.55em] text-gold-lt">The Wedding of</p>
            <CoupleNames className="mt-3 text-7xl md:text-9xl" />
            <Divider className="mt-5" />
            <p className="mt-6 font-serif text-xl tracking-wide text-white/85">{D.event.akad.dayDate}</p>

            <button onClick={openInvitation} className="btn-gold mt-8">
              <Sparkles size={16} /> Buka Undangan
            </button>

            <div className="glass frame mx-auto mt-9 rounded-3xl px-6 py-7">
              <p className="font-serif text-lg italic text-white/75">Kepada Yth. Bapak/Ibu/Saudara/i</p>
              <p className="mt-3 wrap-break-word font-serif text-3xl font-semibold text-gold-lt md:text-4xl">{guest}</p>
              <p className="mt-3 text-[11px] text-white/50">Mohon maaf apabila ada kesalahan penulisan nama atau gelar</p>
            </div>

          </div>
        </main>
      )}

      {/* ISI UNDANGAN */}
      {stage === "invite" && (
        <main className="pb-20 md:pb-0">
          <nav className={`fixed left-1/2 top-5 z-50 hidden -translate-x-1/2 rounded-full border border-gold/30 bg-ink/70 px-2 py-1.5 backdrop-blur-xl md:block ${fadeIn}`}>
            {NAV.map(([id, label]) => (
              <button key={id} onClick={() => jump(id)} className="rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/75 transition hover:bg-gold hover:text-ink">{label}</button>
            ))}
          </nav>
          <nav className={`pb-safe fixed inset-x-0 bottom-0 z-50 grid border-t border-gold/25 bg-ink/90 backdrop-blur-xl md:hidden ${fadeIn}`} style={{ gridTemplateColumns: `repeat(${NAV.length}, minmax(0, 1fr))` }}>
            {NAV.map(([id, label, Icon]) => (
              <button key={id} onClick={() => jump(id)} className="flex flex-col items-center gap-1 py-2.5 text-[10px] text-white/70 active:text-gold">
                <Icon size={18} className="text-gold" />{label}
              </button>
            ))}
          </nav>
          <button onClick={toggleMusic} aria-label="Musik" className={`fixed bottom-20 right-4 z-50 flex h-12 w-12 items-center justify-center rounded-full border border-gold/60 bg-ink/85 text-gold shadow-xl backdrop-blur md:bottom-6 md:right-6 ${fadeIn}`}>
            {playing ? <Pause size={20} /> : <Play size={20} />}
          </button>

          <section id="home" className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-ink px-5 pb-16 text-center md:pb-0">
            <div className={`absolute inset-0 transition-transform duration-2600 ease-out ${heroIn ? "scale-100" : "scale-110"}`}>
              <img src={D.media.hero} alt="" className="kenburns h-full w-full object-cover opacity-55" />
            </div>
            <div className="absolute inset-0 bg-linear-to-b from-ink/60 via-ink/30 to-ink" />
            <Particles />
            <div className={`relative max-w-3xl py-16 md:py-24 transition-all duration-1800 ease-out ${heroIn ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}>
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
              <p className="mt-6 font-serif text-2xl italic leading-10 text-ink/80 md:text-3xl">“{D.text.quote}”</p>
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

          <section className="relative overflow-hidden bg-ink px-5 py-20 md:py-28">
            <Particles count={10} />
            <Title light label="Countdown" title="Menuju Hari Bahagia" />
            <div className="relative mx-auto mt-12 grid max-w-3xl grid-cols-4 gap-2 md:gap-5">
              {Object.entries(time).map(([k, v]) => (
                <div key={k} className="reveal frame rounded-2xl bg-ink-2/80 py-5 text-center md:py-8">
                  <div className="gold-text font-serif text-4xl font-semibold md:text-6xl">{String(v).padStart(2, "0")}</div>
                  <div className="mt-1 text-[9px] font-semibold uppercase tracking-[0.25em] text-white/60 md:text-xs">{k}</div>
                </div>
              ))}
            </div>
            {Object.values(time).every((v) => v === 0) && <p className="relative mt-8 text-center font-serif text-2xl text-gold-lt">Hari bahagia telah tiba. Mohon doa restu Anda.</p>}
          </section>

          <section id="acara" className="bg-ink-2 px-5 py-20 md:py-28">
            <Title light label="Acara" title="Jadwal & Lokasi" desc={D.text.closing} />
            <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-2">
              <EventCard e={D.event.akad} delay={0} />
              <EventCard e={D.event.reception} delay={150} />
            </div>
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
                  <p className="mt-2 font-serif text-lg leading-8 text-ink/70">{s.description}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="gallery" className="bg-ink px-5 py-20 md:py-28">
            <Title light label="Galeri" title="Momen Bahagia" />
            <div className="mx-auto mt-12 max-w-6xl columns-2 gap-3 md:columns-3 md:gap-4">
              {D.media.gallery.map((src, i) => (
                <button key={`${src}-${i}`} onClick={() => setLightbox(src)} className="reveal frame mb-3 block w-full overflow-hidden rounded-2xl p-1.5 md:mb-4">
                  <img src={src} alt={`Galeri ${i + 1}`} loading="lazy" className="w-full rounded-xl object-cover transition duration-700 hover:scale-105" />
                </button>
              ))}
            </div>
          </section>

          {D.gift?.accountNumber && (
          <section id="gift" className="bg-ivory px-5 py-20 md:py-28">
            <div className="reveal frame paper mx-auto max-w-2xl rounded-4xl px-6 py-12 text-center md:px-12">
              <Gift className="mx-auto text-gold" size={30} />
              <h2 className="mt-3 font-script text-5xl text-ink">Wedding Gift</h2>
              <p className="mx-auto mt-3 max-w-md font-serif text-lg leading-8 text-ink/70">Doa restu Anda merupakan hadiah terindah bagi kami. Namun bila ingin memberi tanda kasih, dapat melalui rekening berikut.</p>
              <div className="mx-auto mt-7 max-w-sm rounded-2xl bg-ink px-6 py-6 text-white">
                {D.gift.logo && (
                  <img
                    src={D.gift.logo}
                    alt={`Logo ${D.gift.bank}`}
                    loading="lazy"
                    className="glow mx-auto mb-3 h-14 w-14 rounded-full object-cover ring-2 ring-gold/40"
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                  />
                )}
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-gold">{D.gift.bank}</p>
                <p className="gold-text mt-2 font-serif text-3xl font-semibold tracking-wider">{D.gift.accountNumber}</p>
                <p className="mt-1 text-sm text-white/65">a.n. {D.gift.accountName}</p>
                <button onClick={copyAccount} className="btn-gold mt-5 px-6! py-3!">{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? "Tersalin" : "Salin Nomor"}</button>
              </div>
              {D.gift.giftAddress && <p className="mt-6 text-sm text-ink/55">Alamat kirim kado: {D.gift.giftAddress}</p>}
            </div>
          </section>
          )}

          <section id="rsvp" className="bg-ink-2 px-5 py-20 md:py-28">
            <Title light label="RSVP" title="Ucapan & Doa" desc="Kirimkan doa terbaik serta konfirmasi kehadiran Anda." />
            <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-2">
              <form onSubmit={submit} className="reveal frame space-y-3 rounded-3xl bg-ink/60 p-6 md:p-8">
                <input className="input-lux" placeholder="Nama Anda" value={form.name} disabled={sending} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                <select className="input-lux" value={form.attendance} disabled={sending} onChange={(e) => setForm({ ...form, attendance: e.target.value, guestTotal: e.target.value === "Belum bisa hadir" ? "0" : form.guestTotal === "0" ? "1" : form.guestTotal })}>
                  <option>Hadir</option><option>Belum bisa hadir</option>
                </select>
                <input className="input-lux" type="number" inputMode="numeric" min="0" max="10" placeholder="Jumlah tamu" value={form.guestTotal} disabled={sending} onChange={(e) => setForm({ ...form, guestTotal: e.target.value })} />
                <textarea className="input-lux min-h-32 resize-none" placeholder="Tulis ucapan dan doa" value={form.message} disabled={sending} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                {notice && <p className={`rounded-xl px-4 py-3 text-sm ${notice.ok ? "bg-emerald-500/15 text-emerald-300" : "bg-red-500/15 text-red-300"}`}>{notice.text}</p>}
                <button type="submit" disabled={sending} className="btn-gold w-full disabled:opacity-60"><Send size={15} />{sending ? "Mengirim..." : "Kirim Ucapan"}</button>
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
                      </div>
                    )) : <p className="text-white/55">Belum ada ucapan. Jadilah yang pertama mengirim doa.</p>}
                </div>
              </div>
            </div>
          </section>

          <footer className="relative overflow-hidden bg-ink px-5 py-24 text-center">
            <img src={D.media.cover} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
            <div className="absolute inset-0 bg-ink/80" />
            <div className="reveal relative mx-auto max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.5em] text-gold">Terima Kasih</p>
              <CoupleNames as="h2" className="mt-3 text-6xl md:text-8xl" />
              <Divider className="mt-6" />
              <p className="mx-auto mt-6 max-w-md font-serif text-xl leading-8 text-white/75">Terima kasih atas doa dan restu yang diberikan. Kehadiran Anda adalah kebahagiaan dan kehormatan bagi kami sekeluarga.</p>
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