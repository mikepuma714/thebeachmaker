import type { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Match **bold** first, then *italic*, then `code`
  const pattern = /(\*\*[^*]+?\*\*|\*[^*\n]+?\*|`[^`]+`)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;
  while ((match = pattern.exec(text))) {
    if (match.index > last) nodes.push(text.slice(last, match.index));
    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      nodes.push(
        <strong key={`b-${key++}`} className="font-semibold text-[#1D252D]">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      nodes.push(
        <em key={`i-${key++}`} className="text-[12px] italic leading-5 text-[#1D252D]/75">
          {token.slice(1, -1)}
        </em>,
      );
    } else if (token.startsWith("`")) {
      nodes.push(
        <code key={`c-${key++}`} className="rounded bg-[#1D252D]/8 px-1 py-0.5 text-[11px]">
          {token.slice(1, -1)}
        </code>,
      );
    } else {
      nodes.push(token);
    }
    last = match.index + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function isTableLine(line: string) {
  return /^\|.+\|/.test(line) || /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(line);
}

function isListLine(line: string) {
  return /^\s*[-*]\s+/.test(line);
}

function isHeadingLine(line: string) {
  return /^#{2,3}\s+/.test(line);
}

function parseKvBullet(raw: string): { label: string; value: string } | null {
  const match = raw.match(/^\*\*([^*]+):\*\*\s*(.+)$/);
  if (!match) return null;
  return { label: match[1].trim(), value: match[2].trim() };
}

function parseTableRows(lines: string[]) {
  return lines
    .filter((line) => !/^\|?\s*:?-{3,}/.test(line))
    .map((line) =>
      line
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim()),
    )
    .filter((cells) => cells.some(Boolean));
}

type Block =
  | { type: "heading"; level: 2 | 3; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; rows: string[][] }
  | { type: "paragraph"; lines: string[] }
  | { type: "italic"; text: string };

function tokenize(content: string): Block[] {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (isHeadingLine(trimmed)) {
      const level = trimmed.startsWith("###") ? 3 : 2;
      blocks.push({
        type: "heading",
        level,
        text: trimmed.replace(/^#{2,3}\s+/, ""),
      });
      i += 1;
      continue;
    }

    if (isListLine(line)) {
      const items: string[] = [];
      while (i < lines.length && isListLine(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, "").trim());
        i += 1;
      }
      blocks.push({ type: "list", items });
      continue;
    }

    if (isTableLine(trimmed)) {
      const tableLines: string[] = [];
      while (i < lines.length && isTableLine(lines[i].trim())) {
        tableLines.push(lines[i].trim());
        i += 1;
      }
      const rows = parseTableRows(tableLines);
      if (rows.length) blocks.push({ type: "table", rows });
      continue;
    }

    if (
      trimmed.startsWith("*") &&
      trimmed.endsWith("*") &&
      !trimmed.startsWith("**") &&
      !trimmed.slice(1, -1).includes("\n")
    ) {
      blocks.push({ type: "italic", text: trimmed });
      i += 1;
      continue;
    }

    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !isHeadingLine(lines[i].trim()) &&
      !isListLine(lines[i]) &&
      !isTableLine(lines[i].trim())
    ) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push({ type: "paragraph", lines: para });
  }

  return blocks;
}

export function ConciergeMarkdown({ content }: { content: string }) {
  const blocks = tokenize(content);

  return (
    <div className="space-y-2.5 text-sm leading-6 text-[#1D252D]">
      {blocks.map((block, blockIndex) => {
        if (block.type === "heading") {
          return (
            <h3
              key={blockIndex}
              className={
                block.level === 3
                  ? "pt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-[#94795D]"
                  : "pt-1 font-serif text-base tracking-[0.03em] text-[#1D252D]"
              }
            >
              {renderInline(block.text)}
            </h3>
          );
        }

        if (block.type === "list") {
          const allKv = block.items.every((item) => parseKvBullet(item));
          if (allKv) {
            return (
              <div
                key={blockIndex}
                className="overflow-hidden border border-[#94795D]/30 bg-white/35"
                data-concierge-kv
              >
                {block.items.map((item, li) => {
                  const kv = parseKvBullet(item)!;
                  return (
                    <div
                      key={li}
                      className="flex items-baseline justify-between gap-3 border-t border-[#1D252D]/8 px-2.5 py-1.5 text-[13px] first:border-t-0"
                    >
                      <span className="text-[#1D252D]/70">{kv.label}</span>
                      <span className="text-right font-semibold text-[#1D252D]">
                        {renderInline(kv.value)}
                      </span>
                    </div>
                  );
                })}
              </div>
            );
          }

          return (
            <ul key={blockIndex} className="space-y-1.5 pl-0">
              {block.items.map((item, li) => (
                <li key={li} className="flex gap-2 text-[13px] leading-5">
                  <span
                    className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#94795D]"
                    aria-hidden
                  />
                  <span>{renderInline(item)}</span>
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "table") {
          return (
            <div
              key={blockIndex}
              className="overflow-hidden border border-[#94795D]/35 bg-white/40"
            >
              <table className="w-full text-left text-[12px]">
                <tbody>
                  {block.rows.map((row, ri) => (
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

        if (block.type === "italic") {
          return (
            <p key={blockIndex} className="text-[12px] italic leading-5 text-[#1D252D]/75">
              {renderInline(block.text)}
            </p>
          );
        }

        return (
          <p key={blockIndex} className="text-[13px] leading-6">
            {block.lines.map((line, li) => (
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
