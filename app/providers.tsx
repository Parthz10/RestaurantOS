"use client";

import { ReactNode } from "react";
import { SessionProvider } from "@/components/forms/session-provider";

export function Providers({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}
