"use client";

import "./WhyChoose.css";

import { FiCheckCircle, FiShield, FiClock, FiThumbsUp } from "react-icons/fi";

export default function WhyChoose() {
  const reasons = [
    {
      icon: <FiShield />,
      title: "Verified Businesses",
      desc: "Every business is verified before listing.",
    },
    {
      icon: <FiCheckCircle />,
      title: "Quality Service",
      desc: "Experienced professionals with trusted ratings.",
    },
    {
      icon: <FiClock />,
      title: "Quick Response",
      desc: "Get quotations from businesses within minutes.",
    },
    {
      icon: <FiThumbsUp />,
      title: "100% Trusted",
      desc: "Thousands of happy customers across India.",
    },
  ];

  return (
    <div className="why-choose">
      <h3>Why Choose BizConnect?</h3>

      <div className="why-list">
        {reasons.map((item, index) => (
          <div className="why-item" key={index}>
            <div className="why-icon">{item.icon}</div>

            <div>
              <h4>{item.title}</h4>

              <p>{item.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
