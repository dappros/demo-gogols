"use client";

import { usePathname } from "next/navigation";
import { LandingHeader } from "./LandingHeader";
import { Header } from "./Header";

export function ConditionalHeader() {
  const pathname = usePathname();
  
  // Show LandingHeader only on landing page (/)
  // Show app Header on other pages (login, register, etc.)
  // Don't show header on login/register pages
  const isLandingPage = pathname === "/";
  const isAuthPage = pathname?.startsWith("/login") || pathname?.startsWith("/register");
  
  if (isAuthPage) {
    return null; // No header on auth pages
  }
  
  if (isLandingPage) {
    return <LandingHeader />;
  }
  
  // Show app Header for authenticated pages
  return <Header />;
}

