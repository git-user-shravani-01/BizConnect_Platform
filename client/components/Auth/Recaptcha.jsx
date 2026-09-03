"use client";

import { useEffect } from "react";
import { RecaptchaVerifier } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function Recaptcha() {
  useEffect(() => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(
        auth,
        "recaptcha-container",
        {
          size: "invisible",
        },
      );

      window.recaptchaVerifier.render();
    }
  }, []);

  return <div id="recaptcha-container"></div>;
}
