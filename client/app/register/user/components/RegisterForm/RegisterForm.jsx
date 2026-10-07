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

/* =========================
   INDIAN STATES & CITIES
========================= */

const stateCities = {
  "Andhra Pradesh": [
    "Visakhapatnam",
    "Vijayawada",
    "Guntur",
    "Nellore",
    "Kurnool",
    "Rajahmundry",
    "Tirupati",
    "Kakinada",
    "Kadapa",
    "Anantapur",
  ],

  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Tawang", "Pasighat", "Ziro"],

  Assam: [
    "Guwahati",
    "Dibrugarh",
    "Silchar",
    "Jorhat",
    "Nagaon",
    "Tinsukia",
    "Tezpur",
  ],

  Bihar: [
    "Patna",
    "Gaya",
    "Bhagalpur",
    "Muzaffarpur",
    "Purnia",
    "Darbhanga",
    "Ara",
    "Begusarai",
  ],

  Chhattisgarh: [
    "Raipur",
    "Bhilai",
    "Bilaspur",
    "Korba",
    "Durg",
    "Rajnandgaon",
  ],

  Goa: ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"],

  Gujarat: [
    "Ahmedabad",
    "Surat",
    "Vadodara",
    "Rajkot",
    "Bhavnagar",
    "Jamnagar",
    "Gandhinagar",
    "Junagadh",
    "Anand",
    "Bharuch",
    "Vapi",
  ],

  Haryana: [
    "Gurugram",
    "Faridabad",
    "Panipat",
    "Ambala",
    "Hisar",
    "Rohtak",
    "Karnal",
    "Sonipat",
    "Panchkula",
  ],

  "Himachal Pradesh": [
    "Shimla",
    "Manali",
    "Dharamshala",
    "Solan",
    "Mandi",
    "Kullu",
    "Baddi",
  ],

  Jharkhand: [
    "Ranchi",
    "Jamshedpur",
    "Dhanbad",
    "Bokaro",
    "Deoghar",
    "Hazaribagh",
  ],

  Karnataka: [
    "Bangalore",
    "Mysore",
    "Mangalore",
    "Hubli",
    "Dharwad",
    "Belgaum",
    "Shimoga",
    "Tumkur",
    "Davangere",
    "Bellary",
    "Udupi",
    "Hassan",
  ],

  Kerala: [
    "Thiruvananthapuram",
    "Kochi",
    "Kozhikode",
    "Thrissur",
    "Kollam",
    "Kannur",
    "Alappuzha",
    "Kottayam",
    "Palakkad",
  ],

  "Madhya Pradesh": [
    "Bhopal",
    "Indore",
    "Jabalpur",
    "Gwalior",
    "Ujjain",
    "Sagar",
    "Dewas",
    "Satna",
    "Ratlam",
  ],

  Maharashtra: [
    "Mumbai",
    "Pune",
    "Nagpur",
    "Nashik",
    "Aurangabad",
    "Thane",
    "Navi Mumbai",
    "Kolhapur",
    "Solapur",
    "Amravati",
    "Sangli",
    "Satara",
    "Latur",
    "Ahmednagar",
    "Jalgaon",
    "Akola",
    "Nanded",
    "Ratnagiri",
  ],

  Manipur: ["Imphal", "Thoubal", "Bishnupur", "Churachandpur"],

  Meghalaya: ["Shillong", "Tura", "Jowai", "Nongpoh"],

  Mizoram: ["Aizawl", "Lunglei", "Champhai", "Serchhip"],

  Nagaland: ["Kohima", "Dimapur", "Mokokchung", "Tuensang"],

  Odisha: [
    "Bhubaneswar",
    "Cuttack",
    "Rourkela",
    "Berhampur",
    "Puri",
    "Sambalpur",
    "Balasore",
  ],

  Punjab: [
    "Ludhiana",
    "Amritsar",
    "Jalandhar",
    "Patiala",
    "Bathinda",
    "Mohali",
    "Pathankot",
  ],

  Rajasthan: [
    "Jaipur",
    "Jodhpur",
    "Udaipur",
    "Kota",
    "Ajmer",
    "Bikaner",
    "Alwar",
    "Bharatpur",
    "Sikar",
  ],

  Sikkim: ["Gangtok", "Namchi", "Gyalshing", "Mangan"],

  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
    "Tiruppur",
    "Erode",
    "Vellore",
    "Thoothukudi",
    "Thanjavur",
    "Dindigul",
    "Nagercoil",
  ],

  Telangana: [
    "Hyderabad",
    "Warangal",
    "Nizamabad",
    "Karimnagar",
    "Khammam",
    "Ramagundam",
    "Nalgonda",
  ],

  Tripura: ["Agartala", "Udaipur", "Dharmanagar", "Kailasahar"],

  "Uttar Pradesh": [
    "Lucknow",
    "Kanpur",
    "Ghaziabad",
    "Agra",
    "Varanasi",
    "Prayagraj",
    "Meerut",
    "Noida",
    "Bareilly",
    "Aligarh",
    "Moradabad",
    "Saharanpur",
    "Gorakhpur",
    "Mathura",
  ],

  Uttarakhand: [
    "Dehradun",
    "Haridwar",
    "Nainital",
    "Haldwani",
    "Rishikesh",
    "Roorkee",
    "Rudrapur",
  ],

  "West Bengal": [
    "Kolkata",
    "Howrah",
    "Durgapur",
    "Asansol",
    "Siliguri",
    "Kharagpur",
    "Bardhaman",
    "Malda",
  ],

  "Andaman and Nicobar Islands": ["Port Blair", "Diglipur", "Havelock Island"],

  Chandigarh: ["Chandigarh"],

  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Diu", "Silvassa"],

  Delhi: ["New Delhi", "Delhi"],

  JammuAndKashmir: [
    "Srinagar",
    "Jammu",
    "Anantnag",
    "Baramulla",
    "Kathua",
    "Udhampur",
  ],

  Ladakh: ["Leh", "Kargil"],

  Lakshadweep: ["Kavaratti", "Agatti", "Amini"],

  Puducherry: ["Puducherry", "Karaikal", "Mahe", "Yanam"],
};

/* =========================
   COMPONENT
========================= */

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
    state: "",
    city: "",
    terms: false,
  });
  const [errors, setErrors] = useState({});

  /* =========================
     HANDLE INPUT CHANGE
  ========================= */

  const handleChange = (e) => {
    const { name, value } = e.target;

    /* Mobile: numbers only + maximum 10 digits */
    if (name === "mobile") {
      const numericValue = value.replace(/\D/g, "").slice(0, 10);

      setFormData((prev) => ({
        ...prev,
        mobile: numericValue,
      }));

      setErrors((prev) => ({
        ...prev,
        mobile: "",
      }));

      return;
    }

    /* When state changes, reset city */
    if (name === "state") {
      setFormData((prev) => ({
        ...prev,
        state: value,
        city: "",
      }));

      setErrors((prev) => ({
        ...prev,
        state: "",
        city: "",
      }));

      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  /* =========================
     PASSWORD VALIDATION
  ========================= */

  const validatePassword = (password) => {
    if (password.length < 6) {
      return "Password must be at least 6 characters.";
    }

    if (!/[A-Z]/.test(password)) {
      return "Password must contain at least one uppercase letter.";
    }

    if (!/[a-z]/.test(password)) {
      return "Password must contain at least one lowercase letter.";
    }

    if (!/[0-9]/.test(password)) {
      return "Password must contain at least one number.";
    }

    if (!/[!@#$%^&*(),.?":{}|<>_\-+=[\]\\;/']/g.test(password)) {
      return "Password must contain at least one special character.";
    }

    return "";
  };

  /* =========================
     FORM VALIDATION
  ========================= */

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = "Full Name is required.";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email Address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!formData.mobile) {
      newErrors.mobile = "Mobile number is required.";
    } else if (!/^[789][0-9]{9}$/.test(formData.mobile)) {
      newErrors.mobile =
        "Mobile number must be exactly 10 digits and cannot start with 0.";
    }

    const passwordError = validatePassword(formData.password);

    if (!formData.password) {
      newErrors.password = "Password is required.";
    } else if (passwordError) {
      newErrors.password = passwordError;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password.";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match.";
    }

    if (!formData.state) {
      newErrors.state = "Please select your state.";
    }

    if (!formData.city) {
      newErrors.city = "Please select your city.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  /* =========================
     SUBMIT
  ========================= */

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isValid = validateForm();

    if (!isValid) {
      return;
    }

    if (!formData.terms) {
      setErrors((prev) => ({
        ...prev,
        terms: "You must agree to the Terms of Service and Privacy Policy.",
      }));
      return;
    }

    try {
      const response = await registerUser({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile,
        password: formData.password,
        state: formData.state,
        city: formData.city,
      });

      console.log("Registration Response:", response);

      if (response?.success) {
        alert("Registration Successful!");
        router.push("/login");
      } else {
        alert(
          response?.message ||
            (Array.isArray(response?.errors)
              ? response.errors.join("\n")
              : "Registration failed. Please try again."),
        );
      }
    } catch (error) {
      console.error("Registration Error:", error);

      alert(
        error?.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    }
  };
  const cities = formData.state ? stateCities[formData.state] || [] : [];

  return (
    <form className="register-form" onSubmit={handleSubmit} noValidate>
      {/* =========================
          FULL NAME
      ========================= */}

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
            autoComplete="name"
          />
        </div>

        {errors.fullName && (
          <small className="form-error">{errors.fullName}</small>
        )}
      </div>

      {/* =========================
          MOBILE
      ========================= */}

      <div className="form-group">
        <label>Mobile Number</label>

        <div className="phone-input">
          <div className="country-code">🇮🇳 +91</div>

          <input
            type="tel"
            name="mobile"
            value={formData.mobile}
            onChange={handleChange}
            placeholder="Enter 10-digit mobile number"
            inputMode="numeric"
            maxLength={10}
            autoComplete="tel"
          />
        </div>

        {errors.mobile && <small className="form-error">{errors.mobile}</small>}
      </div>

      {/* =========================
          EMAIL
      ========================= */}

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
            autoComplete="email"
          />
        </div>

        {errors.email && <small className="form-error">{errors.email}</small>}
      </div>

      {/* =========================
          PASSWORD
      ========================= */}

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
            autoComplete="new-password"
          />

          <button
            type="button"
            className="eye-btn"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>

        <small className="password-hint">
          Minimum 6 characters with uppercase, lowercase, number and special
          character.
        </small>

        {errors.password && (
          <small className="form-error">{errors.password}</small>
        )}
      </div>

      {/* =========================
          CONFIRM PASSWORD
      ========================= */}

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
            autoComplete="new-password"
          />

          <button
            type="button"
            className="eye-btn"
            onClick={() => setShowConfirm(!showConfirm)}
            aria-label={
              showConfirm ? "Hide confirm password" : "Show confirm password"
            }
          >
            {showConfirm ? <FiEyeOff /> : <FiEye />}
          </button>
        </div>

        {errors.confirmPassword && (
          <small className="form-error">{errors.confirmPassword}</small>
        )}
      </div>

      {/* =========================
          STATE
      ========================= */}

      <div className="form-group">
        <label>State</label>

        <div className="input-box">
          <FiMapPin />

          <select
            name="state"
            value={formData.state}
            onChange={handleChange}
            className="select-box"
          >
            <option value="">Select State</option>

            {Object.keys(stateCities)
              .sort()
              .map((state) => (
                <option key={state} value={state}>
                  {state === "JammuAndKashmir" ? "Jammu and Kashmir" : state}
                </option>
              ))}
          </select>
        </div>

        {errors.state && <small className="form-error">{errors.state}</small>}
      </div>

      {/* =========================
          CITY
      ========================= */}

      <div className="form-group">
        <label>City</label>

        <div className="input-box">
          <FiMapPin />

          <select
            name="city"
            value={formData.city}
            onChange={handleChange}
            className="select-box"
            disabled={!formData.state}
          >
            <option value="">
              {formData.state ? "Select City" : "Select State First"}
            </option>

            {cities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        {errors.city && <small className="form-error">{errors.city}</small>}
      </div>

      {/* =========================
    TERMS CHECKBOX
========================= */}

      <label className="agree">
        <input
          type="checkbox"
          name="terms"
          checked={formData.terms}
          onChange={(e) =>
            setFormData((prev) => ({
              ...prev,
              terms: e.target.checked,
            }))
          }
        />

        <span>
          I agree to <Link href="/terms-conditions">Terms of Service</Link> and{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>
        </span>
      </label>

      {errors.terms && <small className="form-error">{errors.terms}</small>}

      {/* =========================
          SUBMIT
      ========================= */}

      <button className="register-btn" type="submit">
        Create Account
        <FiArrowRight />
      </button>

      {/* =========================
          DIVIDER
      ========================= */}

      <div className="register-divider">
        <span>or sign up with</span>
      </div>

      {/* =========================
          SOCIAL LOGIN
      ========================= */}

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

      {/* =========================
          OFFER
      ========================= */}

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
