import Link from "next/link";

export default function NotFound() {
  return (
    <div className="px-5 pb-24 pt-36 text-center">
      <p className="text-[11px] uppercase tracking-[0.2em] text-goldsands">Not found</p>
      <h1 className="mt-3 font-serif text-4xl">This page is not available</h1>
      <Link href="/" className="mt-6 inline-block text-xs uppercase tracking-[0.16em] text-derecho">
        Return home
      </Link>
    </div>
  );
}
