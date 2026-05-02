export default function SectionTitle({
  label,
  title,
  description,
  light = false,
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {label && (
        <p
          className={`text-xs font-bold uppercase tracking-[0.35em] ${
            light ? "text-sky-100" : "text-sky-600"
          }`}
        >
          {label}
        </p>
      )}

      <h2
        className={`mt-3 font-serif text-4xl font-bold leading-tight md:text-5xl ${
          light ? "text-white" : "text-slate-900"
        }`}
      >
        {title}
      </h2>

      {description && (
        <p
          className={`mx-auto mt-4 max-w-xl text-base leading-7 ${
            light ? "text-white/75" : "text-slate-600"
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}