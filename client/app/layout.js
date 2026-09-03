import "./globals.css";

import Navbar from "@/components/layout/Navbar/Navbar";
import Footer from "@/components/layout/Footer/Footer";

import { SearchProvider } from "@/context/SearchContext";
import PWARegister from "./PWARegister";

export const metadata = {
  title: "BizConnect",
  description: "BizConnect India",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body cz-shortcut-listen="true">
        <PWARegister />

        <SearchProvider>{children}</SearchProvider>
      </body>
    </html>
  );
}