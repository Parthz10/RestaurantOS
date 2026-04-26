import Link from "next/link";
import { PublicShell } from "@/components/navbar/public-shell";

const modules = [
  {
    title: "POS Billing System",
    points: [
      "Dine-in, takeaway, delivery order flows",
      "Split bills with mixed payment methods",
      "VAT/tax, discount, and refund support",
      "Invoice generation and print-ready receipts",
    ],
  },
  {
    title: "Table Management",
    points: [
      "Live table status: available/occupied/reserved/cleaning",
      "Assign waiters and move/merge table handling",
      "Reservation schedule and guest tracking",
    ],
  },
  {
    title: "Kitchen Display System",
    points: [
      "Live incoming tickets from POS",
      "Pending/preparing/ready/served tracking",
      "Priority and prep timers with notes",
    ],
  },
  {
    title: "Inventory Management",
    points: [
      "Ingredient stock-in/out with wastage logs",
      "Low-stock alerts and suggested purchase plan",
      "Supplier and purchase tracking",
    ],
  },
  {
    title: "Admin Dashboard",
    points: [
      "Today revenue, active orders, low-stock overview",
      "Best-selling dishes and peak-hour insights",
      "Branch performance and staff output",
    ],
  },
  {
    title: "SaaS Operations",
    points: [
      "Role-based access control",
      "Branch-level data permissions",
      "QR ordering and PDF export capability",
    ],
  },
];

export default function FeaturesPage() {
  return (
    <PublicShell>
      <main className="section">
        <div className="container">
          <span className="pill pill-brand">Feature Breakdown</span>
          <h1 className="section-title" style={{ marginTop: "0.7rem" }}>
            Everything needed for real restaurant operations in Nepal
          </h1>
          <p className="section-subtitle" style={{ maxWidth: "75ch" }}>
            Phase 1 MVP is focused on speed, reliability, and operational control.
          </p>

          <div className="feature-grid" style={{ marginTop: "1rem" }}>
            {modules.map((module) => (
              <article key={module.title} className="card card-padding">
                <h3 style={{ fontSize: "1.05rem" }}>{module.title}</h3>
                <ul style={{ marginTop: "0.7rem", paddingLeft: "1rem", color: "#334155" }}>
                  {module.points.map((point) => (
                    <li key={point} style={{ marginBottom: "0.45rem", lineHeight: 1.5 }}>
                      {point}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="card card-padding" style={{ marginTop: "1rem", textAlign: "center" }}>
            <h2 style={{ fontSize: "1.25rem" }}>Need custom deployment or multi-branch migration?</h2>
            <p style={{ marginTop: "0.45rem" }}>
              We provide assisted onboarding, menu import, and staff training.
            </p>
            <div style={{ display: "flex", justifyContent: "center", gap: "0.6rem", marginTop: "0.9rem", flexWrap: "wrap" }}>
              <Link href="/demo-booking" className="btn btn-primary">
                Talk to Team
              </Link>
              <Link href="/pricing" className="btn btn-secondary">
                Compare Plans
              </Link>
            </div>
          </div>
        </div>
      </main>
    </PublicShell>
  );
}
