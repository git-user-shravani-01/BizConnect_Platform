import "./TermsContent.css";

import {
  FiFileText,
  FiUser,
  FiHome,
  FiDollarSign,
  FiShield,
  FiSlash,
  FiLink,
  FiEdit,
  FiRefreshCw,
  FiMail,
  FiPhone,
  FiMapPin,
} from "react-icons/fi";

const terms = [
  {
    icon: <FiFileText />,
    title: "1. Acceptance of Terms",
    text: "By accessing or using BizConnect India, you agree to these Terms & Conditions, our Privacy Policy, and any other policies or guidelines that may be applicable from time to time.",
  },
  {
    icon: <FiUser />,
    title: "2. Use of the Platform",
    text: "You agree to use the Platform only for lawful purposes and in compliance with all applicable laws and regulations. You shall not use the Platform in any way that may damage, disable, overburden, or impair our services.",
  },
  {
    icon: <FiHome />,
    title: "3. Business Listings and Information",
    text: "Businesses are responsible for ensuring that all information provided on the Platform is accurate, complete, and up to date. BizConnect India is not liable for incorrect or misleading information provided by users.",
  },
  {
    icon: <FiDollarSign />,
    title: "4. Payments and Subscriptions",
    text: "Certain features of the Platform may require payment. All fees are non-refundable unless stated otherwise. We reserve the right to change our pricing at any time with prior notice.",
  },
  {
    icon: <FiShield />,
    title: "5. Intellectual Property",
    text: "All content, trademarks, logos, and materials on BizConnect India are owned by us or our licensors. You may not copy, reproduce, modify, or distribute any content without our prior written permission.",
  },
  {
    icon: <FiSlash />,
    title: "6. Prohibited Activities",
    text: "You agree not to engage in any activity that may disrupt the Platform, attempt unauthorized access, collect data from other users, or violate any applicable law.",
  },
  {
    icon: <FiLink />,
    title: "7. Third-Party Links",
    text: "Our Platform may contain links to third-party websites or services. We are not responsible for the content, privacy practices, or policies of any third-party websites.",
  },
  {
    icon: <FiEdit />,
    title: "8. Limitation of Liability",
    text: "BizConnect India is provided on an 'as is' and 'as available' basis. We do not guarantee uninterrupted or error-free service and shall not be liable for any indirect, incidental, or consequential damages.",
  },
  {
    icon: <FiRefreshCw />,
    title: "9. Changes to Terms",
    text: "We may update these Terms & Conditions from time to time. We will notify you of any significant changes by posting the updated Terms on this page with the revised effective date.",
  },
];

export default function TermsContent() {
  return (
    <section className="terms-content">

      <div className="terms-card">

        <p className="intro">
          Welcome to BizConnect India ("we", "our", or "us"). These Terms &
          Conditions ("Terms") govern your access to and use of our website,
          mobile application and related services (collectively, the
          "Platform"). By using our Platform, you agree to comply with and be
          bound by these Terms. If you do not agree, please do not use our
          Platform.
        </p>

        {terms.map((item, index) => (
          <div className="term-item" key={index}>

            <div className="term-icon">
              {item.icon}
            </div>

            <div className="term-content">
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>

          </div>
        ))}

        <div className="contact-box">

          <h3>10. Contact Us</h3>

          <p>
            If you have any questions or concerns regarding these Terms &
            Conditions, please contact us:
          </p>

          <div className="contact-grid">

            <div>
              <FiMail />
              <span>support@bizconnectindia.in</span>
            </div>

            <div>
              <FiPhone />
              <span>+91 98765 43210</span>
            </div>

            <div>
              <FiMapPin />
              <span>BizConnect India, Pune, Maharashtra</span>
            </div>

          </div>

        </div>

      </div>

    </section>
  );
}