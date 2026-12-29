import { RevealLine, RevealText } from "@/components/v2/RevealText";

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
      <RevealText
        as="p"
        className={`text-[11px] uppercase tracking-[0.24em] ${
          dark ? "text-ivory/75" : "text-ink-soft"
        }`}
      >
        <RevealLine>{eyebrow}</RevealLine>
      </RevealText>
      <RevealText
        as="h2"
        className={`mt-3 font-serif text-4xl leading-[1.08] md:text-5xl lg:text-[3.35rem] ${
          dark ? "text-ivory" : "text-ink"
        }`}
      >
        <RevealLine>{title}</RevealLine>
        {italic ? (
          <RevealLine className={`mt-1 italic ${dark ? "text-ivory/90" : "text-ink-soft"}`}>
            {italic}
          </RevealLine>
        ) : null}
      </RevealText>
      {body ? (
        <RevealText
          as="p"
          className={`mt-5 text-base leading-7 md:text-[1.05rem] md:leading-8 ${
            dark ? "text-ivory/85" : "text-[#1D252D]/85"
          }`}
          delay={0.08}
        >
          <RevealLine>{body}</RevealLine>
        </RevealText>
      ) : null}
    </div>
  );
}
