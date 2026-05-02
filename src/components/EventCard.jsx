import { CalendarDays, MapPin, Sparkles } from "lucide-react";

export default function EventCard({ event }) {
  const openMaps = () => {
    if (!event.mapsUrl) {
      alert("Link Google Maps belum tersedia.");
      return;
    }

    window.open(event.mapsUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="rounded-4xl border border-sky-100 bg-white/95 p-7 shadow-[0_20px_70px_rgba(15,23,42,0.07)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-[0_25px_90px_rgba(14,116,144,0.14)] md:p-8">
      <div className="mb-5 inline-flex rounded-full bg-sky-50 px-4 py-2 text-xs font-bold uppercase tracking-[0.25em] text-sky-700">
        Wedding Event
      </div>

      <h3 className="font-serif text-3xl font-bold text-slate-900">
        {event.title}
      </h3>

      <div className="mt-6 space-y-4 text-slate-600">
        <p className="flex items-center gap-3">
          <CalendarDays size={19} className="shrink-0 text-sky-600" />
          <span>{event.dayDate}</span>
        </p>

        <p className="flex items-center gap-3">
          <Sparkles size={19} className="shrink-0 text-sky-600" />
          <span>{event.time}</span>
        </p>

        <p className="flex items-start gap-3">
          <MapPin size={19} className="mt-1 shrink-0 text-sky-600" />
          <span>
            <strong className="font-semibold text-slate-800">
              {event.venue}
            </strong>
            <br />
            {event.address}
          </span>
        </p>
      </div>

      <button
        type="button"
        onClick={openMaps}
        className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 font-semibold text-white shadow-lg shadow-sky-900/10 transition duration-300 hover:-translate-y-0.5 hover:bg-sky-900"
      >
        <MapPin size={18} />
        Buka Google Maps
      </button>
    </div>
  );
}