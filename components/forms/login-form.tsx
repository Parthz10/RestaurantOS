"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession, getDemoUserAccounts } from "@/components/forms/session-provider";

export function LoginForm() {
  const router = useRouter();
  const { loginWithEmail, loginAsDemoUser } = useSession();
  const [email, setEmail] = useState("manager.ktm@restaurantosnepal.com");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const demoAccounts = getDemoUserAccounts();

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = loginWithEmail(email);
    setMessage(result.message);
    setError(!result.success);

    if (result.success) {
      router.push("/dashboard");
    }
  };

  return (
    <div className="card card-padding" style={{ maxWidth: "460px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "1.5rem" }}>Login to RestaurantOS Nepal</h1>
      <p style={{ marginTop: "0.5rem" }}>
        Access billing, kitchen flow, inventory, and branch analytics in one dashboard.
      </p>

      <form className="grid" style={{ marginTop: "1rem" }} onSubmit={onSubmit}>
        <label>
          <span className="label">Email</span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field"
            required
          />
        </label>
        <label>
          <span className="label">Password</span>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field"
            placeholder="Use any password for demo"
            required
          />
        </label>

        {message ? (
          <p
            style={{
              fontSize: "0.82rem",
              color: error ? "#8d2e24" : "#0f5f31",
              marginTop: "0.25rem",
            }}
          >
            {message}
          </p>
        ) : null}

        <button type="submit" className="btn btn-primary">
          Login to Dashboard
        </button>
      </form>

      <div style={{ marginTop: "1rem" }}>
        <p style={{ fontSize: "0.84rem", color: "#475569" }}>Quick demo access:</p>
        <div className="grid" style={{ marginTop: "0.5rem", gap: "0.5rem" }}>
          {demoAccounts.map((account) => (
            <button
              type="button"
              key={account.id}
              className="btn btn-ghost"
              onClick={() => {
                loginAsDemoUser(account.id);
                router.push("/dashboard");
              }}
              style={{ justifyContent: "space-between" }}
            >
              <span>{account.fullName}</span>
              <span style={{ fontSize: "0.78rem", color: "#64748b" }}>{account.role}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
