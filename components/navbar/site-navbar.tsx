"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UtensilsCrossed } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/home", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/demo-booking", label: "Book Demo" },
];

export function SiteNavbar() {
  const pathname = usePathname();

  return (
    <header className="site-nav">
      <div className="container site-nav-inner">
        <Link href="/home" className="sidebar-brand" style={{ marginBottom: 0 }}>
          <UtensilsCrossed size={18} />
          <div>
            <div style={{ fontWeight: 800, color: "#f6fbff" }}>RestaurantOS Nepal</div>
            <div style={{ fontSize: "0.7rem", color: "#b9cbe8" }}>Cloud RMS for Nepal</div>
          </div>
        </Link>

        <nav className="site-links" aria-label="Primary">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn("site-link", pathname === link.href && "site-link-active")}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
          <Link href="/login" className="btn btn-secondary">
            Login
          </Link>
          <Link href="/signup" className="btn btn-primary">
            Start Free Trial
          </Link>
        </div>
      </div>
    </header>
  );
}
