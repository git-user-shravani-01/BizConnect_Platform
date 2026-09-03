"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function OtpVerifyCard() {
  const router = useRouter();

  const [otp, setOtp] = useState("");

 const sendOTP = async () => {
   alert("Button Clicked");

   try {
     const appVerifier = window.recaptchaVerifier;

     const confirmationResult = await signInWithPhoneNumber(
       auth,
       "+91" + mobile,
       appVerifier,
     );

     window.confirmationResult = confirmationResult;

     alert("OTP Sent");

     window.location.href = "/login/otp";
   } catch (error) {
     console.error(error);

     alert(error.message);
   }
 };

  return (
    <div style={{ maxWidth: "400px", margin: "50px auto" }}>
      <h2>Verify OTP</h2>

      <input
        type="text"
        placeholder="Enter OTP"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
      />

      <button onClick={verifyOTP}>Verify OTP</button>
    </div>
  );
}
