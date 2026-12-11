import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ServicesSection } from "@/components/ServicesSection";
import { MarketPrices } from "@/components/MarketPrices";
import { StatsSection } from "@/components/StatsSection";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRight, Wheat, Target, Handshake, TrendingUp, ShieldCheck,
  Building2, IndianRupee, Truck, BarChart3, Zap, Users, CheckCircle2, Star
} from "lucide-react";

// ── B2B Flow Steps ─────────────────────────────────────────────────────────────
const FLOW_STEPS = [
  {
    step: "01",
    icon: Wheat,
    title: "Farmer Lists Lot",
    desc: "Farmer/FPO creates a quality-verified crop lot with grade, moisture, price, and volume details.",
    color: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
    border: "border-green-200 dark:border-green-800",
  },
  {
    step: "02",
    icon: Target,
    title: "Buyer Posts Demand",
    desc: "Corporate buyers post their bulk requirements — crop, grade, volume, price, and delivery location.",
    color: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
    border: "border-blue-200 dark:border-blue-800",
  },
  {
    step: "03",
    icon: Zap,
    title: "AI Matching",
    desc: "Our engine calculates Net Realization (Price − Transport − Handling) and ranks the best matches for both sides.",
    color: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
    border: "border-purple-200 dark:border-purple-800",
  },
  {
    step: "04",
    icon: Handshake,
    title: "Digital Negotiation",
    desc: "Buyers make offers, farmers counter-offer or accept. Full negotiation trail with timestamps.",
    color: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
    border: "border-orange-200 dark:border-orange-800",
  },
  {
    step: "05",
    icon: Truck,
    title: "Logistics & Delivery",
    desc: "On acceptance, a transaction is created. Track advance payment → quality inspection → transit → delivery.",
    color: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    border: "border-amber-200 dark:border-amber-800",
  },
  {
    step: "06",
    icon: IndianRupee,
    title: "Milestone Payments",
    desc: "Escrow-style payment milestones: 30% advance, 20% on inspection, 40% on delivery, 10% final settlement.",
    color: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    border: "border-emerald-200 dark:border-emerald-800",
  },
];

// ── Platform Stats ──────────────────────────────────────────────────────────────
const PLATFORM_STATS = [
  { label: "Active Crop Lots", value: "1,240+", icon: Wheat, color: "text-green-600" },
  { label: "Verified Buyers", value: "380+", icon: Building2, color: "text-blue-600" },
  { label: "Avg. Price Premium", value: "+18%", icon: TrendingUp, color: "text-primary" },
  { label: "Transactions Completed", value: "₹12 Cr+", icon: IndianRupee, color: "text-emerald-600" },
];

// ── Testimonials ───────────────────────────────────────────────────────────────
const TESTIMONIALS = [
  {
    name: "Ramesh Patil",
    role: "Onion Farmer, Nashik",
    quote: "I got ₹2 extra per kg because the AI advisor told me to wait 3 days and sell to ABC Foods directly instead of the mandi. That's ₹10,000 extra for 5 tonnes!",
    stars: 5,
  },
  {
    name: "Priya Mehta",
    role: "Procurement Manager, GreenFresh Exports",
    quote: "We source 200 quintals of tomatoes every week. KrishiConnect's B2B marketplace cut our sourcing time from 3 days to 4 hours. Quality verification is a game-changer.",
    stars: 5,
  },
  {
    name: "Suresh Kumar",
    role: "FPO President, Osmanabad",
    quote: "By pooling 6 tonnes through the FPO aggregation tool, we unlocked bulk pricing from National Flour Mills that individual farmers could never access.",
    stars: 5,
  },
];

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        <Hero />
        <StatsSection />
        <ServicesSection />

        {/* ── B2B Marketplace Section ─────────────────────────────────────── */}
        <section id="b2b-marketplace" className="py-20 md:py-28 bg-gradient-to-b from-slate-50 to-white dark:from-slate-950 dark:to-background">
          <div className="container px-4">
            <div className="text-center mb-16">
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">
                SIH26132 — Market Linkages & Price Discovery
              </Badge>
              <h2 className="text-3xl md:text-5xl font-bold mb-4">
                End-to-End{" "}
                <span className="text-primary">B2B Crop Marketplace</span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
                From farm gate to corporate buyer — our AI-powered platform handles matching, negotiation, quality verification, logistics, and milestone-based payments in one place.
              </p>
            </div>

            {/* Flow Steps Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
              {FLOW_STEPS.map((step, i) => (
                <div
                  key={i}
                  className={`relative p-6 rounded-2xl border-2 ${step.border} bg-white dark:bg-slate-900 hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-xl ${step.color} shrink-0`}>
                      <step.icon className="h-6 w-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-mono font-bold text-muted-foreground">{step.step}</span>
                        <h3 className="font-bold text-lg">{step.title}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                    </div>
                  </div>
                  {i < FLOW_STEPS.length - 1 && (
                    <div className="hidden lg:block absolute -right-4 top-1/2 -translate-y-1/2 z-10">
                      {(i + 1) % 3 !== 0 && (
                        <ArrowRight className="h-6 w-6 text-muted-foreground/30" />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Platform Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
              {PLATFORM_STATS.map((stat, i) => (
                <Card key={i} className="text-center border-0 shadow-md bg-white dark:bg-slate-900">
                  <CardContent className="pt-6 pb-6">
                    <stat.icon className={`h-8 w-8 mx-auto mb-3 ${stat.color}`} />
                    <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                    <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="h-12 px-8 text-base shadow-lg">
                <Link to="/crop-lots">
                  <Wheat className="h-5 w-5 mr-2" /> List a Crop Lot
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="h-12 px-8 text-base border-2">
                <Link to="/buyer-requirements">
                  <Target className="h-5 w-5 mr-2" /> View Buyer Requirements
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* ── Live Market Prices Section ──────────────────────────────────── */}
        <section id="market" className="py-20 md:py-28 bg-background">
          <div className="container px-4">
            <div className="text-center mb-12">
              <Badge className="mb-4 bg-accent/10 text-accent border-accent/20 hover:bg-accent/10">
                Real-Time AI Market Intelligence
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Live Market Updates</h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Stay ahead with predictive trend analytics and multi-mandi arbitrage opportunities.
              </p>
            </div>
            <div className="max-w-4xl mx-auto">
              <MarketPrices />
            </div>
          </div>
        </section>

        {/* ── Testimonials ────────────────────────────────────────────────── */}
        <section className="py-20 md:py-24 bg-slate-50 dark:bg-slate-950">
          <div className="container px-4">
            <div className="text-center mb-12">
              <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">
                Real Stories
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">What Our Users Say</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t, i) => (
                <Card key={i} className="border-0 shadow-md bg-white dark:bg-slate-900">
                  <CardContent className="pt-6">
                    <div className="flex gap-1 mb-4">
                      {Array(t.stars).fill(0).map((_, j) => (
                        <Star key={j} className="h-4 w-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm text-muted-foreground mb-6 leading-relaxed italic">
                      "{t.quote}"
                    </p>
                    <div className="flex items-center gap-3 pt-4 border-t">
                      <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                        {t.name[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{t.name}</p>
                        <p className="text-xs text-muted-foreground">{t.role}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* ── Key Features ─────────────────────────────────────────────────── */}
        <section className="py-16 bg-background">
          <div className="container px-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: BarChart3,
                  title: "AI Net Realization Engine",
                  desc: "Calculates true farm-gate profit by factoring transport, handling, storage and spoilage costs — not just market price.",
                  color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
                },
                {
                  icon: ShieldCheck,
                  title: "Verified Quality Grading",
                  desc: "Every crop lot is graded A–D with moisture, protein, and foreign matter specifications for transparent B2B trade.",
                  color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
                },
                {
                  icon: Users,
                  title: "FPO Collective Bargaining",
                  desc: "Small farmers pool produce through FPOs to meet institutional buyer minimums and unlock premium pricing tiers.",
                  color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300",
                },
              ].map((f, i) => (
                <div key={i} className="flex gap-4 p-5 rounded-xl border bg-white dark:bg-slate-900 shadow-sm">
                  <div className={`p-3 rounded-lg ${f.color} shrink-0 h-fit`}>
                    <f.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-bold mb-1">{f.title}</h3>
                    <p className="text-sm text-muted-foreground">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Final CTA ───────────────────────────────────────────────────── */}
        <section id="cta" className="py-20 md:py-28 bg-primary relative overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary-foreground rounded-full translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-foreground rounded-full -translate-x-1/2 translate-y-1/2" />
          </div>

          <div className="container px-4 text-center relative">
            <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-background/20 text-primary-foreground text-sm font-bold tracking-wider uppercase border border-primary-foreground/30">
              SIH26132 — Strengthening Market Linkages & Price Discovery
            </div>
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-primary-foreground">
              Join India's Most Advanced<br />Agricultural B2B Platform
            </h2>
            <p className="text-lg text-primary-foreground/80 mb-4 max-w-2xl mx-auto">
              Connecting 50,000+ farmers with 380+ verified institutional buyers across Maharashtra for fair, transparent trade.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mb-8 text-primary-foreground/70 text-sm">
              {["Free to join", "No middlemen", "AI-powered matching", "Secure payments", "Quality verified"].map(f => (
                <div key={f} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary-foreground/50" />
                  {f}
                </div>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="bg-background text-foreground hover:bg-background/90 shadow-elevated h-12 px-8 text-base">
                <Link to="/auth">Register Now — It's Free</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10 h-12 px-8 text-base">
                <Link to="/crop-lots">Explore Marketplace</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default Index;
