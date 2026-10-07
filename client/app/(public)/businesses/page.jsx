"use client";

import { Suspense } from "react";
import DirectoryPage from "@/components/Directory/DirectoryPage";

export default function BusinessesPage() {
  return (
    <Suspense
      fallback={
        <main
          style={{
            minHeight: "60vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Loading businesses...
        </main>
      }
    >
      <DirectoryPage type="businesses" />
    </Suspense>
  );
}
