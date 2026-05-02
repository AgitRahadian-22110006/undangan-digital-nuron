export default function SectionTitle({
  label,
  title,
  description,
  light = false,
}) {
  return (
    <div data-reveal className="mx-auto max-w-2xl text-center">
      {label && (
        <div className="mb-3 inline-flex items-center gap-3">
          <span className={`h-px w-8 ${light ? "bg-sky-100/60" : "bg-sky-400/70"}`} />
          <p
            className={`text-xs font-black uppercase tracking-[0.38em] ${
              light ? "text-sky-100" : "text-sky-700"
            }`}
          >
            {label}
          </p>
          <span className={`h-px w-8 ${light ? "bg-sky-100/60" : "bg-sky-400/70"}`} />
        </div>
      )}

      <h2
        className={`font-serif text-4xl font-black leading-tight md:text-6xl ${
          light ? "text-white" : "text-slate-950"
        }`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`mx-auto mt-5 max-w-xl text-base leading-8 ${
            light ? "text-white/75" : "text-slate-600"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
