"use client";

import { useState } from "react";
import { signInWithPhoneNumber } from "firebase/auth";
import { auth } from "@/lib/firebase";
import Recaptcha from "./Recaptcha";

export default function OtpLoginCard() {
  const [mobile, setMobile] = useState("");

  const sendOTP = async () => {
    try {
      const appVerifier = window.recaptchaVerifier;

      const confirmationResult = await signInWithPhoneNumber(
        auth,
        "+91" + mobile,
        appVerifier,
      );

      window.confirmationResult = confirmationResult;

      alert("OTP Sent Successfully");
    } catch (error) {
      console.error(error);
      alert(error.message);
    }
  };

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto" }}>
      <Recaptcha />

      <h2>Login with OTP</h2>

      <input
        type="text"
        placeholder="Enter Mobile Number"
        value={mobile}
        onChange={(e) => setMobile(e.target.value)}
      />

      <button onClick={sendOTP}>Send OTP</button>
    </div>
  );
}
