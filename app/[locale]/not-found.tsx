import Link from "next/link";
export default function NotFound() {
  return (
    <div className="wrap py-20 text-center">
      <p className="eyebrow">404</p>
      <h1 className="h-display mt-2 text-4xl">This page isn’t here. / Esta página no existe.</h1>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/en/rentals" className="btn-gold">Browse rentals</Link>
        <Link href="/es/rentals" className="btn-line">Ver rentas</Link>
      </div>
    </div>
  );
}
