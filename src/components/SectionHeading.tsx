export function SectionHeading({
  eyebrow,
  title,
  italic,
  body,
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  body?: string;
}) {
  return (
    <div className="max-w-3xl">
      <p className="text-[11px] uppercase tracking-[0.24em] text-goldsands">{eyebrow}</p>
      <h2 className="mt-3 font-serif text-4xl leading-tight text-bathysmal md:text-5xl">
        {title}
        {italic ? <span className="mt-1 block italic text-bronze">{italic}</span> : null}
      </h2>
      {body ? <p className="mt-4 text-base leading-7 text-bathysmal/75">{body}</p> : null}
    </div>
  );
}
