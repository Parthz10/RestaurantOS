"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { branches } from "@/lib/database/mock-data";
import { useSession } from "@/components/forms/session-provider";

export function SignupForm() {
  const router = useRouter();
  const { signupAsManager } = useSession();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [branchId, setBranchId] = useState(branches[0]?.id ?? "");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = signupAsManager({
      fullName,
      email,
      phone,
      branchId,
    });

    setMessage(result.message);
    setError(!result.success);

    if (result.success) {
      router.push("/dashboard");
    }
  };

  return (
    <div className="card card-padding" style={{ maxWidth: "500px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "1.5rem" }}>Start your 14-day trial</h1>
      <p style={{ marginTop: "0.5rem" }}>
        Launch RestaurantOS Nepal with free setup and onboarding for your team.
      </p>

      <form className="grid" style={{ marginTop: "1rem" }} onSubmit={onSubmit}>
        <label>
          <span className="label">Full Name</span>
          <input
            className="field"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />
        </label>

        <label>
          <span className="label">Email</span>
          <input
            className="field"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label>
          <span className="label">Phone</span>
          <input
            className="field"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+977-98XXXXXXXX"
            required
          />
        </label>

        <label>
          <span className="label">Primary Branch City</span>
          <select
            className="field"
            value={branchId}
            onChange={(event) => setBranchId(event.target.value)}
            required
          >
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.branch_name}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span className="label">Password</span>
          <input
            className="field"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            placeholder="Use any secure password"
          />
        </label>

        {message ? (
          <p
            style={{
              fontSize: "0.82rem",
              color: error ? "#8d2e24" : "#0f5f31",
            }}
          >
            {message}
          </p>
        ) : null}

        <button className="btn btn-primary" type="submit">
          Create Trial Account
        </button>
      </form>
    </div>
  );
}
