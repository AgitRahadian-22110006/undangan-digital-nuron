export default function CountdownBox({ label, value }) {
  return (
    <div className="group rounded-4xl border border-sky-100 bg-white/90 p-5 text-center shadow-[0_20px_60px_rgba(14,116,144,0.08)] backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-sky-200 hover:shadow-[0_25px_80px_rgba(14,116,144,0.15)]">
      <div className="font-serif text-4xl font-bold text-slate-900 md:text-5xl">
        {String(value).padStart(2, "0")}
      </div>

      <div className="mt-2 text-xs font-semibold uppercase tracking-[0.25em] text-sky-700">
        {label}
      </div>
    </div>
  );
}