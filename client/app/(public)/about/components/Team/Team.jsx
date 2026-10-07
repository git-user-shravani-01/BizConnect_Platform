import "./Team.css";
import Image from "next/image";
import { FiLinkedin, FiTwitter, FiMail } from "react-icons/fi";

const members = [
  {
    name: "Akruti Annadate",
    role: "Co-Founder & CEO",
    image: "/images/about/team1.png",
  },
  {
    name: "Prashant Shinde",
    role: "Co-Founder & COO",
    image: "/images/about/team2.avif",
  },
  {
    name: "Vinod Jadhav",
    role: "Head of Product",
    image: "/images/about/team3.jpg",
  },
  {
    name: "Shweta Kusumkar",
    role: "Head of Marketing",
    image: "/images/about/team4.jpg",
  },
  {
    name: "Aditi More",
    role: "Head of Technology",
    image: "/images/about/team5.webp",
  },
];

export default function Team() {
  return (
    <section className="team-section">
      <span className="section-tag">OUR TEAM</span>

      <h2>Meet the People Behind BizConnect</h2>

      <div className="team-grid">
        {members.map((member, index) => (
          <div className="team-card" key={index}>
            <Image
              src={member.image}
              alt={member.name}
              width={150}
              height={150}
              className="team-image"
            />

            <h3>{member.name}</h3>

            <p>{member.role}</p>

            <div className="team-social">
              <FiLinkedin />

              <FiTwitter />

              <FiMail />
            </div>
          </div>
        ))}
      </div>

      <button className="join-btn">Join Our Team</button>
    </section>
  );
}
