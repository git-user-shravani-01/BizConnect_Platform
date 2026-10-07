"use client";

import { usePathname } from "next/navigation";

import Navbar from "@/components/layout/Navbar/Navbar";
import Footer from "@/components/layout/Footer/Footer";

export default function ConditionalLayout({ children }) {
  const pathname = usePathname();

  /*
   * Pages where the PUBLIC Navbar/Footer must NOT appear.
   */
  const hidePublicLayout =
    pathname === "/login" ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/forgot-password") ||
    pathname.startsWith("/reset-password") ||
    pathname.startsWith("/admin") ||
    pathname.startsWith("/business/dashboard") ||
    pathname.startsWith("/user");

  if (hidePublicLayout) {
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
