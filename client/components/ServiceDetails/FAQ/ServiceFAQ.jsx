"use client";

import "./ServiceFAQ.css";

import { useState } from "react";
import { FiPlus, FiMinus } from "react-icons/fi";

export default function ServiceFAQ() {
  const faqs = [
    {
      question: "How do I book this service?",
      answer:
        "Simply fill out the enquiry form or contact the business directly. The provider will get in touch with you shortly.",
    },
    {
      question: "Are all businesses verified?",
      answer:
        "Yes. Every business listed on BizConnect goes through our verification process before appearing on the platform.",
    },
    {
      question: "Can I compare multiple service providers?",
      answer:
        "Absolutely. You can compare ratings, reviews, pricing, and services before choosing the right provider.",
    },
    {
      question: "Do businesses provide a warranty?",
      answer:
        "Warranty depends on the individual business and service package selected. Many providers offer service guarantees.",
    },
    {
      question: "Is there any booking charge?",
      answer: "No. Sending an enquiry through BizConnect is completely free.",
    },
  ];

  const [activeIndex, setActiveIndex] = useState(0);

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <section className="service-faq">
      <div className="faq-heading">
        <h2>Frequently Asked Questions</h2>
        <p>Everything you need to know before booking a service.</p>
      </div>

      <div className="faq-list">
        {faqs.map((faq, index) => (
          <div
            className={`faq-item ${activeIndex === index ? "active" : ""}`}
            key={index}
          >
            <button className="faq-question" onClick={() => toggleFAQ(index)}>
              <span>{faq.question}</span>

              {activeIndex === index ? <FiMinus /> : <FiPlus />}
            </button>

            <div
              className={`faq-answer ${activeIndex === index ? "show" : ""}`}
            >
              <p>{faq.answer}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
