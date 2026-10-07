"use client";

import { usePathname } from "next/navigation";

import Navbar from "@/components/layout/Navbar/Navbar";
import Footer from "@/components/layout/Footer/Footer";

export default function LayoutShell({ children }) {
  const pathname = usePathname();

  const noPublicChrome =
    pathname === "/login" ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/business/dashboard") ||
    pathname.startsWith("/user") ||
    pathname.startsWith("/internal");

  if (noPublicChrome) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
     {children}
      <Footer />
    </>
  );
}
