import { ReactNode } from "react";
import { Header } from "@/components/ui/header-3";
import { SiteFooter } from "@/components/footer/site-footer";

interface PublicShellProps {
  children: ReactNode;
}

export function PublicShell({ children }: PublicShellProps) {
  return (
    <>
      <Header />
      {children}
      <SiteFooter />
    </>
  );
}
