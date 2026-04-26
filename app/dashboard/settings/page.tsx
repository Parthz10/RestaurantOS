"use client";

import { useState } from "react";
import { SectionHeading } from "@/components/dashboard-cards/section-heading";
import { useSession } from "@/components/forms/session-provider";

export default function SettingsPage() {
  const { user } = useSession();
  const [taxRate, setTaxRate] = useState(13);
  const [currency, setCurrency] = useState("NPR");
  const [invoicePrefix, setInvoicePrefix] = useState("INV");
  const [kitchenAutoRefresh, setKitchenAutoRefresh] = useState(true);
  const [integrationFoodmandu, setIntegrationFoodmandu] = useState(true);
  const [integrationPathao, setIntegrationPathao] = useState(false);

  return (
    <div className="content-grid">
      <SectionHeading
        title="Settings"
        subtitle="Configure billing rules, integrations, and operational defaults"
      />

      <section className="grid-2">
        <div className="card card-padding">
          <h3 style={{ fontSize: "1rem" }}>Billing Defaults</h3>
          <div className="grid" style={{ marginTop: "0.7rem" }}>
            <label>
              <span className="label">VAT Rate (%)</span>
              <input
                className="field"
                type="number"
                value={taxRate}
                onChange={(event) => setTaxRate(Number(event.target.value || 0))}
              />
            </label>
            <label>
              <span className="label">Currency</span>
              <select className="field" value={currency} onChange={(event) => setCurrency(event.target.value)}>
                <option>NPR</option>
                <option>USD</option>
              </select>
            </label>
            <label>
              <span className="label">Invoice Prefix</span>
              <input
                className="field"
                value={invoicePrefix}
                onChange={(event) => setInvoicePrefix(event.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="card card-padding">
          <h3 style={{ fontSize: "1rem" }}>Operational Toggles</h3>
          <div className="grid" style={{ marginTop: "0.7rem", gap: "0.6rem" }}>
            <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <input
                type="checkbox"
                checked={kitchenAutoRefresh}
                onChange={(event) => setKitchenAutoRefresh(event.target.checked)}
              />
              <span>KDS auto-refresh every 30s</span>
            </label>
            <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <input
                type="checkbox"
                checked={integrationFoodmandu}
                onChange={(event) => setIntegrationFoodmandu(event.target.checked)}
              />
              <span>Foodmandu order sync</span>
            </label>
            <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
              <input
                type="checkbox"
                checked={integrationPathao}
                onChange={(event) => setIntegrationPathao(event.target.checked)}
              />
              <span>Pathao Food sync</span>
            </label>
          </div>
        </div>
      </section>

      <section className="card card-padding">
        <h3 style={{ fontSize: "1rem" }}>Role-Based Access Snapshot</h3>
        <p style={{ marginTop: "0.45rem" }}>
          Current session role: <strong>{user?.role ?? "-"}</strong>
        </p>
        <p style={{ marginTop: "0.35rem", fontSize: "0.88rem" }}>
          Admin and Manager can configure settings. Other roles can view their authorized modules
          only.
        </p>
        <div style={{ marginTop: "0.8rem" }}>
          <button className="btn btn-primary" type="button">
            Save Settings
          </button>
        </div>
      </section>
    </div>
  );
}
