const validator = require("validator");

const validateBusinessRegister = (data) => {
  const errors = [];

  if (!data.businessName || data.businessName.trim() === "") {
    errors.push("Business Name is required.");
  }

  if (!data.ownerName || data.ownerName.trim() === "") {
    errors.push("Owner Name is required.");
  }

  if (!data.email || !validator.isEmail(data.email)) {
    errors.push("Valid Email is required.");
  }

  if (!data.mobile || !validator.isMobilePhone(data.mobile, "any")) {
    errors.push("Valid Mobile Number is required.");
  }

  if (!data.category || data.category.trim() === "") {
    errors.push("Business Category is required.");
  }

  if (!data.businessType || data.businessType.trim() === "") {
    errors.push("Business Type is required.");
  }

  if (!data.city || data.city.trim() === "") {
    errors.push("City is required.");
  }

  if (!data.password || data.password.length < 6) {
    errors.push("Password must be at least 6 characters.");
  }

  return errors;
};

module.exports = {
  validateBusinessRegister,
};
