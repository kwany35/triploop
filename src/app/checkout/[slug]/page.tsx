import { notFound } from "next/navigation";
import { fetchTripBySlug } from "@/lib/trips";
import CheckoutForm from "./CheckoutForm";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function CheckoutPage({ params }: Props) {
  const { slug } = await params;
  const trip = await fetchTripBySlug(slug);
  if (!trip) notFound();

  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-2xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Complete Your Purchase</h1>
          <p className="text-gray-500 mt-1">You&apos;re one step away from your next adventure.</p>
        </div>
        <CheckoutForm trip={trip} />
      </div>
    </main>
  );
}
