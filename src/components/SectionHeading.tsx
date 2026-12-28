export function SectionHeading({
  eyebrow,
  title,
  italic,
  body,
  tone = "light",
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  body?: string;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <div className="max-w-3xl">
      <p
        className={`text-[11px] uppercase tracking-[0.24em] ${
          dark ? "text-champagne" : "text-bronze"
        }`}
      >
        {eyebrow}
      </p>
      <h2
        className={`mt-3 font-serif text-4xl leading-[1.08] md:text-5xl lg:text-[3.35rem] ${
          dark ? "text-ivory" : "text-ink"
        }`}
      >
        {title}
        {italic ? (
          <span className={`mt-1 block italic ${dark ? "text-goldsands" : "text-bronze"}`}>
            {italic}
          </span>
        ) : null}
      </h2>
      {body ? (
        <p className={`mt-5 text-base leading-7 md:text-[1.05rem] ${dark ? "text-ivory/80" : "text-ink-soft"}`}>
          {body}
        </p>
      ) : null}
    </div>
  );
}
