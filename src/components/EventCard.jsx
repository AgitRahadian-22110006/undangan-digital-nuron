import { CalendarDays, MapPin, Sparkles } from "lucide-react";

export default function EventCard({ event, delay = 0 }) {
  const openMaps = () => {
    if (!event.mapsUrl) {
      alert("Link Google Maps belum tersedia.");
      return;
    }

    window.open(event.mapsUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      data-reveal
      className="premium-card group relative overflow-hidden rounded-[2.2rem] border border-sky-100/80 bg-white/95 p-7 shadow-[0_30px_110px_rgba(14,116,144,0.13)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_38px_130px_rgba(14,116,144,0.2)] md:p-8"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-sky-200/70 blur-3xl transition duration-700 group-hover:scale-125" />
      <div className="absolute -bottom-24 -left-24 h-52 w-52 rounded-full bg-blue-200/70 blur-3xl transition duration-700 group-hover:scale-125" />
      <div className="absolute inset-x-6 top-0 h-px bg-linear-to-r from-transparent via-sky-500 to-transparent" />

      <div className="relative mb-5 inline-flex rounded-full bg-linear-to-r from-sky-50 to-blue-50 px-4 py-2 text-xs font-black uppercase tracking-[0.26em] text-sky-800 ring-1 ring-sky-100">
        Wedding Event
      </div>

      <h3 className="relative font-serif text-3xl font-black text-slate-950 md:text-4xl">
        {event.title}
      </h3>

      <div className="relative mt-7 space-y-4 text-slate-600">
        <p className="flex items-center gap-3 rounded-2xl bg-sky-50/70 p-3">
          <CalendarDays size={19} className="shrink-0 text-sky-700" />
          <span>{event.dayDate}</span>
        </p>

        <p className="flex items-center gap-3 rounded-2xl bg-sky-50/70 p-3">
          <Sparkles size={19} className="shrink-0 text-sky-700" />
          <span>{event.time}</span>
        </p>

        <p className="flex items-start gap-3 rounded-2xl bg-sky-50/70 p-3">
          <MapPin size={19} className="mt-1 shrink-0 text-sky-700" />
          <span>
            <strong className="font-bold text-slate-900">{event.venue}</strong>
            <br />
            {event.address}
          </span>
        </p>
      </div>

      <button
        type="button"
        onClick={openMaps}
        className="press-effect btn-shine relative mt-7 inline-flex w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-slate-950 px-6 py-3.5 font-black text-white shadow-lg shadow-sky-900/15 transition duration-300 hover:-translate-y-1 hover:bg-sky-950"
      >
        <MapPin size={18} />
        Buka Google Maps
      </button>
    </div>
  );
}
