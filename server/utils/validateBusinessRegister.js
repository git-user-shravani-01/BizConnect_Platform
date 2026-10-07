const validator = require("validator");

const validateBusinessRegister = (data) => {
  const errors = [];

  // ==========================================
  // Business Name
  // ==========================================
  if (!data.businessName || data.businessName.trim() === "") {
    errors.push("Business Name is required.");
  }

  // ==========================================
  // Owner Name
  // ==========================================
  if (!data.ownerName || data.ownerName.trim() === "") {
    errors.push("Owner Name is required.");
  }

  // ==========================================
  // Email
  // ==========================================
  if (!data.email || !validator.isEmail(data.email)) {
    errors.push("Valid Email is required.");
  }

  // ==========================================
  // Mobile Number
  // Must be exactly 10 digits
  // Must start with 7, 8 or 9
  // ==========================================
  if (!data.mobile) {
    errors.push("Business Mobile Number is required.");
  } else if (!/^[7-9][0-9]{9}$/.test(String(data.mobile).trim())) {
    errors.push(
      "Business Mobile Number must be exactly 10 digits and start with 7, 8, or 9.",
    );
  }

  // ==========================================
  // Business Category
  // ==========================================
  if (!data.category || String(data.category).trim() === "") {
    errors.push("Business Category is required.");
  }

  // ==========================================
  // Sub Category
  // ==========================================
  if (!data.subCategory || String(data.subCategory).trim() === "") {
    errors.push("Sub Category is required.");
  }

  // ==========================================
  // Business Type
  // ==========================================
  if (!data.businessType || String(data.businessType).trim() === "") {
    errors.push("Business Type is required.");
  }

  // ==========================================
  // Year Established
  // ==========================================
  if (!data.yearEstablished || String(data.yearEstablished).trim() === "") {
    errors.push("Year Established is required.");
  }

  // ==========================================
  // Number of Employees
  // ==========================================
  if (!data.employees || String(data.employees).trim() === "") {
    errors.push("Number of Employees is required.");
  }

  // ==========================================
  // Business Description
  // ==========================================
  if (!data.description || String(data.description).trim() === "") {
    errors.push("Business Description is required.");
  }

  // ==========================================
  // Address
  // ==========================================
  if (!data.addressLine1 || String(data.addressLine1).trim() === "") {
    errors.push("Address Line 1 is required.");
  }

  if (!data.city || String(data.city).trim() === "") {
    errors.push("City is required.");
  }

  if (!data.state || String(data.state).trim() === "") {
    errors.push("State is required.");
  }

  // ==========================================
  // Pincode
  // Exactly 6 digits
  // ==========================================
  if (!data.pincode) {
    errors.push("Pincode is required.");
  } else if (!/^[0-9]{6}$/.test(String(data.pincode).trim())) {
    errors.push("Pincode must be exactly 6 digits.");
  }

  // ==========================================
  // GST Number
  // Optional
  // If provided, validate Indian GST format
  // ==========================================
  if (data.gstNumber && String(data.gstNumber).trim() !== "") {
    const gst = String(data.gstNumber).trim().toUpperCase();

    if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gst)) {
      errors.push("Invalid GST Number.");
    }
  }

  // ==========================================
  // PAN Number
  // Optional
  // ==========================================
  if (data.panNumber && String(data.panNumber).trim() !== "") {
    const pan = String(data.panNumber).trim().toUpperCase();

    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(pan)) {
      errors.push("Invalid PAN Number.");
    }
  }

  // ==========================================
  // Business Registration Number
  // Optional
  // ==========================================
  if (
    data.registrationNumber &&
    String(data.registrationNumber).trim() !== ""
  ) {
    if (String(data.registrationNumber).trim().length < 3) {
      errors.push("Invalid Business Registration Number.");
    }
  }

  // ==========================================
  // PASSWORD
  //
  // Required:
  // 1. Minimum 6 characters
  // 2. At least one capital letter
  // 3. At least one lowercase letter
  // 4. At least one number
  // 5. At least one @ symbol
  // ==========================================
  if (!data.password) {
    errors.push("Password is required.");
  } else {
    const password = String(data.password);

    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*@)[A-Za-z0-9@]{6,}$/;

    if (!passwordRegex.test(password)) {
      errors.push(
        "Password must contain at least one capital letter, one number, one @ symbol, and lowercase characters.",
      );
    }
  }

  // ==========================================
  // CONFIRM PASSWORD
  // ==========================================
  if (!data.confirmPassword) {
    errors.push("Confirm Password is required.");
  } else if (data.password !== data.confirmPassword) {
    errors.push("Passwords do not match.");
  }

  return errors;
};

module.exports = {
  validateBusinessRegister,
};
