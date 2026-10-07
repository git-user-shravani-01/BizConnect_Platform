const businesses = [
  {
    id: "royal-auto-service",
    name: "Prince Automotive",
    image: "/images/prince-automotive.jpg",
    category: "Car Service Center",
    rating: 4.6,
    reviews: 256,
    verified: true,
    city: "Pune",
    distance: "2.1 km",
    open: true,
    description: "Professional automotive service and maintenance.",
    services: [
      {
        name: "Car Servicing",
        description: "Complete vehicle servicing.",
        price: 1500,
      },
      {
        name: "Oil Change",
        description: "Engine oil replacement.",
        price: 800,
      },
    ],
    products: [
      {
        name: "Engine Oil",
        description: "Premium engine oil.",
        price: 1200,
      },
    ],
  },

  {
    id: "urban-spice-restaurant",
    name: "Urban Spice Restaurant",
    image: "/images/urban-spice.jpg",
    rating: 4.4,
    reviews: 120,
    category: "Multi Cuisine Restaurant",
    location: "Pune",
    distance: "2.1 km",
    verified: true,
    open: true,

    description:
      "A multi-cuisine restaurant offering delicious food in a modern dining environment.",

    services: [
      {
        name: "Dine In",
        description: "Comfortable dine-in experience",
      },
      {
        name: "Home Delivery",
        description: "Fast food delivery",
      },
    ],

    products: [
      {
        name: "Paneer Tikka",
        description: "Freshly prepared paneer tikka",
        price: 280,
      },
      {
        name: "Biryani",
        description: "Special restaurant biryani",
        price: 320,
      },
    ],
  },

  {
    id: "city-care-hospital",
    name: "City Care Hospital",
    image: "/images/city-care.jpg",
    rating: 4.7,
    reviews: 890,
    category: "Multi Speciality Hospital",
    location: "Pune",
    distance: "2.1 km",
    verified: true,
    open: true,

    description:
      "Multi-speciality healthcare facility providing medical services and patient care.",

    services: [
      {
        name: "General Consultation",
        description: "Doctor consultation",
      },
      {
        name: "Emergency Care",
        description: "24/7 emergency services",
      },
    ],

    products: [],
  },

  {
    id: "glamour-beauty-studio",
    name: "Glamour Beauty Studio",
    image: "/images/glamour-beauty.jpg",
    rating: 4.8,
    reviews: 342,
    category: "Salon & Beauty",
    location: "Pune",
    distance: "2.1 km",
    verified: true,
    open: true,

    description:
      "Professional beauty studio offering hair, skin and beauty services.",

    services: [
      {
        name: "Hair Styling",
        description: "Professional hair styling",
        price: 599,
      },
      {
        name: "Haircut",
        description: "Modern haircut and styling",
        price: 399,
      },
    ],

    products: [
      {
        name: "Hair Serum",
        description: "Professional hair care serum",
        price: 799,
      },
    ],
  },
];

export default businesses;
