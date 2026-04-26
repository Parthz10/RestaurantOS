import type { Metadata } from "next";
import { DM_Sans, Sora } from "next/font/google";
import "@/app/globals.css";
import { Providers } from "@/app/providers";

const headingFont = Sora({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const bodyFont = DM_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RestaurantOS Nepal",
  description:
    "Cloud-based restaurant management platform for Nepal: POS, tables, kitchen, inventory, and analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${headingFont.variable} ${bodyFont.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
