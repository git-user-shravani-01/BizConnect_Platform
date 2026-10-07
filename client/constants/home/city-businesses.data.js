const cityBusinesses = {
  pune: [
    {
      id: "pune-royal-car-spa",
      name: "Royal Car Spa Pune",
      category: "Automotive",
      location: "Baner, Pune",
      rating: 4.7,
      reviews: 428,
      image:
        "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=80",
      description:
        "Professional car washing, detailing and premium vehicle care services in Pune.",
      verified: true,
    },
    {
      id: "pune-techvista-solutions",
      name: "TechVista Solutions",
      category: "IT & Software",
      location: "Hinjewadi, Pune",
      rating: 4.8,
      reviews: 315,
      image:
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80",
      description:
        "Technology and software solutions for startups and growing businesses.",
      verified: true,
    },
    {
      id: "pune-spice-garden",
      name: "Spice Garden Restaurant",
      category: "Restaurant",
      location: "Koregaon Park, Pune",
      rating: 4.6,
      reviews: 582,
      image:
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      description:
        "Popular dining destination serving Indian and multi-cuisine dishes.",
      verified: true,
    },
    {
      id: "pune-city-fitness",
      name: "City Fitness Pune",
      category: "Fitness",
      location: "Kothrud, Pune",
      rating: 4.5,
      reviews: 246,
      image:
        "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80",
      description:
        "Modern fitness centre with strength training and personal coaching.",
      verified: true,
    },
  ],

  mumbai: [
    {
      id: "mumbai-marine-dining",
      name: "Marine View Restaurant",
      category: "Restaurant",
      location: "Colaba, Mumbai",
      rating: 4.8,
      reviews: 624,
      image:
        "https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?auto=format&fit=crop&w=1200&q=80",
      description: "Premium dining experience in the heart of Mumbai.",
      verified: true,
    },
    {
      id: "mumbai-auto-care",
      name: "Mumbai Auto Care",
      category: "Automotive",
      location: "Andheri, Mumbai",
      rating: 4.6,
      reviews: 351,
      image:
        "https://images.unsplash.com/photo-1486006920555-c77dcf18193c?auto=format&fit=crop&w=1200&q=80",
      description: "Complete car servicing, repairs and vehicle maintenance.",
      verified: true,
    },
    {
      id: "mumbai-digital-hub",
      name: "Mumbai Digital Hub",
      category: "IT & Software",
      location: "Powai, Mumbai",
      rating: 4.7,
      reviews: 287,
      image:
        "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
      description:
        "Digital marketing, software and technology services for businesses.",
      verified: true,
    },
    {
      id: "mumbai-style-studio",
      name: "Urban Style Studio",
      category: "Beauty & Salon",
      location: "Bandra, Mumbai",
      rating: 4.5,
      reviews: 419,
      image:
        "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
      description: "Professional salon and beauty services in Mumbai.",
      verified: true,
    },
  ],

  delhi: [
    {
      id: "delhi-capital-restaurant",
      name: "Capital Spice Restaurant",
      category: "Restaurant",
      location: "Connaught Place, Delhi",
      rating: 4.7,
      reviews: 735,
      image:
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      description: "Popular multi-cuisine restaurant serving Delhi favourites.",
      verified: true,
    },
    {
      id: "delhi-auto-zone",
      name: "Delhi Auto Zone",
      category: "Automotive",
      location: "Karol Bagh, Delhi",
      rating: 4.6,
      reviews: 428,
      image:
        "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=80",
      description: "Complete automobile servicing and maintenance solutions.",
      verified: true,
    },
    {
      id: "delhi-tech-solutions",
      name: "Capital Tech Solutions",
      category: "IT & Software",
      location: "Noida Extension",
      rating: 4.8,
      reviews: 302,
      image:
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80",
      description: "Software development and technology consulting services.",
      verified: true,
    },
    {
      id: "delhi-fashion-house",
      name: "Delhi Fashion House",
      category: "Fashion",
      location: "Lajpat Nagar, Delhi",
      rating: 4.5,
      reviews: 518,
      image:
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80",
      description:
        "Fashion, clothing and lifestyle products for modern customers.",
      verified: true,
    },
  ],

  bangalore: [
    {
      id: "bangalore-techworks",
      name: "Bangalore TechWorks",
      category: "IT & Software",
      location: "Whitefield, Bangalore",
      rating: 4.9,
      reviews: 612,
      image:
        "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
      description: "Technology and software solutions for modern businesses.",
      verified: true,
    },
    {
      id: "bangalore-brew-house",
      name: "Bangalore Brew House",
      category: "Cafe",
      location: "Indiranagar, Bangalore",
      rating: 4.7,
      reviews: 834,
      image:
        "https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=1200&q=80",
      description: "Contemporary cafe serving coffee, snacks and casual meals.",
      verified: true,
    },
    {
      id: "bangalore-auto-care",
      name: "Bangalore Auto Care",
      category: "Automotive",
      location: "HSR Layout, Bangalore",
      rating: 4.6,
      reviews: 297,
      image:
        "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=80",
      description: "Reliable car servicing and maintenance centre.",
      verified: true,
    },
    {
      id: "bangalore-fitness-hub",
      name: "FitHub Bangalore",
      category: "Fitness",
      location: "Koramangala, Bangalore",
      rating: 4.6,
      reviews: 381,
      image:
        "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80",
      description: "Modern gym and fitness training centre.",
      verified: true,
    },
  ],

  hyderabad: [
    {
      id: "hyderabad-biryani-house",
      name: "Hyderabad Biryani House",
      category: "Restaurant",
      location: "Banjara Hills, Hyderabad",
      rating: 4.8,
      reviews: 921,
      image:
        "https://images.unsplash.com/photo-1563379091339-03246963d29c?auto=format&fit=crop&w=1200&q=80",
      description: "Authentic Hyderabad cuisine and traditional biryani.",
      verified: true,
    },
    {
      id: "hyderabad-techpark",
      name: "Hyderabad TechPark",
      category: "IT & Software",
      location: "HITEC City, Hyderabad",
      rating: 4.8,
      reviews: 412,
      image:
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80",
      description: "Technology and business solutions for growing companies.",
      verified: true,
    },
    {
      id: "hyderabad-auto-care",
      name: "Hyderabad Auto Care",
      category: "Automotive",
      location: "Madhapur, Hyderabad",
      rating: 4.6,
      reviews: 294,
      image:
        "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=80",
      description: "Vehicle service, repair and maintenance centre.",
      verified: true,
    },
  ],

  nagpur: [
    {
      id: "nagpur-central-cafe",
      name: "Central Cafe Nagpur",
      category: "Cafe",
      location: "Dharampeth, Nagpur",
      rating: 4.6,
      reviews: 312,
      image:
        "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
      description: "Popular cafe serving coffee, snacks and quick meals.",
      verified: true,
    },
    {
      id: "nagpur-auto-point",
      name: "Nagpur Auto Point",
      category: "Automotive",
      location: "Wardha Road, Nagpur",
      rating: 4.5,
      reviews: 221,
      image:
        "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=80",
      description: "Automobile servicing and repair solutions.",
      verified: true,
    },
    {
      id: "nagpur-business-hub",
      name: "Orange City Business Hub",
      category: "Business Services",
      location: "Civil Lines, Nagpur",
      rating: 4.7,
      reviews: 184,
      image:
        "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=80",
      description: "Professional business and consulting services.",
      verified: true,
    },
  ],

  latur: [
    {
      id: "latur-family-restaurant",
      name: "Latur Family Restaurant",
      category: "Restaurant",
      location: "Ganj Golai, Latur",
      rating: 4.5,
      reviews: 187,
      image:
        "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
      description: "Family restaurant serving popular local and Indian dishes.",
      verified: true,
    },
    {
      id: "latur-auto-care",
      name: "Latur Auto Care",
      category: "Automotive",
      location: "Ausa Road, Latur",
      rating: 4.6,
      reviews: 143,
      image:
        "https://images.unsplash.com/photo-1487754180451-c456f719a1fc?auto=format&fit=crop&w=1200&q=80",
      description: "Car servicing, maintenance and repair services.",
      verified: true,
    },
    {
      id: "latur-digital-solutions",
      name: "Latur Digital Solutions",
      category: "IT & Services",
      location: "Shivaji Chowk, Latur",
      rating: 4.4,
      reviews: 96,
      image:
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80",
      description: "Digital and technology services for local businesses.",
      verified: true,
    },
  ],
};

export default cityBusinesses;
