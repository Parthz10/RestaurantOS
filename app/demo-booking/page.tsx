import { PublicShell } from "@/components/navbar/public-shell";
import { DemoBookingForm } from "@/components/forms/demo-booking-form";

export default function DemoBookingPage() {
  return (
    <PublicShell>
      <main className="section">
        <div className="container">
          <DemoBookingForm />
        </div>
      </main>
    </PublicShell>
  );
}
