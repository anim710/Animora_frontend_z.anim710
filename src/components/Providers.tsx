"use client";

import { AuthProvider } from "@/context/AuthContext";
import { SiteHeader } from "@/components/SiteHeader";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <SiteHeader />
      <main className="app-main">{children}</main>
    </AuthProvider>
  );
}
