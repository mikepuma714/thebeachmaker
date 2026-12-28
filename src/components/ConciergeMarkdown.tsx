import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("**")) {
      nodes.push(
        <strong key={`b-${key++}`} className="font-semibold text-[#1D252D]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("*")) {
      nodes.push(
        <em key={`i-${key++}`} className="text-[12px] italic leading-5 text-[#1D252D]/75">
          {token.slice(1, -1)}
        </em>,
      );
    } else {
      nodes.push(
        <code key={`c-${key++}`} className="rounded bg-[#1D252D]/8 px-1 py-0.5 text-[11px]">
          {token.slice(1, -1)}
        </code>,
      );
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function parseTable(lines: string[]) {
  const rows = lines
    .filter((line) => !/^\|?\s*-+\s*\|/.test(line))
    .map((line) =>
      line
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim()),
    )
    .filter((cells) => cells.some(Boolean));
  if (rows.length < 1) return null;
  return rows;
}

export function ConciergeMarkdown({ content }: { content: string }) {
  const blocks = content.replace(/\r\n/g, "\n").split(/\n{2,}/);

  return (
    <div className="space-y-2.5 text-sm leading-6 text-[#1D252D]">
      {blocks.map((block, blockIndex) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (/^###\s+/.test(trimmed)) {
          return (
            <h3
              key={blockIndex}
              className="pt-1 font-serif text-[15px] tracking-[0.04em] text-[#94795D]"
            >
              {trimmed.replace(/^###\s+/, "")}
            </h3>
          );
        }

        if (/^##\s+/.test(trimmed)) {
          return (
            <h3
              key={blockIndex}
              className="pt-1 font-serif text-base tracking-[0.03em] text-[#1D252D]"
            >
              {trimmed.replace(/^##\s+/, "")}
            </h3>
          );
        }

        const lines = trimmed.split("\n");
        if (lines.every((line) => /^\|.+\|/.test(line.trim()) || /^\|?\s*-+/.test(line.trim()))) {
          const rows = parseTable(lines);
          if (rows) {
            return (
              <div
                key={blockIndex}
                className="overflow-hidden border border-[#94795D]/35 bg-white/40"
              >
                <table className="w-full text-left text-[12px]">
                  <tbody>
                    {rows.map((row, ri) => (
                      <tr key={ri} className="border-t border-[#1D252D]/10 first:border-t-0">
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-2.5 py-1.5 align-top">
                            {renderInline(cell)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
        }

        if (lines.every((line) => /^\s*[-*]\s+/.test(line) || line.trim() === "")) {
          return (
            <ul key={blockIndex} className="space-y-1.5 pl-0">
              {lines
                .filter((line) => line.trim())
                .map((line, li) => (
                  <li key={li} className="flex gap-2 text-[13px] leading-5">
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#94795D]" aria-hidden />
                    <span>{renderInline(line.replace(/^\s*[-*]\s+/, ""))}</span>
                  </li>
                ))}
            </ul>
          );
        }

        if (trimmed.startsWith("*") && trimmed.endsWith("*") && !trimmed.startsWith("**")) {
          return (
            <p key={blockIndex} className="text-[12px] italic leading-5 text-[#1D252D]/75">
              {renderInline(trimmed)}
            </p>
          );
        }

        return (
          <p key={blockIndex} className="text-[13px] leading-6">
            {lines.map((line, li) => (
              <span key={li}>
                {li > 0 ? <br /> : null}
                {renderInline(line)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
