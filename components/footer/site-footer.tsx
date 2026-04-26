import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <div>
          <h4 style={{ fontSize: "1rem" }}>RestaurantOS Nepal</h4>
          <p style={{ marginTop: "0.4rem", maxWidth: "38ch" }}>
            Cloud-based restaurant management built for Nepali operations: faster billing,
            cleaner kitchen workflow, and tighter inventory control.
          </p>
        </div>

        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
          <Link href="/features" className="site-link">
            Features
          </Link>
          <Link href="/pricing" className="site-link">
            Pricing
          </Link>
          <Link href="/demo-booking" className="site-link">
            Demo Booking
          </Link>
          <Link href="/contact" className="site-link">
            Contact
          </Link>
        </div>

        <p style={{ fontSize: "0.78rem", color: "#64748b" }}>
          (c) {new Date().getFullYear()} RestaurantOS Nepal. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
