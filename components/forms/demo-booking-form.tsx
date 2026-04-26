"use client";

import { FormEvent, useState } from "react";

export function DemoBookingForm() {
  const [submitted, setSubmitted] = useState(false);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="card card-padding" style={{ maxWidth: "700px", margin: "0 auto" }}>
      <h2 style={{ fontSize: "1.45rem" }}>Book your founder-led demo</h2>
      <p style={{ marginTop: "0.5rem" }}>
        We show real workflow for billing, kitchen tickets, inventory alerts, and branch reporting.
      </p>

      <form className="grid grid-2" style={{ marginTop: "1rem" }} onSubmit={onSubmit}>
        <label>
          <span className="label">Restaurant Name</span>
          <input className="field" required />
        </label>
        <label>
          <span className="label">Owner Name</span>
          <input className="field" required />
        </label>
        <label>
          <span className="label">Phone (WhatsApp)</span>
          <input className="field" required />
        </label>
        <label>
          <span className="label">City</span>
          <select className="field" required>
            <option>Kathmandu</option>
            <option>Pokhara</option>
            <option>Butwal</option>
            <option>Chitwan</option>
            <option>Other</option>
          </select>
        </label>
        <label>
          <span className="label">Business Type</span>
          <select className="field" required>
            <option>Cafe</option>
            <option>Restaurant</option>
            <option>Cloud Kitchen</option>
            <option>Hotel Restaurant</option>
          </select>
        </label>
        <label>
          <span className="label">Preferred Demo Slot</span>
          <input className="field" type="datetime-local" required />
        </label>
        <label style={{ gridColumn: "1 / -1" }}>
          <span className="label">Current Challenges</span>
          <textarea
            className="field"
            rows={4}
            placeholder="Billing delays, kitchen errors, inventory leakages..."
          />
        </label>

        <div style={{ gridColumn: "1 / -1", display: "flex", gap: "0.6rem", flexWrap: "wrap" }}>
          <button className="btn btn-primary" type="submit">
            Confirm Demo
          </button>
          <button className="btn btn-secondary" type="button">
            Request In-Person Visit
          </button>
        </div>

        {submitted ? (
          <p style={{ gridColumn: "1 / -1", fontSize: "0.84rem", color: "#0f5f31" }}>
            Booking submitted. Our team will confirm through WhatsApp within 2 hours.
          </p>
        ) : null}
      </form>
    </div>
  );
}
