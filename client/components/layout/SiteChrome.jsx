"use client";

import { usePathname } from "next/navigation";

import Navbar from "@/components/layout/Navbar/Navbar";
import Footer from "@/components/layout/Footer/Footer";

const HIDE_SITE_CHROME = [
  "/login",
  "/register/user",
  "/register/business",
  "/forgot-password",
  "/reset-password",
  "/business/dashboard",
  "/admin",
  "/user/dashboard",
];

export default function SiteChrome({ children }) {
  const pathname = usePathname();

  const hideChrome = HIDE_SITE_CHROME.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  if (hideChrome) {
    return children;
  }

  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
