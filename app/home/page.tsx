import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  ChefHat,
  QrCode,
  Receipt,
  Store,
  Table2,
} from "lucide-react";
import { PublicShell } from "@/components/navbar/public-shell";
import { HeroSection } from "@/components/ui/hero-3";

const highlights = [
  {
    title: "Lightning POS Billing",
    note: "Dine-in, takeaway, delivery, split payments, VAT, and print-ready receipts.",
    icon: <Receipt size={18} />,
  },
  {
    title: "Live Table + Kitchen Flow",
    note: "Track table status, assign waiters, and push orders to kitchen in real time.",
    icon: <Table2 size={18} />,
  },
  {
    title: "Smart Inventory",
    note: "Auto low-stock alerts, supplier history, purchase tracking, and wastage logs.",
    icon: <ChefHat size={18} />,
  },
  {
    title: "Business Analytics",
    note: "Revenue, peak hours, branch performance, and best-selling menu insights.",
    icon: <BarChart3 size={18} />,
  },
  {
    title: "Multi-Branch Control",
    note: "Central visibility across Kathmandu, Pokhara, Butwal, and beyond.",
    icon: <Store size={18} />,
  },
  {
    title: "QR Ordering Ready",
    note: "Generate table QR codes for contactless ordering and faster service.",
    icon: <QrCode size={18} />,
  },
];

const painPoints = [
  "Billing delays during rush hour",
  "Kitchen order mistakes and missed tickets",
  "Inventory leakage and late stock replenishment",
  "No clear branch-level reporting",
];

export default function HomePage() {
  return (
    <PublicShell>
      <main>
        <HeroSection />

        <section className="section">
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">Why owners switch to RestaurantOS Nepal</h2>
                <p className="section-subtitle">
                  We solve daily operation pain, not just provide a dashboard.
                </p>
              </div>
            </div>

            <div className="grid-2">
              <div className="card card-padding">
                <h3 style={{ fontSize: "1.02rem" }}>Common pain in fast-moving restaurants</h3>
                <div className="grid" style={{ marginTop: "0.7rem", gap: "0.5rem" }}>
                  {painPoints.map((item) => (
                    <div key={item} className="pill" style={{ justifyContent: "flex-start" }}>
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div className="card card-padding">
                <h3 style={{ fontSize: "1.02rem" }}>What changes after onboarding</h3>
                <div className="grid" style={{ marginTop: "0.7rem", gap: "0.5rem" }}>
                  <span className="pill pill-success">Faster billing throughput at peak hours</span>
                  <span className="pill pill-success">Fewer kitchen misfires and re-fires</span>
                  <span className="pill pill-success">Inventory visibility with low-stock alerts</span>
                  <span className="pill pill-success">Clear branch-wise profit tracking</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="section-header">
              <div>
                <h2 className="section-title">Core modules included in MVP</h2>
              </div>
              <Link href="/features" className="btn btn-ghost">
                View all features
              </Link>
            </div>
            <div className="feature-grid">
              {highlights.map((feature) => (
                <article key={feature.title} className="card card-padding">
                  <div className="pill pill-brand">{feature.icon}</div>
                  <h3 style={{ fontSize: "1rem", marginTop: "0.7rem" }}>{feature.title}</h3>
                  <p style={{ marginTop: "0.45rem", fontSize: "0.92rem" }}>{feature.note}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="card card-padding" style={{ textAlign: "center" }}>
              <h2 className="section-title">Your first 20 paying customers start with founder-led demos.</h2>
              <p style={{ marginTop: "0.7rem", maxWidth: "72ch", marginInline: "auto" }}>
                We help you set up fast, demo on real workflows, and support onboarding on
                WhatsApp so your team adopts the system from day one.
              </p>
              <div style={{ display: "flex", gap: "0.6rem", justifyContent: "center", marginTop: "1rem", flexWrap: "wrap" }}>
                <Link href="/demo-booking" className="btn btn-primary">
                  Book Demo
                </Link>
                <Link href="/pricing" className="btn btn-secondary">
                  View Pricing
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </PublicShell>
  );
}
