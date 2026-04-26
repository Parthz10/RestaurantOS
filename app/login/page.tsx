import { PublicShell } from "@/components/navbar/public-shell";
import { LoginForm } from "@/components/forms/login-form";

export default function LoginPage() {
  return (
    <PublicShell>
      <main className="section">
        <div className="container">
          <LoginForm />
        </div>
      </main>
    </PublicShell>
  );
}
