const validator = require("validator");

const validateRegister = (data) => {
  const errors = [];

  const { fullName, email, mobile, password } = data;

  // Full Name
  if (!fullName || fullName.trim() === "") {
    errors.push("Full Name is required.");
  }

  // Email
  if (!email || !validator.isEmail(email)) {
    errors.push("Valid Email is required.");
  }

  // Mobile
  if (!mobile || !validator.isMobilePhone(mobile + "", "any")) {
    errors.push("Valid Mobile Number is required.");
  }

  // Password
  if (!password || password.length < 6) {
    errors.push("Password must be at least 6 characters.");
  }

  return errors;
};

module.exports = {
  validateRegister,
};
