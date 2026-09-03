"use client";

import { useEffect } from "react";

export default function PWARegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker
          .register("/sw.js")
          .then((registration) => {
            console.log(
              "BizConnect PWA: Service Worker registered",
              registration.scope
            );
          })
          .catch((error) => {
            console.error(
              "BizConnect PWA: Service Worker registration failed",
              error
            );
          });
      });
    }
  }, []);

  return null;
}