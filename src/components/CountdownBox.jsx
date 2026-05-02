export default function CountdownBox({ label, value, delay = 0 }) {
  return (
    <div
      data-reveal
      className="group relative overflow-hidden rounded-4xl border border-sky-100/80 bg-white/90 p-5 text-center shadow-[0_25px_90px_rgba(14,116,144,0.12)] backdrop-blur-xl transition-all duration-500 hover:-translate-y-2 hover:border-sky-200 hover:shadow-[0_35px_120px_rgba(14,116,144,0.2)] md:p-7"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div className="absolute -right-12 -top-12 h-28 w-28 rounded-full bg-sky-200/70 blur-2xl transition duration-500 group-hover:scale-150" />
      <div className="absolute inset-x-4 top-0 h-px bg-linear-to-r from-transparent via-sky-400 to-transparent" />
      <div className="relative font-serif text-4xl font-black text-slate-950 md:text-6xl animate-count-pop">
        {String(value).padStart(2, "0")}
      </div>

      <div className="relative mt-2 text-xs font-black uppercase tracking-[0.28em] text-sky-800">
        {label}
      </div>
    </div>
  );
}
