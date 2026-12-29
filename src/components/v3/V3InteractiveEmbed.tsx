"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";

const STATIC: Record<string, { src: string; width: number; height: number }> = {
  "63028": {
    src: "/images/exterior-gulf-side-pool-deck.webp",
    width: 1600,
    height: 1183,
  },
  "63019": {
    src: "/images/exterior-street-front.webp",
    width: 1600,
    height: 1194,
  },
};

function buildSrcDoc(id: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>
    html, body { margin: 0; padding: 0; background: transparent; overflow: hidden; }
    .iactiveImg { position: relative; width: 100%; line-height: 1; }
    .iactiveImg img { width: 100% !important; height: auto !important; display: block; padding: 0 !important; }
  </style>
</head>
<body>
  <div class="iactiveImg" data-ii="${id}"></div>
  <script src="https://interactive-img.com/js/include.js"><\/script>
</body>
</html>`;
}

export function V3InteractiveEmbed({ id }: { id: string }) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [failed, setFailed] = useState(false);
  const staticImg = STATIC[id];

  const syncHeight = useCallback(() => {
    const iframe = iframeRef.current;
    const doc = iframe?.contentDocument;
    if (!iframe || !doc) return;
    const img = doc.querySelector<HTMLImageElement>(".iactiveImg img");
    if (img && img.naturalWidth > 0) {
      const height = Math.ceil(iframe.clientWidth * (img.naturalHeight / img.naturalWidth));
      if (height > 0) iframe.style.height = `${height}px`;
      setFailed(false);
    }
  }, []);

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    let cancelled = false;
    let tries = 0;
    let timer: number | undefined;

    const poll = () => {
      if (cancelled) return;
      syncHeight();
      const doc = iframe.contentDocument;
      const img = doc?.querySelector<HTMLImageElement>(".iactiveImg img");
      const ready = Boolean(img && img.naturalWidth > 0 && img.getBoundingClientRect().height > 40);
      tries += 1;
      if (ready || tries > 40) {
        if (!ready) setFailed(true);
        return;
      }
      timer = window.setTimeout(poll, 250);
    };

    const onLoad = () => {
      tries = 0;
      poll();
    };
    iframe.addEventListener("load", onLoad);
    timer = window.setTimeout(poll, 300);
    return () => {
      cancelled = true;
      iframe.removeEventListener("load", onLoad);
      if (timer) window.clearTimeout(timer);
    };
  }, [id, syncHeight]);

  return (
    <div className="hidden md:block">
      {failed && staticImg ? (
        <Image
          src={staticImg.src}
          alt=""
          width={staticImg.width}
          height={staticImg.height}
          className="h-auto w-full object-cover"
          sizes="(min-width: 768px) 50vw, 100vw"
        />
      ) : (
        <iframe
          ref={iframeRef}
          title=""
          srcDoc={buildSrcDoc(id)}
          className="block w-full border-0"
          style={{ width: "100%", minHeight: 280 }}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
    </div>
  );
}