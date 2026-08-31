require("dotenv").config();

const sendEmail = require("./utils/sendEmail");

(async () => {
  try {
    await sendEmail(
      process.env.EMAIL_USER,
      "BizConnect Test",
      "<h2>Mail Configuration Working Successfully 🚀</h2>",
    );

    console.log("Email Sent Successfully");
  } catch (err) {
    console.log(err);
  }
})();
