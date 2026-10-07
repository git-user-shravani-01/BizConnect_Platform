const services = [
  {
    slug: "car-service",
    name: "Car Service",
    category: "Automobile",
    icon: "ðŸš—",
    image: "/images/services/car-service.svg",
    businessesCount: "12K+",
    rating: 4.8,
    reviews: 2450,

    tagline: "Find trusted car service centers near you.",

    description:
      "Find reliable car service providers for routine maintenance, repairs, servicing, detailing and other automobile needs.",

    about:
      "Car service providers offer professional vehicle maintenance and repair services including oil changes, brake servicing, engine diagnostics, AC servicing, ceramic coating and general vehicle maintenance.",

    services: [
      {
        title: "Periodic Car Service",
        description: "Complete routine maintenance for your vehicle.",
      },
      {
        title: "Car AC Service",
        description: "Inspection, repair and servicing of your car AC.",
      },
      {
        title: "Brake Service",
        description: "Brake inspection, replacement and maintenance.",
      },
      {
        title: "Engine Diagnostics",
        description: "Computer-based vehicle inspection and diagnostics.",
      },
    ],

    process: [
      "Choose a service provider",
      "Compare ratings and services",
      "Contact the business",
      "Book your service",
    ],

    faqs: [
      {
        question: "How often should I service my car?",
        answer:
          "Most cars should receive periodic servicing according to the manufacturer's recommended schedule.",
      },
      {
        question: "Can I compare different service centers?",
        answer:
          "Yes. You can compare businesses based on services, ratings, location and other available information.",
      },
    ],
  },

  {
    slug: "home-cleaning",
    name: "Home Cleaning",
    category: "Home Services",
    icon: "ðŸ§¹",
    image: "/images/services/home-cleaning.svg",
    businessesCount: "8K+",
    rating: 4.7,
    reviews: 1820,

    tagline: "Find professional home cleaning services near you.",

    description:
      "Discover professional home cleaning providers for regular cleaning, deep cleaning, kitchen cleaning and more.",

    about:
      "Home cleaning professionals provide residential cleaning services designed to keep homes clean, organized and hygienic.",

    services: [
      {
        title: "Deep Home Cleaning",
        description: "Detailed cleaning for your entire home.",
      },
      {
        title: "Kitchen Cleaning",
        description:
          "Professional cleaning for kitchen surfaces and appliances.",
      },
      {
        title: "Bathroom Cleaning",
        description: "Deep cleaning and sanitization of bathrooms.",
      },
      {
        title: "Regular Cleaning",
        description: "Scheduled cleaning for everyday home maintenance.",
      },
    ],

    process: [
      "Select a cleaning provider",
      "Choose the required cleaning service",
      "Contact the provider",
      "Schedule your cleaning",
    ],

    faqs: [
      {
        question: "Do cleaning providers offer deep cleaning?",
        answer:
          "Yes. Many providers offer deep cleaning packages for homes of different sizes.",
      },
      {
        question: "Can I schedule cleaning in advance?",
        answer: "Availability depends on the individual service provider.",
      },
    ],
  },

  {
    slug: "hair-spa",
    name: "Hair Spa",
    category: "Beauty & Salon",
    icon: "ðŸ’‡",
    image: "/images/services/hair-spa.svg",
    businessesCount: "6K+",
    rating: 4.6,
    reviews: 1640,

    tagline: "Find salons and professionals offering hair spa services.",

    description:
      "Explore salons offering hair spa, hair treatment, scalp care and other professional hair services.",

    about:
      "Hair spa services generally include hair cleansing, conditioning, scalp massage and treatments designed according to different hair-care requirements.",

    services: [
      {
        title: "Hair Spa",
        description: "Professional hair conditioning and treatment.",
      },
      {
        title: "Scalp Treatment",
        description: "Specialized scalp care services.",
      },
      {
        title: "Hair Conditioning",
        description: "Deep conditioning treatments for different hair types.",
      },
      {
        title: "Hair Treatment",
        description: "Salon-based treatments for common hair-care needs.",
      },
    ],

    process: [
      "Find a suitable salon",
      "Compare available services",
      "Contact the salon",
      "Book an appointment",
    ],

    faqs: [
      {
        question: "How long does a hair spa usually take?",
        answer: "The duration depends on the salon and treatment selected.",
      },
      {
        question: "Can I find salons near my location?",
        answer:
          "Yes. Businesses can be explored based on available location information.",
      },
    ],
  },

  {
    slug: "dentist",
    name: "Dentist",
    category: "Healthcare",
    icon: "ðŸ¦·",
    image: "/images/services/dentist.svg",
    businessesCount: "7K+",
    rating: 4.8,
    reviews: 3210,

    tagline: "Find dental clinics and dentists near you.",

    description:
      "Explore dental clinics and dentists offering consultations, dental procedures and oral-care services.",

    about:
      "Dental professionals provide services related to oral health, preventive care, diagnosis and treatment of dental conditions.",

    services: [
      {
        title: "Dental Consultation",
        description: "Professional dental examination and consultation.",
      },
      {
        title: "Teeth Cleaning",
        description: "Professional cleaning for maintaining oral hygiene.",
      },
      {
        title: "Dental Checkup",
        description: "Routine dental examination.",
      },
      {
        title: "Root Canal Treatment",
        description: "Dental treatment provided by qualified professionals.",
      },
    ],

    process: [
      "Find a dental clinic",
      "Review available information",
      "Contact the clinic",
      "Schedule a consultation",
    ],

    faqs: [
      {
        question: "Can I find dentists near me?",
        answer:
          "Yes. Use location information to explore available dental businesses.",
      },
    ],
  },

  {
    slug: "electrician",
    name: "Electrician",
    category: "Home Services",
    icon: "âš¡",
    image: "/images/services/electrician.svg",
    businessesCount: "9K+",
    rating: 4.7,
    reviews: 2180,

    tagline: "Find electricians for electrical services near you.",

    description:
      "Find professionals for electrical installation, maintenance, repair and troubleshooting.",

    about:
      "Electricians provide services related to electrical systems, installations, repairs, maintenance and troubleshooting.",

    services: [
      {
        title: "Electrical Repair",
        description: "Repair services for common electrical issues.",
      },
      {
        title: "Wiring",
        description: "Electrical wiring and installation services.",
      },
      {
        title: "Switch & Socket Repair",
        description: "Repair and replacement of switches and sockets.",
      },
      {
        title: "Electrical Installation",
        description: "Professional electrical installation services.",
      },
    ],

    process: [
      "Find an electrician",
      "Compare available services",
      "Contact the professional",
      "Schedule the service",
    ],

    faqs: [],
  },

  {
    slug: "plumbing",
    name: "Plumbing",
    category: "Home Services",
    icon: "ðŸ”§",
    image: "/images/services/plumbing.svg",
    businessesCount: "7K+",
    rating: 4.6,
    reviews: 1940,

    tagline: "Find professional plumbers near you.",

    description:
      "Find plumbing professionals for installation, repairs, maintenance and emergency plumbing requirements.",

    about:
      "Plumbing professionals handle water supply systems, drainage, fixtures, leaks and other plumbing requirements.",

    services: [
      {
        title: "Leak Repair",
        description: "Detection and repair of plumbing leaks.",
      },
      {
        title: "Pipe Repair",
        description: "Professional pipe repair and replacement.",
      },
      {
        title: "Bathroom Plumbing",
        description: "Plumbing services for bathrooms.",
      },
      {
        title: "Tap & Fixture Repair",
        description: "Repair and replacement of plumbing fixtures.",
      },
    ],

    process: [
      "Find a plumber",
      "Select the required service",
      "Contact the provider",
      "Schedule a visit",
    ],

    faqs: [],
  },

  {
    slug: "interior-design",
    name: "Interior Design",
    category: "Home & Design",
    icon: "ðŸ›‹ï¸",
    image: "/images/services/interior-design.svg",
    businessesCount: "5K+",
    rating: 4.8,
    reviews: 1320,

    tagline: "Find interior designers for your home and business.",

    description:
      "Explore interior designers offering residential, commercial and customized interior design solutions.",

    about:
      "Interior designers help plan and design spaces based on functionality, aesthetics, budget and individual requirements.",

    services: [
      {
        title: "Home Interior Design",
        description: "Interior planning and design for homes.",
      },
      {
        title: "Office Interior",
        description: "Professional workspace interior solutions.",
      },
      {
        title: "Modular Kitchen",
        description: "Customized kitchen planning and design.",
      },
      {
        title: "Bedroom Design",
        description: "Customized bedroom interior solutions.",
      },
    ],

    process: [
      "Find an interior designer",
      "Explore their services",
      "Discuss your requirements",
      "Plan your project",
    ],

    faqs: [],
  },

  {
    slug: "ac-repair",
    name: "AC Repair",
    category: "Home Services",
    icon: "â„ï¸",
    image: "/images/services/ac-repair.svg",
    businessesCount: "8K+",
    rating: 4.7,
    reviews: 2260,

    tagline: "Find AC repair and maintenance professionals near you.",

    description:
      "Find professionals for AC repair, servicing, installation and maintenance.",

    about:
      "AC service professionals provide maintenance, repair, installation and troubleshooting for different types of air-conditioning systems.",

    services: [
      {
        title: "AC Service",
        description: "Routine maintenance and servicing.",
      },
      {
        title: "AC Repair",
        description: "Diagnosis and repair of AC problems.",
      },
      {
        title: "AC Installation",
        description: "Professional AC installation services.",
      },
      {
        title: "AC Gas Refill",
        description: "Air-conditioning refrigerant-related service.",
      },
    ],

    process: [
      "Find an AC service provider",
      "Choose the required service",
      "Contact the provider",
      "Schedule a visit",
    ],

    faqs: [],
  },
];

export default services;
