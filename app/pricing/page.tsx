import Link from "next/link";
import { PublicShell } from "@/components/navbar/public-shell";

const plans = [
  {
    name: "Starter",
    price: "NPR 5,500/mo",
    bestFor: "Cafe and small restaurants",
    features: [
      "1 branch",
      "POS billing + table management",
      "Kitchen display",
      "Inventory basics",
      "WhatsApp support",
    ],
  },
  {
    name: "Growth",
    price: "NPR 9,900/mo",
    bestFor: "Busy restaurants and cloud kitchens",
    features: [
      "Up to 3 branches",
      "All Starter features",
      "Supplier + purchase workflows",
      "Advanced analytics and reports",
      "Priority onboarding support",
    ],
    highlighted: true,
  },
  {
    name: "Scale",
    price: "Custom",
    bestFor: "Hotel restaurants and enterprise groups",
    features: [
      "Unlimited branches",
      "Dedicated account manager",
      "Delivery and online integration",
      "Custom APIs and data export",
      "On-site training option",
    ],
  },
];

export default function PricingPage() {
  return (
    <PublicShell>
      <main className="section">
        <div className="container">
          <span className="pill pill-brand">Simple Pricing</span>
          <h1 className="section-title" style={{ marginTop: "0.7rem" }}>
            Transparent plans, founder-led onboarding
          </h1>
          <p className="section-subtitle">
            Start with a 14-day free trial or free setup + onboarding.
          </p>

          <div className="pricing-grid" style={{ marginTop: "1rem" }}>
            {plans.map((plan) => (
              <article
                key={plan.name}
                className="card card-padding"
                style={
                  plan.highlighted
                    ? {
                        borderColor: "#2d8fa5",
                        boxShadow: "0 16px 36px rgba(22, 106, 128, 0.2)",
                      }
                    : undefined
                }
              >
                <h2 style={{ fontSize: "1.15rem" }}>{plan.name}</h2>
                <div style={{ marginTop: "0.35rem", fontSize: "1.5rem", fontWeight: 800 }}>
                  {plan.price}
                </div>
                <p style={{ marginTop: "0.3rem", fontSize: "0.88rem" }}>{plan.bestFor}</p>

                <ul style={{ marginTop: "0.8rem", paddingLeft: "1rem", color: "#334155" }}>
                  {plan.features.map((feature) => (
                    <li key={feature} style={{ marginBottom: "0.45rem" }}>
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/signup"
                  className={plan.highlighted ? "btn btn-primary" : "btn btn-secondary"}
                  style={{ marginTop: "0.8rem", width: "100%" }}
                >
                  Start Trial
                </Link>
              </article>
            ))}
          </div>

          <div className="card card-padding" style={{ marginTop: "1rem" }}>
            <h3 style={{ fontSize: "1.05rem" }}>Why we prioritize onboarding over discounts</h3>
            <p style={{ marginTop: "0.45rem" }}>
              Restaurants adopt software when teams are trained and workflows are set correctly.
              That is why we include setup help, menu configuration, and staff guidance from day one.
            </p>
          </div>
        </div>
      </main>
    </PublicShell>
  );
}
