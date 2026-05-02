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

function PersonCard({ person, role, childLabel }) {
  return (
    <div className="group relative overflow-hidden rounded-4xl border border-sky-100 bg-white/95 p-7 text-center shadow-[0_25px_80px_rgba(15,23,42,0.07)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_30px_100px_rgba(14,116,144,0.14)]">
      <div className="absolute -right-20 -top-20 h-44 w-44 rounded-full bg-sky-100 blur-3xl" />
      <div className="absolute -bottom-20 -left-20 h-44 w-44 rounded-full bg-blue-100 blur-3xl" />

      <div className="relative mx-auto h-52 w-52 overflow-hidden rounded-full bg-linear-to-br from-sky-100 via-white to-blue-100 p-2 shadow-xl ring-1 ring-sky-100">
        <img
          className="h-full w-full rounded-full object-cover transition duration-500 group-hover:scale-105"
          src={person.photo}
          alt={person.fullName}
        />
      </div>

      <p className="relative mt-6 text-xs font-bold uppercase tracking-[0.3em] text-sky-600">
        {role}
      </p>

      <h3 className="relative mt-3 font-serif text-3xl font-bold text-slate-900 md:text-4xl">
        {person.fullName}
      </h3>

      <p className="relative mt-4 text-slate-500">{person.childOrder}</p>

      <p className="relative mx-auto mt-3 max-w-md leading-7 text-slate-600">
        {childLabel} dari pasangan
        <br />
        <span className="font-semibold text-slate-800">{person.father}</span>
        {" & "}
        <span className="font-semibold text-slate-800">{person.mother}</span>
      </p>

      <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-sky-100 bg-sky-50 px-4 py-2 text-sm font-medium text-sky-700">
        <AtSign size={16} />
        {person.instagram}
      </div>
    </div>
  );
}

function LoveStoryCard({ item, index }) {
  return (
    <div className="rounded-4xl border border-sky-100 bg-white/90 p-7 shadow-[0_20px_70px_rgba(15,23,42,0.06)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_25px_90px_rgba(14,116,144,0.13)]">
      <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-sky-100 font-bold text-sky-700 ring-8 ring-sky-50">
        {index + 1}
      </div>

      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.2em] text-sky-600">
        {item.date}
      </p>

      <h3 className="mt-2 font-serif text-2xl font-bold text-slate-900">
        {item.title}
      </h3>

      <p className="mt-4 leading-7 text-slate-600">{item.description}</p>
    </div>
  );
}

function GalleryItem({ image, index }) {
  return (
    <div className="group overflow-hidden rounded-4xl bg-sky-100 shadow-[0_20px_70px_rgba(15,23,42,0.08)] ring-1 ring-sky-100">
      <img
        src={image}
        alt={`Galeri ${index + 1}`}
        className="h-80 w-full object-cover transition duration-700 group-hover:scale-110"
      />
    </div>
  );
}

function WishCard({ wish }) {
  return (
    <div className="rounded-3xl border border-sky-50 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <strong className="text-slate-900">{wish.name}</strong>

        <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700">
          {wish.attendance}
        </span>
      </div>

      <p className="mt-3 leading-7 text-slate-600">{wish.message}</p>

      {wish.guestTotal !== undefined && wish.guestTotal !== null && (
        <p className="mt-3 text-sm text-slate-400">
          Jumlah tamu: {wish.guestTotal}
        </p>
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
        setTimeLeft({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
        });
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

  return (
    <>
      <audio ref={audioRef} src={invitationData.media.music} loop />

      {!isOpen ? (
        <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
          <img
            src={invitationData.media.cover}
            alt="Cover Wedding"
            className="absolute inset-0 h-full w-full object-cover opacity-45"
          />

          <div className="absolute inset-0 bg-slate-950/65" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#7dd3fc_0%,transparent_34%),radial-gradient(circle_at_bottom,#1d4ed8_0%,transparent_36%)] opacity-45" />
          <div className="absolute left-1/2 top-10 h-80 w-80 -translate-x-1/2 rounded-full bg-sky-300/20 blur-3xl" />

          <section className="relative flex min-h-screen items-center justify-center px-6 py-16 text-center">
            <div className="mx-auto max-w-4xl">
              <div className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2 text-sm font-medium shadow-xl backdrop-blur">
                <Sparkles size={16} />
                Wedding Invitation
              </div>

              <p className="text-sm font-semibold uppercase tracking-[0.45em] text-sky-100">
                The Wedding of
              </p>

              <h1 className="mt-5 font-serif text-5xl font-bold leading-tight md:text-8xl">
                {groom.fullName}
                <span className="block bg-linear-to-r from-sky-100 via-white to-blue-100 bg-clip-text text-transparent">
                  &
                </span>
                {bride.fullName}
              </h1>

              <div className="mx-auto mt-8 h-px w-32 bg-linear-to-r from-transparent via-sky-200 to-transparent" />

              <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-white/80 md:text-lg">
                Kepada Yth. Bapak/Ibu/Saudara/i
              </p>

              <div className="mx-auto mt-4 inline-flex rounded-full border border-white/25 bg-white/15 px-8 py-4 text-lg font-semibold shadow-xl backdrop-blur md:text-xl">
                {guestName}
              </div>

              <p className="mt-5 text-sm text-white/70">
                Mohon maaf apabila ada kesalahan penulisan nama atau gelar
              </p>

              <button
                type="button"
                onClick={handleOpenInvitation}
                className="mx-auto mt-10 inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 font-bold text-slate-900 shadow-2xl shadow-sky-950/30 transition duration-300 hover:-translate-y-1 hover:bg-sky-50"
              >
                <Sparkles size={18} />
                Buka Undangan
              </button>
            </div>
          </section>
        </main>
      ) : (
        <main className="min-h-screen bg-[#f7fcff] text-slate-800">
          <button
            type="button"
            onClick={toggleMusic}
            className="fixed bottom-5 right-5 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-white shadow-xl shadow-sky-900/20 transition duration-300 hover:scale-105 hover:bg-sky-900"
            aria-label="Toggle music"
          >
            {isMusicPlaying ? (
              <PauseCircle size={28} />
            ) : (
              <PlayCircle size={28} />
            )}
          </button>

          <section className="relative min-h-screen overflow-hidden">
            <img
              src={invitationData.media.hero}
              alt="Hero Wedding"
              className="absolute inset-0 h-full w-full object-cover"
            />

            <div className="absolute inset-0 bg-slate-950/55" />
            <div className="absolute inset-0 bg-linear-to-b from-slate-950/10 via-slate-950/30 to-[#f7fcff]" />
            <div className="absolute right-0 top-0 h-96 w-96 rounded-full bg-sky-300/25 blur-3xl" />

            <div className="relative mx-auto flex min-h-screen max-w-6xl items-center px-6 py-24">
              <div className="max-w-3xl text-white">
                <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-sm font-medium shadow-xl backdrop-blur">
                  <Heart size={16} />
                  Wedding Invitation
                </div>

                <h1 className="mt-6 font-serif text-5xl font-bold leading-tight md:text-7xl">
                  {groom.fullName}
                  <span className="block text-sky-100">&</span>
                  {bride.fullName}
                </h1>

                <p className="mt-6 max-w-2xl text-base leading-8 text-white/85 md:text-lg">
                  {invitationData.text.opening}
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-slate-900 shadow-sm">
                    <CalendarDays size={18} />
                    {invitationData.event.akad.dayDate}
                  </span>

                  <span className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-slate-900 shadow-sm">
                    <MapPin size={18} />
                    {invitationData.event.akad.address}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="px-6 py-20">
            <div className="mx-auto max-w-5xl">
              <SectionTitle
                label="Countdown"
                title="Menuju Hari Bahagia"
                description="Dengan penuh kebahagiaan, kami mengundang Anda untuk hadir di hari istimewa kami."
              />

              <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
                <CountdownBox label="Hari" value={timeLeft.days} />
                <CountdownBox label="Jam" value={timeLeft.hours} />
                <CountdownBox label="Menit" value={timeLeft.minutes} />
                <CountdownBox label="Detik" value={timeLeft.seconds} />
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden bg-white px-6 py-20">
            <img
              src={invitationData.media.gallery[2]}
              alt="Background quote"
              className="absolute inset-0 h-full w-full object-cover opacity-10"
            />

            <div className="absolute inset-0 bg-linear-to-b from-white via-sky-50/70 to-white" />

            <div className="relative mx-auto max-w-4xl rounded-4xl border border-sky-100 bg-white/85 p-8 text-center shadow-[0_25px_90px_rgba(14,116,144,0.09)] backdrop-blur md:p-12">
              <div className="mx-auto mb-6 h-px w-24 bg-linear-to-r from-transparent via-sky-400 to-transparent" />

              <p className="font-serif text-2xl leading-10 text-slate-700 md:text-3xl">
                “{invitationData.text.quote}”
              </p>

              <p className="mt-5 font-semibold text-sky-700">
                {invitationData.text.quoteSource}
              </p>
            </div>
          </section>

          <section className="px-6 py-20">
            <div className="mx-auto max-w-6xl">
              <SectionTitle
                label="Mempelai"
                title="Bride & Groom"
                description="Dua hati yang dipersatukan dalam ikatan suci pernikahan."
              />

              <div className="mt-12 grid gap-7 md:grid-cols-2">
                <PersonCard
                  person={groom}
                  role="Mempelai Pria"
                  childLabel="Putra"
                />

                <PersonCard
                  person={bride}
                  role="Mempelai Wanita"
                  childLabel="Putri"
                />
              </div>
            </div>
          </section>

          <section
            id="acara"
            className="relative overflow-hidden bg-white px-6 py-20"
          >
            <img
              src={invitationData.media.gallery[3]}
              alt="Background acara"
              className="absolute inset-0 h-full w-full object-cover opacity-10"
            />

            <div className="absolute inset-0 bg-white/85" />

            <div className="relative mx-auto max-w-6xl">
              <SectionTitle
                label="Acara"
                title="Jadwal & Lokasi"
                description={invitationData.text.closing}
              />

              <div className="mt-12 grid gap-7 md:grid-cols-2">
                <EventCard event={invitationData.event.akad} />
                <EventCard event={invitationData.event.reception} />
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden px-6 py-20">
            <img
              src={invitationData.media.gallery[4]}
              alt="Background love story"
              className="absolute inset-0 h-full w-full object-cover opacity-10"
            />

            <div className="absolute inset-0 bg-[#f7fcff]/90" />

            <div className="relative mx-auto max-w-6xl">
              <SectionTitle
                label="Love Story"
                title="Cerita Cinta Kami"
                description="Setiap perjalanan memiliki cerita. Inilah kisah singkat perjalanan kami."
              />

              <div className="mt-12 grid gap-6 md:grid-cols-4">
                {invitationData.loveStory.map((item, index) => (
                  <LoveStoryCard key={item.title} item={item} index={index} />
                ))}
              </div>
            </div>
          </section>

          <section className="bg-white px-6 py-20">
            <div className="mx-auto max-w-6xl">
              <SectionTitle
                label="Galeri"
                title="Momen Bahagia"
                description="Beberapa kenangan indah yang menjadi bagian dari perjalanan kami."
              />

              <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {invitationData.media.gallery.map((image, index) => (
                  <GalleryItem key={image} image={image} index={index} />
                ))}
              </div>
            </div>
          </section>

          <section className="relative overflow-hidden px-6 py-20">
            <img
              src={invitationData.media.gallery[5]}
              alt="Background gift"
              className="absolute inset-0 h-full w-full object-cover opacity-10"
            />

            <div className="absolute inset-0 bg-linear-to-b from-[#f7fcff] via-white/85 to-[#f7fcff]" />

            <div className="relative mx-auto max-w-3xl rounded-4xl border border-sky-100 bg-white/95 p-8 text-center shadow-[0_25px_90px_rgba(14,116,144,0.1)] backdrop-blur md:p-10">
              <Gift className="mx-auto text-sky-700" size={36} />

              <h2 className="mt-4 font-serif text-4xl font-bold text-slate-900">
                Wedding Gift
              </h2>

              <p className="mx-auto mt-4 max-w-xl leading-7 text-slate-600">
                Doa restu Anda merupakan hadiah terindah bagi kami. Namun
                apabila ingin memberikan tanda kasih, dapat melalui rekening
                berikut.
              </p>

              <div className="mx-auto mt-7 max-w-md rounded-3xl border border-sky-100 bg-sky-50/80 p-6 shadow-sm">
                <p className="text-sm uppercase tracking-widest text-slate-500">
                  {invitationData.gift.bank}
                </p>

                <p className="mt-2 text-2xl font-bold tracking-wide text-slate-900">
                  {invitationData.gift.accountNumber}
                </p>

                <p className="mt-1 text-slate-500">
                  a.n. {invitationData.gift.accountName}
                </p>

                <button
                  type="button"
                  onClick={copyAccount}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-sky-700 px-6 py-3 font-semibold text-white shadow-lg shadow-sky-900/15 transition duration-300 hover:-translate-y-0.5 hover:bg-sky-800"
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                  {copied ? "Tersalin" : "Salin Nomor"}
                </button>
              </div>

              <p className="mt-6 text-sm text-slate-500">
                Alamat kirim kado: {invitationData.gift.giftAddress}
              </p>
            </div>
          </section>

          <section className="bg-white px-6 py-20">
            <div className="mx-auto grid max-w-6xl gap-8 md:grid-cols-2">
              <div className="rounded-4xl border border-sky-100 bg-sky-50/70 p-8 shadow-[0_25px_90px_rgba(14,116,144,0.08)]">
                <Music className="mb-4 text-sky-700" size={32} />

                <h2 className="font-serif text-4xl font-bold text-slate-900">
                  RSVP & Ucapan
                </h2>

                <p className="mt-4 leading-7 text-slate-600">
                  Silakan kirimkan doa terbaik serta konfirmasi kehadiran Anda.
                </p>

                <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                  <input
                    value={formData.name}
                    onChange={(event) =>
                      setFormData({ ...formData, name: event.target.value })
                    }
                    className="w-full rounded-2xl border border-sky-100 bg-white px-5 py-4 text-slate-800 outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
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
                    className="w-full rounded-2xl border border-sky-100 bg-white px-5 py-4 text-slate-800 outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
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
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        guestTotal: event.target.value,
                      })
                    }
                    className="w-full rounded-2xl border border-sky-100 bg-white px-5 py-4 text-slate-800 outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
                    placeholder="Jumlah tamu yang hadir"
                    disabled={isSubmitting}
                  />

                  <textarea
                    value={formData.message}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        message: event.target.value,
                      })
                    }
                    className="min-h-32 w-full rounded-2xl border border-sky-100 bg-white px-5 py-4 text-slate-800 outline-none transition focus:border-sky-300 focus:ring-4 focus:ring-sky-100"
                    placeholder="Tulis ucapan dan doa"
                    disabled={isSubmitting}
                  />

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-7 py-4 font-semibold text-white shadow-lg shadow-sky-900/10 transition duration-300 hover:-translate-y-0.5 hover:bg-sky-900 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Send size={18} />
                    {isSubmitting ? "Mengirim..." : "Kirim Ucapan"}
                  </button>
                </form>
              </div>

              <div className="rounded-4xl border border-sky-100 bg-sky-50/70 p-8 shadow-[0_25px_90px_rgba(14,116,144,0.08)]">
                <h3 className="font-serif text-3xl font-bold text-slate-900">
                  Doa dari Tamu
                </h3>

                {wishError && (
                  <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-600">
                    {wishError}
                  </p>
                )}

                <div className="mt-6 max-h-130 space-y-4 overflow-auto pr-2">
                  {isLoadingWishes ? (
                    <div className="rounded-3xl bg-white p-5 text-slate-500 shadow-sm">
                      Memuat ucapan...
                    </div>
                  ) : wishes.length > 0 ? (
                    wishes.map((wish) => (
                      <WishCard key={wish.id || wish.name} wish={wish} />
                    ))
                  ) : (
                    <div className="rounded-3xl bg-white p-5 text-slate-500 shadow-sm">
                      Belum ada ucapan. Jadilah yang pertama mengirim doa.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>

          <footer className="relative overflow-hidden bg-slate-950 px-6 py-20 text-center text-white">
            <img
              src={invitationData.media.cover}
              alt="Footer Wedding"
              className="absolute inset-0 h-full w-full object-cover opacity-20"
            />

            <div className="absolute inset-0 bg-slate-950/75" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#38bdf8_0%,transparent_34%)] opacity-20" />

            <div className="relative mx-auto max-w-3xl">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-sky-200">
                Thank You
              </p>

              <h2 className="mt-4 font-serif text-4xl font-bold md:text-5xl">
                {groom.fullName} & {bride.fullName}
              </h2>

              <div className="mx-auto mt-6 h-px w-32 bg-linear-to-r from-transparent via-sky-200 to-transparent" />

              <p className="mx-auto mt-6 max-w-xl leading-7 text-white/75">
                Terima kasih atas doa dan restu yang diberikan. Kehadiran Anda
                menjadi kebahagiaan dan kehormatan bagi kami sekeluarga.
              </p>

              <p className="mt-8 text-sm text-white/45">
                © 2026 Wedding Invitation
              </p>
            </div>
          </footer>
        </main>
      )}
    </>
  );
}