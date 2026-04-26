import { PublicShell } from "@/components/navbar/public-shell";
import { SignupForm } from "@/components/forms/signup-form";

export default function SignupPage() {
  return (
    <PublicShell>
      <main className="section">
        <div className="container">
          <SignupForm />
        </div>
      </main>
    </PublicShell>
  );
}
