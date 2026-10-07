"use client";

import { useEffect } from "react";

export default function PWARegister() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) {
      return;
    }

    // Service workers should not run during Next.js development.
    // They can interfere with Turbopack/HMR and development assets.
    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) => {
          registrations.forEach((registration) => {
            registration.unregister();
          });
        })
        .catch(() => {});

      // Remove the old BizConnect PWA cache from development.
      if ("caches" in window) {
        caches
          .keys()
          .then((cacheNames) => {
            return Promise.all(
              cacheNames
                .filter((cacheName) => cacheName.startsWith("bizconnect-pwa-"))
                .map((cacheName) => caches.delete(cacheName)),
            );
          })
          .catch(() => {});
      }

      return;
    }

    const registerServiceWorker = () => {
      navigator.serviceWorker
        .register("/sw.js")
        .then((registration) => {
          console.log(
            "BizConnect PWA: Service Worker registered",
            registration.scope,
          );
        })
        .catch((error) => {
          console.error(
            "BizConnect PWA: Service Worker registration failed",
            error,
          );
        });
    };

    window.addEventListener("load", registerServiceWorker);

    return () => {
      window.removeEventListener("load", registerServiceWorker);
    };
  }, []);

  return null;
}
