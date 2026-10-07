"use client";

import "./FAQList.css";
import { useState } from "react";
import { FiChevronDown, FiChevronUp } from "react-icons/fi";

const faqs = [
  {
    question: "What is BizConnect India?",
    answer:
      "BizConnect India is a growing platform that connects businesses and customers across India. You can discover local businesses, services, products, offers and connect with verified sellers easily.",
  },
  {
    question: "How can I find businesses on BizConnect India?",
    answer:
      "Use the search bar, categories or city filters to quickly find businesses.",
  },
  {
    question: "Is BizConnect India free to use?",
    answer:
      "Yes. Searching businesses and exploring listings is completely free.",
  },
  {
    question: "How can I list my business on BizConnect India?",
    answer: "Click Register Business and complete your business profile.",
  },
  {
    question: "What information is required to register my business?",
    answer:
      "Business name, contact details, address, category and required documents.",
  },
  {
    question: "How do customers contact businesses?",
    answer:
      "Customers can contact businesses through phone, WhatsApp, enquiry forms and directions.",
  },
  {
    question: "Is my personal information safe with BizConnect India?",
    answer: "Yes. Your information is protected using secure technologies.",
  },
  {
    question: "What payment methods are accepted?",
    answer: "UPI, Debit Cards, Credit Cards and Net Banking.",
  },
  {
    question: "How do I update my business information?",
    answer: "Login to your dashboard and edit your profile.",
  },
  {
    question: "How can I delete my account?",
    answer: "Contact support or request account deletion from settings.",
  },
];

export default function FAQList() {
  const [open, setOpen] = useState(0);

  return (
    <section className="faq-list-section">
      <div className="faq-list-card">
        {faqs.map((faq, index) => (
          <div
            key={index}
            className={`faq-item ${open === index ? "active" : ""}`}
          >
            <button
              className="faq-question"
              onClick={() => setOpen(open === index ? -1 : index)}
            >
              <div className="faq-left">
                <span className="faq-number">{index + 1}</span>

                <h3 className="faq-title">{faq.question}</h3>
              </div>

              <div className="faq-arrow">
                {open === index ? <FiChevronUp /> : <FiChevronDown />}
              </div>
            </button>

            {open === index && (
              <div className="faq-answer">
                <p className="faq-answer-text">{faq.answer}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
