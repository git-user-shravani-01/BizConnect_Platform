import "./globals.css";

import LayoutShell from "@/components/layout/LayoutShell";
import { SearchProvider } from "@/context/SearchContext";
import { CartProvider } from "@/context/CartContext";
import PWARegister from "./PWARegister";

export const metadata = {
  title: "BizConnect",
  description: "India's Local Business Directory",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <PWARegister />

        <SearchProvider>
          <CartProvider>
            <LayoutShell>{children}</LayoutShell>
          </CartProvider>
        </SearchProvider>
      </body>
    </html>
  );
}