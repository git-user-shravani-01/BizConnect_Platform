"use client";

import "./RegisterForm.css";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";

import {
  FiUser,
  FiMail,
  FiLock,
  FiMapPin,
  FiEye,
  FiEyeOff,
  FiArrowRight,
} from "react-icons/fi";

import { registerUser } from "@/services/authService";

export default function RegisterForm() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    city: "",
    interest: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    const response = await registerUser({
      fullName: formData.fullName,
      email: formData.email,
      mobile: formData.mobile,
      password: formData.password,
    });

 console.log("Response:", response);

 if (!response.success) {
   console.log("Errors:", response.errors);
   alert(JSON.stringify(response.errors || response.message));
 }

    if (response.success) {
      alert("Registration Successful!");

     router.push("/auth/login");
    } else {
      alert(response.message || response.errors?.join("\n"));
    }
  };

  return (
    <form className="register-form" onSubmit={handleSubmit}>
      {/* Full Name */}

      <div className="form-group">
        <label>Full Name</label>

        <div className="input-box">
          <FiUser />

          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Enter Full Name"
          />
        </div>
      </div>

      {/* Mobile */}

      <div className="form-group">
        <label>Mobile Number</label>

        <div className="phone-input">
          <div className="country-code">🇮🇳 +91</div>

          <input
            type="text"
            name="mobile"
            value={formData.mobile}
            onChange={handleChange}
            placeholder="Enter mobile number"
          />
        </div>
      </div>

      {/* Email */}

      <div className="form-group">
        <label>Email Address</label>

        <div className="input-box">
          <FiMail />

          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Enter email address"
          />
        </div>
      </div>

      {/* Password */}

      <div className="form-group">
        <label>Password</label>

        <div className="input-box">
          <FiLock />

          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="Create password"
          />

          <button
            type="button"
            className="eye-btn"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
      </div>

      {/* Confirm Password */}

      <div className="form-group">
        <label>Confirm Password</label>

        <div className="input-box">
          <FiLock />

          <input
            type={showConfirm ? "text" : "password"}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm password"
          />

          <button
            type="button"
            className="eye-btn"
            onClick={() => setShowConfirm(!showConfirm)}
          >
            {showConfirm ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>
      </div>

      {/* City */}

      <div className="form-group">
        <label>City</label>

        <div className="input-box">
          <FiMapPin />

          <input
            type="text"
            name="city"
            value={formData.city}
            onChange={handleChange}
            placeholder="Enter your city"
          />
        </div>
      </div>

      {/* Interested In */}

      <div className="form-group">
        <label>Interested In</label>

        <select
          className="select-box"
          name="interest"
          value={formData.interest}
          onChange={handleChange}
        >
          <option value="">Select Category</option>
          <option value="Restaurants">Restaurants</option>
          <option value="Healthcare">Healthcare</option>
          <option value="Education">Education</option>
          <option value="Shopping">Shopping</option>
          <option value="Automobile">Automobile</option>
        </select>
      </div>

      {/* Checkbox */}

      <label className="agree">
        <input type="checkbox" required />

        <span>
          I agree to the <Link href="/terms">Terms of Service</Link> and{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>
        </span>
      </label>

      {/* Submit */}

      <button className="register-btn" type="submit">
        Create Account
        <FiArrowRight />
      </button>

      {/* Divider */}

      <div className="register-divider">
        <span>or sign up with</span>
      </div>

      {/* Social */}

      <div className="social-login">
        <button type="button">
          <Image src="/images/google.png" width={20} height={20} alt="Google" />
          Google
        </button>

        <button type="button">
          <Image
            src="/images/facebook.png"
            width={20}
            height={20}
            alt="Facebook"
          />
          Facebook
        </button>

        <button type="button">
          <Image src="/images/apple.jpg" width={20} height={20} alt="Apple" />
          Apple
        </button>
      </div>

      {/* Offer */}

      <div className="offer-card">
        <div className="offer-icon">🎁</div>

        <div>
          <h4>Sign up today and get exclusive updates</h4>

          <p>on the best offers and services near you!</p>
        </div>
      </div>
    </form>
  );
}
