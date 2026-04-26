"use client";

import { FormEvent, useState } from "react";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="card card-padding">
      <h2 style={{ fontSize: "1.4rem" }}>Contact our team</h2>
      <p style={{ marginTop: "0.5rem" }}>
        Ask about onboarding, branch setup, billing plans, or migration from your current POS.
      </p>

      <form className="grid" style={{ marginTop: "1rem" }} onSubmit={onSubmit}>
        <label>
          <span className="label">Name</span>
          <input className="field" required />
        </label>
        <label>
          <span className="label">Email</span>
          <input className="field" type="email" required />
        </label>
        <label>
          <span className="label">Phone</span>
          <input className="field" required />
        </label>
        <label>
          <span className="label">Message</span>
          <textarea className="field" rows={4} required />
        </label>

        <button className="btn btn-primary" type="submit">
          Send Message
        </button>

        {submitted ? (
          <p style={{ fontSize: "0.84rem", color: "#0f5f31" }}>
            Received. Our team will contact you within one business day.
          </p>
        ) : null}
      </form>
    </div>
  );
}
