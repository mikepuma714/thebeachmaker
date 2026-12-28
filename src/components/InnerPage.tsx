import type { ReactNode } from "react";

export function InnerPage({
  eyebrow,
  title,
  italic,
  children,
}: {
  eyebrow: string;
  title: string;
  italic?: string;
  children: ReactNode;
}) {
  return (
    <div className="px-5 pb-20 pt-28 md:px-8 md:pb-28 md:pt-32">
      <div className="mx-auto max-w-7xl">
        <p className="text-[11px] uppercase tracking-[0.24em] text-bronze">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-tight text-ink md:text-5xl">
          {title}
          {italic ? <span className="mt-1 block italic text-bronze">{italic}</span> : null}
        </h1>
        <div className="mt-10">{children}</div>
      </div>
    </div>
  );
}
