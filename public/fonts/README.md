# Brand fonts (licensed)

Drop licensed `.woff2` files here, then wire `url("/fonts/...")` into the `@font-face` blocks in `src/app/globals.css`:

- `HalvarEngschrift-Regular.woff2` / `HalvarEngschrift-Medium.woff2` → font-family "Halvar Engschrift"
- `RidleyGrotesk-Regular.woff2` / `RidleyGrotesk-Medium.woff2` → font-family "Ridley Grotesk"

Until the licensed files are present, Google stand-ins (Barlow Condensed + Manrope) load via `next/font`. The CSS currently uses `local()` only so missing files do not 404.
