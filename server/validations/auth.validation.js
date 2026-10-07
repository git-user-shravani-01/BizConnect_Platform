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
  if (!data.password) {
    errors.push("Password is required.");
  } else if (
    !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*@)[A-Za-z\d@]+$/.test(data.password)
  ) {
    errors.push(
      "Password must contain at least one capital letter, one number, one @ symbol, and lowercase characters.",
    );
  }

  return errors;
};

module.exports = {
  validateRegister,
};
