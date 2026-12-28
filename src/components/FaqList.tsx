"use client";

import { useState } from "react";

export function FaqList({
  items,
}: {
  items: readonly { question: string; answer: string }[];
}) {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <div className="divide-y divide-bathysmal/15 border-y border-bathysmal/15">
      {items.map((item, index) => {
        const expanded = open === index;
        return (
          <div key={item.question}>
            <h3>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-6 py-5 text-left"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : index)}
              >
                <span className="font-serif text-lg text-bathysmal md:text-xl">{item.question}</span>
                <span className="text-goldsands" aria-hidden="true">
                  {expanded ? "–" : "+"}
                </span>
              </button>
            </h3>
            {expanded ? <p className="pb-5 pr-8 text-sm leading-7 text-bathysmal/75">{item.answer}</p> : null}
          </div>
        );
      })}
    </div>
  );
}
