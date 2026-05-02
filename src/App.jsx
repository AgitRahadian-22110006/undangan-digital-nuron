import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AtSign,
  CalendarDays,
  Check,
  Copy,
  Gift,
  Heart,
  MapPin,
  Music,
  PauseCircle,
  PlayCircle,
  Send,
  Sparkles,
} from "lucide-react";

import { invitationData } from "./data/invitationData";
import { supabase } from "./lib/supabaseClient";
import CountdownBox from "./components/CountdownBox";
import SectionTitle from "./components/SectionTitle";
import EventCard from "./components/EventCard";

const WEDDING_SLUG = "adam-aisyah";

function normalizeWish(row) {
  return {
    id: row.id,
    name: row.guest_name,
    recipientName: row.recipient_name,
    attendance: row.attendance,
    guestTotal: row.guest_total,
    message: row.message,
    createdAt: row.created_at,
  };
}

function classNames(...items) {
  return items.filter(Boolean).join(" ");
}

function FloatingParticles({ light = false }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 18 }).map((_, index) => (
        <span
          key={index}
          className={classNames(
            "particle absolute rounded-full",
            light ? "bg-white/45" : "bg-sky-300/35"
          )}
          style={{
            left: `${(index * 17 + 9) % 100}%`,
            top: `${(index * 23 + 7) % 100}%`,
            width: `${6 + (index % 4) * 3}px`,
            height: `${6 + (index % 4) * 3}px`,
            animationDelay: `${index * 0.38}s`,
            animationDuration: `${7 + (index % 5)}s`,
          }}
        />
      ))}
    </div>
  );
}

function LuxuryOrnaments({ dark = false }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div
        className={classNames(
          "absolute -left-28 top-12 h-80 w-80 rounded-full blur-3xl animate-float-soft",
          dark ? "bg-sky-300/25" : "bg-sky-300/35"
        )}
      />
      <div
        className={classNames(
          "absolute -right-24 top-1/3 h-96 w-96 rounded-full blur-3xl animate-float-slow",
          dark ? "bg-blue-500/25" : "bg-blue-400/25"
        )}
      />
      <div className="absolute left-1/2 top-8 h-px w-[70vw] -translate-x-1/2 bg-linear-to-r from-transparent via-sky-300/50 to-transparent" />
      <div className="absolute bottom-12 left-1/2 h-px w-[55vw] -translate-x-1/2 bg-linear-to-r from-transparent via-blue-300/40 to-transparent" />
    </div>
  );
}

function PersonCard({ person, role, childLabel, delay = 0 }) {
  return (
    <div
      data-reveal
      className="premium-card group relative overflow-hidden rounded-4xl border border-sky-100/80 bg-white/90 p-7 text-center shadow-[0_30px_100px_rgba(14,116,144,0.12)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_35px_120px_rgba(14,116,144,0.2)] md:p-9"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="absolute -right-24 -top-24 h-56 w-56 rounded-full bg-sky-200/60 blur-3xl transition duration-700 group-hover:scale-125" />
      <div className="absolute -bottom-24 -left-24 h-56 w-56 rounded-full bg-blue-200/60 blur-3xl transition duration-700 group-hover:scale-125" />
      <div className="absolute inset-0 bg-[linear-gradient(120deg,transparent,rgba(255,255,255,0.75),transparent)] opacity-0 transition duration-700 group-hover:translate-x-full group-hover:opacity-70" />

      <div className="relative mx-auto h-56 w-56 overflow-hidden rounded-full bg-linear-to-br from-sky-100 via-white to-blue-100 p-2 shadow-2xl ring-1 ring-sky-100 md:h-64 md:w-64">
        <div className="absolute inset-0 rounded-full bg-[conic-gradient(from_120deg,transparent,#7dd3fc,transparent,#2563eb,transparent)] opacity-60 animate-spin-luxury" />
        <img
          className="relative h-full w-full rounded-full object-cover transition duration-700 group-hover:scale-110"
          src={person.photo}
          alt={person.fullName}
        />
      </div>

      <p className="relative mt-7 text-xs font-black uppercase tracking-[0.36em] text-sky-700">
        {role}
      </p>

      <h3 className="relative mt-3 font-serif text-3xl font-black text-slate-950 md:text-5xl">
        {person.fullName}
      </h3>

      <p className="relative mt-4 text-slate-500">{person.childOrder}</p>

      <p className="relative mx-auto mt-3 max-w-md leading-8 text-slate-600">
        {childLabel} dari pasangan
        <br />
        <span className="font-bold text-slate-900">{person.father}</span>
        {" & "}
        <span className="font-bold text-slate-900">{person.mother}</span>
      </p>

      <div className="relative mt-6 inline-flex items-center gap-2 rounded-full border border-sky-100 bg-sky-50/90 px-5 py-2.5 text-sm font-bold text-sky-800 shadow-sm transition duration-300 group-hover:border-sky-200 group-hover:bg-white">
        <AtSign size={16} />
        {person.instagram}
      </div>
    </div>
  );
}

function LoveStoryCard({ item, index }) {
  return (
    <div
      data-reveal
      className="group relative overflow-hidden rounded-4xl border border-sky-100/80 bg-white/90 p-7 shadow-[0_25px_90px_rgba(14,116,144,0.1)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:border-sky-200 hover:shadow-[0_35px_110px_rgba(14,116,144,0.18)]"
      style={{ transitionDelay: `${index * 110}ms` }}
    >
      <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-transparent via-sky-500 to-transparent opacity-70" />
      <div className="absolute -right-16 -top-16 h-36 w-36 rounded-full bg-sky-200/70 blur-3xl transition duration-500 group-hover:scale-125" />
      <div className="relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-linear-to-br from-sky-500 to-blue-700 font-black text-white shadow-xl shadow-sky-700/25 ring-8 ring-sky-50">
        {String(index + 1).padStart(2, "0")}
      </div>

      <p className="relative mt-7 text-sm font-black uppercase tracking-[0.24em] text-sky-700">
        {item.date}
      </p>

      <h3 className="relative mt-2 font-serif text-2xl font-black text-slate-950">
        {item.title}
      </h3>

      <p className="relative mt-4 leading-8 text-slate-600">{item.description}</p>
    </div>
  );
}

function GalleryItem({ image, index }) {
  return (
    <div
      data-reveal
      className="group gallery-card relative overflow-hidden rounded-4xl bg-sky-100 shadow-[0_25px_90px_rgba(15,23,42,0.14)] ring-1 ring-sky-100/80"
      style={{ transitionDelay: `${index * 70}ms` }}
    >
      <img
        src={image}
        alt={`Galeri ${index + 1}`}
        className="h-80 w-full object-cover transition duration-1200 group-hover:scale-[1.15]"
      />
      <div className="absolute inset-0 bg-linear-to-t from-slate-950/55 via-transparent to-white/5 opacity-0 transition duration-500 group-hover:opacity-100" />
      <div className="absolute bottom-4 left-4 right-4 translate-y-5 rounded-2xl border border-white/20 bg-white/15 px-4 py-3 text-sm font-bold text-white opacity-0 shadow-xl backdrop-blur-md transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">
        Moment {String(index + 1).padStart(2, "0")}
      </div>
    </div>
  );
}

function WishCard({ wish, index = 0 }) {
  return (
    <div
      data-reveal
      className="group rounded-[1.6rem] border border-sky-50 bg-white/95 p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-sky-100 hover:shadow-[0_18px_60px_rgba(14,116,144,0.12)]"
      style={{ transitionDelay: `${Math.min(index * 40, 300)}ms` }}
    >
      <div className="flex items-center justify-between gap-3">
        <strong className="text-slate-950">{wish.name}</strong>

        <span className="rounded-full bg-linear-to-r from-sky-50 to-blue-50 px-3 py-1 text-xs font-bold text-sky-800 ring-1 ring-sky-100">
          {wish.attendance}
        </span>
      </div>

      <p className="mt-3 leading-7 text-slate-600">{wish.message}</p>

      {wish.guestTotal !== undefined && wish.guestTotal !== null && (
        <p className="mt-3 text-sm text-slate-400">Jumlah tamu: {wish.guestTotal}</p>
      )}
    </div>
  );
}

export default function App() {
  const audioRef = useRef(null);

  const weddingDate = useMemo(
    () => new Date(invitationData.event.dateTarget),
    []
  );

  const groom = invitationData.couple.groom;
  const bride = invitationData.couple.bride;

  const [isOpen, setIsOpen] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [guestName, setGuestName] = useState("Tamu Undangan");

  const [isLoadingWishes, setIsLoadingWishes] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [wishError, setWishError] = useState("");

  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const [formData, setFormData] = useState({
    name: "",
    attendance: "Hadir",
    guestTotal: "1",
    message: "",
  });

  const [wishes, setWishes] = useState([]);

  useEffect(() => {
    document.title =
      invitationData.meta?.title ||
      `${groom.fullName} & ${bride.fullName} | Wedding Invitation`;
  }, [groom.fullName, bride.fullName]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const guest = params.get("to");

    if (guest) {
      setGuestName(guest);
    }
  }, []);

  useEffect(() => {
    const updateCountdown = () => {
      const distance = weddingDate.getTime() - new Date().getTime();

      if (distance <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      setTimeLeft({
        days: Math.floor(distance / (1000 * 60 * 60 * 24)),
        hours: Math.floor((distance / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((distance / (1000 * 60)) % 60),
        seconds: Math.floor((distance / 1000) % 60),
      });
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, [weddingDate]);

  useEffect(() => {
    const fetchWishes = async () => {
      setIsLoadingWishes(true);
      setWishError("");

      const { data, error } = await supabase
        .from("rsvp_wishes")
        .select(
          "id, guest_name, recipient_name, attendance, guest_total, message, created_at"
        )
        .eq("wedding_slug", WEDDING_SLUG)
        .eq("is_approved", true)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) {
        console.error("Gagal mengambil ucapan:", error);
        setWishError("Ucapan belum bisa dimuat. Coba refresh halaman.");
        setWishes([]);
      } else {
        setWishes((data ?? []).map(normalizeWish));
      }

      setIsLoadingWishes(false);
    };

    fetchWishes();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const page = document.documentElement;
      const maxScroll = Math.max(page.scrollHeight - window.innerHeight, 1);
      setScrollProgress(Math.min((window.scrollY / maxScroll) * 100, 100));
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const revealItems = document.querySelectorAll("[data-reveal]");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -70px 0px" }
    );

    revealItems.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, [isOpen, wishes.length]);

  useEffect(() => {
    if (!isAutoScrolling) return;

    const interval = setInterval(() => {
      const page = document.documentElement;
      const maxScroll = page.scrollHeight - window.innerHeight;

      if (window.scrollY >= maxScroll - 8) {
        setIsAutoScrolling(false);
        return;
      }

      window.scrollBy({ top: 1.4, behavior: "auto" });
    }, 16);

    return () => clearInterval(interval);
  }, [isAutoScrolling]);

  const playMusic = async () => {
    if (!audioRef.current) return;

    try {
      audioRef.current.volume = 0.55;
      await audioRef.current.play();
      setIsMusicPlaying(true);
    } catch (error) {
      setIsMusicPlaying(false);
    }
  };

  const handleOpenInvitation = async () => {
    setIsOpen(true);
    window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 50);
    await playMusic();
  };

  const toggleMusic = async () => {
    if (!audioRef.current) return;

    if (isMusicPlaying) {
      audioRef.current.pause();
      setIsMusicPlaying(false);
      return;
    }

    await playMusic();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const guestNameInput = formData.name.trim();
    const messageInput = formData.message.trim();
    const guestTotalNumber = Number(formData.guestTotal);

    if (!guestNameInput || !messageInput) {
      alert("Silakan isi nama dan ucapan terlebih dahulu.");
      return;
    }

    if (guestNameInput.length < 2 || guestNameInput.length > 80) {
      alert("Nama harus 2 sampai 80 karakter.");
      return;
    }

    if (messageInput.length < 2 || messageInput.length > 500) {
      alert("Ucapan harus 2 sampai 500 karakter.");
      return;
    }

    if (
      Number.isNaN(guestTotalNumber) ||
      guestTotalNumber < 0 ||
      guestTotalNumber > 10
    ) {
      alert("Jumlah tamu harus antara 0 sampai 10.");
      return;
    }

    setIsSubmitting(true);
    setWishError("");

    const payload = {
      wedding_slug: WEDDING_SLUG,
      guest_name: guestNameInput,
      recipient_name: guestName,
      attendance: formData.attendance,
      guest_total: guestTotalNumber,
      message: messageInput,
    };

    const { data, error } = await supabase
      .from("rsvp_wishes")
      .insert(payload)
      .select(
        "id, guest_name, recipient_name, attendance, guest_total, message, created_at"
      )
      .single();

    setIsSubmitting(false);

    if (error) {
      console.error("Gagal mengirim RSVP:", error);
      alert("Maaf, ucapan belum berhasil dikirim. Silakan coba lagi.");
      return;
    }

    setWishes((prev) => [normalizeWish(data), ...prev]);

    setFormData({
      name: "",
      attendance: "Hadir",
      guestTotal: "1",
      message: "",
    });

    alert("Terima kasih, ucapan berhasil dikirim.");
  };

  const copyAccount = async () => {
    const accountText = `${invitationData.gift.bank} ${invitationData.gift.accountNumber} a.n. ${invitationData.gift.accountName}`;

    try {
      await navigator.clipboard.writeText(accountText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (error) {
      alert(accountText);
    }
  };

  const scrollToSection = (id) => {
    const section = document.getElementById(id);
    if (!section) return;
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <audio ref={audioRef} src={invitationData.media.music} loop />

      {!isOpen ? (
        <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
          <img
            src={invitationData.media.cover}
            alt="Cover Wedding"
            className="absolute inset-0 h-full w-full scale-105 object-cover opacity-45 animate-kenburns"
          />

          <div className="absolute inset-0 bg-slate-950/70" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#7dd3fc_0%,transparent_34%),radial-gradient(circle_at_bottom,#1d4ed8_0%,transparent_38%)] opacity-60" />
          <div className="absolute inset-0 bg-[linear-gradient(115deg,transparent_0%,rgba(255,255,255,0.11)_42%,transparent_55%)] animate-shimmer-slow" />
          <LuxuryOrnaments dark />
          <FloatingParticles light />

          <section className="relative flex min-h-screen items-center justify-center px-6 py-16 text-center">
            <div className="mx-auto max-w-4xl animate-rise-in">
              <div className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-sm font-bold shadow-xl backdrop-blur-md">
                <Sparkles size={16} className="animate-pulse" />
                Wedding Invitation
              </div>

              <p className="text-sm font-black uppercase tracking-[0.5em] text-sky-100">
                The Wedding of
              </p>

              <h1 className="mt-5 font-serif text-5xl font-black leading-tight drop-shadow-2xl md:text-8xl">
                {groom.fullName}
                <span className="block bg-linear-to-r from-sky-100 via-white to-blue-100 bg-clip-text text-transparent animate-text-glow">
                  &
                </span>
                {bride.fullName}
              </h1>

              <div className="mx-auto mt-8 h-px w-40 bg-linear-to-r from-transparent via-sky-200 to-transparent" />

              <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-white/80 md:text-lg">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>

              <div className="mx-auto mt-4 inline-flex rounded-full border border-white/30 bg-white/15 px-8 py-4 text-lg font-black shadow-2xl backdrop-blur-md md:text-xl">
                {guestName}
              </div>

              <p className="mt-5 text-sm text-white/70">
                Mohon maaf apabila ada kesalahan penulisan nama atau gelar
              </p>

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="press-effect btn-shine mx-auto mt-10 inline-flex items-center gap-2 overflow-hidden rounded-full bg-white px-9 py-4 font-black text-slate-950 shadow-2xl shadow-sky-950/30 transition duration-300 hover:-translate-y-1 hover:bg-sky-50"
              >
                <Sparkles size={18} />
                Buka Undangan
              </button>
            </div>
          </section>
        </main>
      ) : (
        <main className="min-h-screen overflow-hidden bg-[#f4fbff] text-slate-800">
          <div className="fixed left-0 top-0 z-60 h-1 w-full bg-slate-950/5">
            <div
              className="h-full rounded-r-full bg-linear-to-r from-sky-400 via-blue-600 to-sky-300 shadow-[0_0_18px_rgba(14,165,233,0.7)] transition-all duration-150"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>

          <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3">
            <button
              type="button"
              onClick={toggleMusic}
              className={classNames(
                "press-effect group relative inline-flex h-14 w-14 items-center justify-center rounded-full bg-slate-950 text-white shadow-xl shadow-sky-900/25 transition duration-300 hover:scale-105 hover:bg-sky-900",
                isMusicPlaying && "music-playing"
              )}
              aria-label="Toggle music"
            >
              <span className="absolute inset-0 rounded-full border border-sky-300/40" />
              {isMusicPlaying ? <PauseCircle size={28} /> : <PlayCircle size={28} />}
            </button>

            <button
              type="button"
              onClick={() => setIsAutoScrolling((prev) => !prev)}
              className="press-effect inline-flex h-14 w-14 items-center justify-center rounded-full border border-white/40 bg-white/90 text-sky-900 shadow-xl shadow-sky-900/15 backdrop-blur-md transition duration-300 hover:scale-105 hover:bg-sky-50"
              aria-label="Auto scroll"
              title="Auto scroll"
            >
              {isAutoScrolling ? <PauseCircle size={26} /> : <PlayCircle size={26} />}
            </button>
          </div>

          <nav className="fixed left-1/2 top-5 z-50 hidden -translate-x-1/2 rounded-full border border-white/50 bg-white/75 px-3 py-2 shadow-xl shadow-sky-900/10 backdrop-blur-xl md:block">
            <div className="flex items-center gap-1 text-xs font-black text-slate-600">
              {[
                ["home", "Home"],
                ["couple", "Mempelai"],
                ["acara", "Acara"],
                ["gallery", "Galeri"],
                ["rsvp", "RSVP"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollToSection(id)}
                  className="rounded-full px-4 py-2 transition duration-300 hover:bg-sky-100 hover:text-sky-900"
                >
                  {label}
                </button>
              ))}
            </div>
          </nav>

          <section id="home" className="relative min-h-screen overflow-hidden">
            <img
              src={invitationData.media.hero}
              alt="Hero Wedding"
              className="absolute inset-0 h-full w-full scale-105 object-cover animate-kenburns"
            />

            <div className="absolute inset-0 bg-slate-950/58" />
            <div className="absolute inset-0 bg-linear-to-b from-slate-950/20 via-slate-950/35 to-[#f4fbff]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_18%,rgba(56,189,248,0.35),transparent_32%),radial-gradient(circle_at_15%_70%,rgba(37,99,235,0.28),transparent_30%)]" />
            <LuxuryOrnaments dark />
            <FloatingParticles light />

            <div className="relative mx-auto flex min-h-screen max-w-6xl items-center px-6 py-24">
              <div className="max-w-3xl text-white" data-reveal>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-sm font-bold shadow-xl backdrop-blur-md">
                  <Heart size={16} className="animate-heartbeat" />
                  Wedding Invitation
                </div>

                <h1 className="mt-6 font-serif text-5xl font-black leading-tight drop-shadow-2xl md:text-7xl lg:text-8xl">
                  {groom.fullName}
                  <span className="block bg-linear-to-r from-sky-100 via-white to-blue-200 bg-clip-text text-transparent">
                    &
                  </span>
                  {bride.fullName}
                </h1>

                <p className="mt-6 max-w-2xl text-base leading-8 text-white/85 md:text-lg">
                  {invitationData.text.opening}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => scrollToSection("acara")}
                    className="press-effect inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-bold text-slate-950 shadow-xl transition duration-300 hover:-translate-y-1 hover:bg-sky-50"
                  >
                    <CalendarDays size={18} />
                    {invitationData.event.akad.dayDate}
                  </button>

                  <button
                    type="button"
                    onClick={() => scrollToSection("acara")}
                    className="press-effect inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-5 py-3 font-bold text-white shadow-xl backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:bg-white/25"
                  >
                    <MapPin size={18} />
                    Lihat Lokasi
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => scrollToSection("countdown")}
              className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-center text-xs font-bold uppercase tracking-[0.32em] text-white/75"
            >
              <span className="mb-3 block">Scroll</span>
              <span className="mx-auto block h-10 w-6 rounded-full border border-white/40 p-1">
                <span className="block h-2 w-2 rounded-full bg-white animate-scroll-dot" />
              </span>
            </button>
          </section>

          <section id="countdown" className="relative px-6 py-24">
            <LuxuryOrnaments />
            <div className="relative mx-auto max-w-5xl">
              <SectionTitle
                label="Countdown"
                title="Menuju Hari Bahagia"
                description="Dengan penuh kebahagiaan, kami mengundang Anda untuk hadir di hari istimewa kami."
              />

              <div className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-4">
                <CountdownBox label="Hari" value={timeLeft.days} delay={0} />
                <CountdownBox label="Jam" value={timeLeft.hours} delay={90} />
                <CountdownBox label="Menit" value={timeLeft.minutes} delay={180} />
                <CountdownBox label="Detik" value={timeLeft.seconds} delay={270} />
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden bg-white px-6 py-24">
            <img
              src={invitationData.media.gallery[2]}
              alt="Background quote"
              className="absolute inset-0 h-full w-full object-cover opacity-10"
            />
            <div className="absolute inset-0 bg-linear-to-b from-white via-sky-50/80 to-white" />
            <FloatingParticles />

            <div
              data-reveal
              className="relative mx-auto max-w-4xl rounded-[2.2rem] border border-sky-100 bg-white/85 p-8 text-center shadow-[0_30px_110px_rgba(14,116,144,0.14)] backdrop-blur-xl md:p-12"
            >
              <Sparkles className="mx-auto mb-6 text-sky-700 animate-pulse" size={34} />
              <div className="mx-auto mb-6 h-px w-28 bg-linear-to-r from-transparent via-sky-500 to-transparent" />
              <p className="font-serif text-2xl leading-10 text-slate-700 md:text-3xl">
                "{invitationData.text.quote}"
              </p>
              <p className="mt-5 font-black text-sky-800">{invitationData.text.quoteSource}</p>
            </div>
          </section>

          <section id="couple" className="relative px-6 py-24">
            <LuxuryOrnaments />
            <div className="relative mx-auto max-w-6xl">
              <SectionTitle
                label="Mempelai"
                title="Bride & Groom"
                description="Dua hati yang dipersatukan dalam ikatan suci pernikahan."
              />

              <div className="mt-14 grid gap-7 md:grid-cols-2">
                <PersonCard person={groom} role="Mempelai Pria" childLabel="Putra" delay={0} />
                <PersonCard person={bride} role="Mempelai Wanita" childLabel="Putri" delay={130} />
              </div>
            </div>
          </section>

          <section id="acara" className="relative overflow-hidden bg-white px-6 py-24">
            <img
              src={invitationData.media.gallery[3]}
              alt="Background acara"
              className="absolute inset-0 h-full w-full object-cover opacity-10"
            />
            <div className="absolute inset-0 bg-white/88" />
            <LuxuryOrnaments />

            <div className="relative mx-auto max-w-6xl">
              <SectionTitle
                label="Acara"
                title="Jadwal & Lokasi"
                description={invitationData.text.closing}
              />

              <div className="mt-14 grid gap-7 md:grid-cols-2">
                <EventCard event={invitationData.event.akad} delay={0} />
                <EventCard event={invitationData.event.reception} delay={130} />
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden px-6 py-24">
            <img
              src={invitationData.media.gallery[4]}
              alt="Background love story"
              className="absolute inset-0 h-full w-full object-cover opacity-10"
            />
            <div className="absolute inset-0 bg-[#f4fbff]/92" />
            <FloatingParticles />

            <div className="relative mx-auto max-w-6xl">
              <SectionTitle
                label="Love Story"
                title="Cerita Cinta Kami"
                description="Setiap perjalanan memiliki cerita. Inilah kisah singkat perjalanan kami."
              />

              <div className="mt-14 grid gap-6 md:grid-cols-4">
                {invitationData.loveStory.map((item, index) => (
                  <LoveStoryCard key={item.title} item={item} index={index} />
                ))}
              </div>
            </div>
          </section>

          <section id="gallery" className="relative bg-white px-6 py-24">
            <LuxuryOrnaments />
            <div className="relative mx-auto max-w-6xl">
              <SectionTitle
                label="Galeri"
                title="Momen Bahagia"
                description="Beberapa kenangan indah yang menjadi bagian dari perjalanan kami."
              />

              <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {invitationData.media.gallery.map((image, index) => (
                  <GalleryItem key={image} image={image} index={index} />
                ))}
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden px-6 py-24">
            <img
              src={invitationData.media.gallery[5]}
              alt="Background gift"
              className="absolute inset-0 h-full w-full object-cover opacity-10"
            />
            <div className="absolute inset-0 bg-linear-to-b from-[#f4fbff] via-white/90 to-[#f4fbff]" />
            <FloatingParticles />

            <div
              data-reveal
              className="premium-card relative mx-auto max-w-3xl overflow-hidden rounded-[2.2rem] border border-sky-100 bg-white/95 p-8 text-center shadow-[0_30px_110px_rgba(14,116,144,0.16)] backdrop-blur-xl md:p-10"
            >
              <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-sky-200/70 blur-3xl" />
              <Gift className="relative mx-auto text-sky-800 animate-float-soft" size={40} />

              <h2 className="relative mt-4 font-serif text-4xl font-black text-slate-950 md:text-5xl">
                Wedding Gift
              </h2>

              <p className="relative mx-auto mt-4 max-w-xl leading-8 text-slate-600">
                Doa restu Anda merupakan hadiah terindah bagi kami. Namun apabila ingin memberikan tanda kasih, dapat melalui rekening berikut.
              </p>

              <div className="relative mx-auto mt-8 max-w-md rounded-[1.7rem] border border-sky-100 bg-linear-to-br from-sky-50 to-white p-6 shadow-sm">
                <p className="text-sm font-bold uppercase tracking-widest text-slate-500">
                  {invitationData.gift.bank}
                </p>

                <p className="mt-2 text-2xl font-black tracking-wide text-slate-950">
                  {invitationData.gift.accountNumber}
                </p>

                <p className="mt-1 text-slate-500">a.n. {invitationData.gift.accountName}</p>

                <button
                  type="button"
                  onClick={copyAccount}
                  className="press-effect btn-shine mt-5 inline-flex items-center justify-center gap-2 overflow-hidden rounded-full bg-sky-800 px-7 py-3 font-black text-white shadow-lg shadow-sky-900/20 transition duration-300 hover:-translate-y-1 hover:bg-blue-900"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                  {copied ? "Tersalin" : "Salin Nomor"}
                </button>
              </div>

              <p className="relative mt-6 text-sm text-slate-500">
                Alamat kirim kado: {invitationData.gift.giftAddress}
              </p>
            </div>
          </section>

          <section id="rsvp" className="relative bg-white px-6 py-24">
            <LuxuryOrnaments />
            <div className="relative mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
              <div data-reveal className="rounded-[2.2rem] border border-sky-100 bg-linear-to-br from-sky-50 via-white to-blue-50/70 p-8 shadow-[0_30px_110px_rgba(14,116,144,0.13)]">
                <Music className="mb-4 text-sky-800 animate-float-soft" size={34} />

                <h2 className="font-serif text-4xl font-black text-slate-950 md:text-5xl">
                  RSVP & Ucapan
                </h2>

                <p className="mt-4 leading-8 text-slate-600">
                  Silakan kirimkan doa terbaik serta konfirmasi kehadiran Anda.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-4">
                  <input
                    value={formData.name}
                    onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                    className="luxury-input"
                    placeholder="Nama Anda"
                    disabled={isSubmitting}
                  />

                  <select
                    value={formData.attendance}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        attendance: event.target.value,
                        guestTotal:
                          event.target.value === "Belum bisa hadir"
                            ? "0"
                            : formData.guestTotal === "0"
                            ? "1"
                            : formData.guestTotal,
                      })
                    }
                    className="luxury-input"
                    disabled={isSubmitting}
                  >
                    <option>Hadir</option>
                    <option>Belum bisa hadir</option>
                  </select>

                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={formData.guestTotal}
                    onChange={(event) => setFormData({ ...formData, guestTotal: event.target.value })}
                    className="luxury-input"
                    placeholder="Jumlah tamu yang hadir"
                    disabled={isSubmitting}
                  />

                  <textarea
                    value={formData.message}
                    onChange={(event) => setFormData({ ...formData, message: event.target.value })}
                    className="luxury-input min-h-32 resize-none"
                    placeholder="Tulis ucapan dan doa"
                    disabled={isSubmitting}
                  />

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="press-effect btn-shine inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-slate-950 px-7 py-4 font-black text-white shadow-lg shadow-sky-900/15 transition duration-300 hover:-translate-y-1 hover:bg-sky-950 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Send size={18} />
                    {isSubmitting ? "Mengirim..." : "Kirim Ucapan"}
                  </button>
                </form>
              </div>

              <div data-reveal className="rounded-[2.2rem] border border-sky-100 bg-linear-to-br from-sky-50 via-white to-blue-50/70 p-8 shadow-[0_30px_110px_rgba(14,116,144,0.13)]">
                <h3 className="font-serif text-3xl font-black text-slate-950 md:text-4xl">
                  Doa dari Tamu
                </h3>

                {wishError && (
                  <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
                    {wishError}
                  </p>
                )}

                <div className="custom-scroll mt-6 max-h-128 space-y-4 overflow-auto pr-2">
                  {isLoadingWishes ? (
                    <div className="rounded-[1.6rem] bg-white p-5 text-slate-500 shadow-sm">
                      Memuat ucapan...
                    </div>
                  ) : wishes.length > 0 ? (
                    wishes.map((wish, index) => (
                      <WishCard key={wish.id || wish.name} wish={wish} index={index} />
                    ))
                  ) : (
                    <div className="rounded-[1.6rem] bg-white p-5 text-slate-500 shadow-sm">
                      Belum ada ucapan. Jadilah yang pertama mengirim doa.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          <footer className="relative overflow-hidden bg-slate-950 px-6 py-24 text-center text-white">
            <img
              src={invitationData.media.cover}
              alt="Footer Wedding"
              className="absolute inset-0 h-full w-full object-cover opacity-20 animate-kenburns"
            />

            <div className="absolute inset-0 bg-slate-950/80" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#38bdf8_0%,transparent_34%)] opacity-30" />
            <FloatingParticles light />

            <div className="relative mx-auto max-w-3xl" data-reveal>
              <p className="text-sm font-black uppercase tracking-[0.38em] text-sky-200">
                Thank You
              </p>

              <h2 className="mt-4 font-serif text-4xl font-black md:text-6xl">
                {groom.fullName} & {bride.fullName}
              </h2>

              <div className="mx-auto mt-7 h-px w-36 bg-linear-to-r from-transparent via-sky-200 to-transparent" />

              <p className="mx-auto mt-7 max-w-xl leading-8 text-white/75">
                Terima kasih atas doa dan restu yang diberikan. Kehadiran Anda menjadi kebahagiaan dan kehormatan bagi kami sekeluarga.
              </p>

              <p className="mt-8 text-sm text-white/45">2026 Wedding Invitation</p>
            </div>
          </footer>
        </main>
      )}
    </>
  );
}