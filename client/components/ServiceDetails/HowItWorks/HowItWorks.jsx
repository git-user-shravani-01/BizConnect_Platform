"use client";

import "./HowItWorks.css";

import { FiEdit3, FiUsers, FiCheckCircle, FiThumbsUp } from "react-icons/fi";

export default function HowItWorks() {
  const steps = [
    {
      id: "01",
      icon: <FiEdit3 />,
      title: "Submit Enquiry",
      desc: "Tell us your service requirement by filling out a simple enquiry form.",
    },
    {
      id: "02",
      icon: <FiUsers />,
      title: "Receive Quotes",
      desc: "Verified businesses contact you with the best quotations.",
    },
    {
      id: "03",
      icon: <FiCheckCircle />,
      title: "Compare & Choose",
      desc: "Compare ratings, prices and reviews before making a decision.",
    },
    {
      id: "04",
      icon: <FiThumbsUp />,
      title: "Get Your Service",
      desc: "Book your preferred provider and enjoy a hassle-free experience.",
    },
  ];

  return (
    <section className="how-it-works">
      <div className="section-title">
        <h2>How It Works</h2>
        <p>Getting your service is quick and easy with BizConnect.</p>
      </div>

      <div className="steps-grid">
        {steps.map((step) => (
          <div className="step-card" key={step.id}>
            <span className="step-number">{step.id}</span>

            <div className="step-icon">{step.icon}</div>

            <h3>{step.title}</h3>

            <p>{step.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
