import QuoteBuilder from "@/components/QuoteBuilder";

export default function Home() {
  return (
    <main className="min-h-screen p-10">
      <h1 className="text-4xl font-bold">
        Monetizely Quote Builder
      </h1>

      <p className="mt-4">
        SaaS Pricing & Quote Generator
      </p>

      <QuoteBuilder />
    </main>
  );
}