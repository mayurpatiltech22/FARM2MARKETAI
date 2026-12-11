import { LiveAuctions } from "@/components/LiveAuctions";
import { Header } from "@/components/Header";

export default function LiveAuctionsPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <LiveAuctions />
      </main>
    </div>
  );
}
