import { Suspense } from "react";
import { OwnerDemo } from "@/components/Owner";

export const metadata = { title: "Owner demo | GZM Party Rentals", robots: { index: false, follow: false } };

export default function OwnerPage() {
  return (
    <div className="wrap py-8">
      <p className="eyebrow">Owner dashboard · demo</p>
      <h1 className="h-display mt-1 text-4xl">Requests & inventory</h1>
      <Suspense fallback={<p className="py-10">Loading demo…</p>}>
        <OwnerDemo />
      </Suspense>
    </div>
  );
}
