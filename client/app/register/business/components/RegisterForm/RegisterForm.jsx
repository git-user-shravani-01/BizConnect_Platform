"use client";

import "./RegisterForm.css";

import { useState } from "react";
import { useRouter } from "next/navigation";

import BusinessDetails from "../BusinessDetails/BusinessDetails";
import ContactDetails from "../ContactDetails/ContactDetails";
import AddressDetails from "../AddressDetails/AddressDetails";
import UploadSection from "../UploadSection/UploadSection";
import TermsSection from "../TermsSection/TermsSection";
import SocialLogin from "../SocialLogin/SocialLogin";

import { registerBusiness } from "@/services/authService";

export default function RegisterForm() {
  const router = useRouter();

  const initialForm = {
    businessName: "",
    ownerName: "",
    email: "",
    mobile: "",
    category: "",
    subCategory: "",
    businessType: "",
    yearEstablished: "",
    employees: "",
    gstNumber: "",
    panNumber: "",
    registrationNumber: "",
    description: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    logo: null,
    banner: null,
    password: "",
    confirmPassword: "",
  };

  const [formData, setFormData] = useState(initialForm);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    console.log("Submitting Business:", formData);

    const result = await registerBusiness(formData);

    console.log(result);

    if (result.success) {
      alert("Business Registered Successfully!");

      setFormData(initialForm);

     router.push("/auth/login");
    } else {
      alert(
        result.message ||
          (result.errors && result.errors.join("\n")) ||
          "Registration Failed",
      );
    }
  };

  return (
    <form className="register-form" onSubmit={handleSubmit}>
      <BusinessDetails formData={formData} handleChange={handleChange} />

      <ContactDetails formData={formData} handleChange={handleChange} />

      <AddressDetails formData={formData} handleChange={handleChange} />

      <UploadSection formData={formData} handleChange={handleChange} />

      <TermsSection />

      <SocialLogin />
    </form>
  );
}
