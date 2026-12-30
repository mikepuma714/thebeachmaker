"use client";

import { useId, useState } from "react";
import { HOME_FAQS } from "@/data/homeFaq";

type HomeFaqProps = {
  projectionUrls: { suites: string; kingQueen: string };
};

export function HomeFaq({ projectionUrls }: HomeFaqProps) {
  const baseId = useId();
  /** Allow multiple open panels so related answers (e.g. Autograph + construction) can be read together. */
  const [openIndexes, setOpenIndexes] = useState<Set<number>>(() => new Set([0]));

  return (
    <section
      id="faq"
      className="scroll-mt-28 border-t border-ink/10 bg-linen-deep/40 px-5 py-20 sm:scroll-mt-24 md:px-8 md:py-28"
      data-home-faq
    >
      <div className="mx-auto max-w-3xl">
        <h2 className="font-serif text-3xl text-ink md:text-4xl">Questions, answered</h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-soft">
          Plain answers to the questions buyers ask most.
        </p>

        <div className="mt-10 divide-y divide-ink/12 border-y border-ink/12">
          {HOME_FAQS.map((item, index) => {
            const isOpen = openIndexes.has(index);
            const panelId = `${baseId}-panel-${index}`;
            const buttonId = `${baseId}-button-${index}`;
            const isProjections = item.question === "Can I see projections?";

            return (
              <div key={item.question} data-faq-item={index}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() =>
                      setOpenIndexes((prev) => {
                        const next = new Set(prev);
                        if (next.has(index)) next.delete(index);
                        else next.add(index);
                        return next;
                      })
                    }
                    className="flex min-h-14 w-full items-center justify-between gap-6 py-5 text-left"
                  >
                    <span className="font-serif text-lg leading-snug text-ink md:text-xl">
                      {item.question}
                    </span>
                    <span
                      aria-hidden
                      className={`shrink-0 text-lg leading-none text-ink/50 transition-transform ${
                        isOpen ? "rotate-45" : ""
                      }`}
                    >
                      +
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="pb-6"
                >
                  <p className="max-w-2xl text-sm leading-relaxed text-ink-soft md:text-[15px]">
                    {item.answer}
                  </p>
                  {isProjections ? (
                    <div className="mt-5 flex flex-wrap gap-3">
                      <a
                        href={projectionUrls.suites}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center border border-ink px-5 text-[11px] uppercase tracking-[0.14em] hover:bg-ink hover:text-ivory"
                      >
                        Download projections
                      </a>
                      <a
                        href={projectionUrls.kingQueen}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center border border-ink/25 px-5 text-[11px] uppercase tracking-[0.14em] hover:bg-ink/5"
                      >
                        King &amp; Queen overview
                      </a>
                    </div>
                  ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
