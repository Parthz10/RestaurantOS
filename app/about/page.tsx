import { PublicShell } from "@/components/navbar/public-shell";

export default function AboutPage() {
  return (
    <PublicShell>
      <main className="section">
        <div className="container grid" style={{ gap: "1rem" }}>
          <div>
            <span className="pill pill-brand">About RestaurantOS Nepal</span>
            <h1 className="section-title" style={{ marginTop: "0.7rem" }}>
              Built for restaurant teams that want tighter operations and predictable growth
            </h1>
            <p className="section-subtitle" style={{ maxWidth: "75ch" }}>
              We focus on real-world service pressure: rush hours, kitchen coordination, cash flow,
              stock control, and branch visibility.
            </p>
          </div>

          <div className="grid-2">
            <article className="card card-padding">
              <h3 style={{ fontSize: "1.05rem" }}>Our mission</h3>
              <p style={{ marginTop: "0.5rem" }}>
                Help restaurant owners in Nepal increase billing speed, reduce kitchen mistakes,
                and automate inventory tracking with an easy-to-use cloud platform.
              </p>
            </article>

            <article className="card card-padding">
              <h3 style={{ fontSize: "1.05rem" }}>Our approach</h3>
              <p style={{ marginTop: "0.5rem" }}>
                Founder-led sales and onboarding first, automation second. We stay close to customer
                workflow before scaling distribution.
              </p>
            </article>
          </div>

          <div className="card card-padding">
            <h3 style={{ fontSize: "1.05rem" }}>Focused market</h3>
            <p style={{ marginTop: "0.5rem" }}>
              Cafes, small restaurants, cloud kitchens, and hotel restaurants in Kathmandu, Pokhara,
              Butwal, and Chitwan.
            </p>
          </div>
        </div>
      </main>
    </PublicShell>
  );
}
