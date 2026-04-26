import { PublicShell } from "@/components/navbar/public-shell";
import { ContactForm } from "@/components/forms/contact-form";

export default function ContactPage() {
  return (
    <PublicShell>
      <main className="section">
        <div className="container grid-2">
          <div className="card card-padding">
            <h1 className="section-title">Get in touch</h1>
            <p style={{ marginTop: "0.55rem" }}>
              We respond quickly on WhatsApp and phone for demos, setup planning, and onboarding.
            </p>

            <div className="grid" style={{ marginTop: "0.85rem", gap: "0.55rem" }}>
              <div className="pill">Phone: +977-9801001000</div>
              <div className="pill">Email: hello@restaurantosnepal.com</div>
              <div className="pill">Support Hours: 9:00 AM - 8:00 PM (NPT)</div>
              <div className="pill">Cities: Kathmandu | Pokhara | Butwal | Chitwan</div>
            </div>
          </div>

          <ContactForm />
        </div>
      </main>
    </PublicShell>
  );
}
