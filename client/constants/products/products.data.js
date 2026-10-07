const products = [
  {
    slug: "engine-oil",
    name: "Engine Oil",
    category: "Automotive",
    price: 1249,
    rating: 4.7,
    reviews: 328,
    sold: "3.2K",
    image:
      "https://images.unsplash.com/photo-1635784064036-2d3b4c5c9a0b?auto=format&fit=crop&w=1000&q=80",

    shortDescription:
      "High-quality engine oil designed for smooth engine performance and protection.",

    description:
      "Engine Oil helps lubricate engine components, reduce friction and support reliable engine performance. It is suitable for regular vehicle maintenance and helps protect important engine components from wear.",

    specifications: {
      "Product Type": "Engine Oil",
      "Viscosity": "5W-30",
      "Application": "Passenger Cars",
      "Fuel Type": "Petrol & Diesel",
      "Quantity": "4 Litres",
      "Suitable For": "Car Engines",
      "Condition": "New",
    },

    features: [
      "Improves engine lubrication",
      "Helps reduce engine friction",
      "Supports smoother engine operation",
      "Designed for regular vehicle maintenance",
    ],

    relatedProducts: [
      "car-tyre",
      "car-perfume",
      "car-dashboard-polish",
    ],
  },

  {
    slug: "car-tyre",
    name: "Car Tyre",
    category: "Automotive",
    price: 4999,
    rating: 4.6,
    reviews: 412,
    sold: "3.2K",
    image:
      "https://images.unsplash.com/photo-1578844251758-2f71da64c5a5?auto=format&fit=crop&w=1000&q=80",

    shortDescription:
      "Durable car tyre designed for dependable road grip and everyday driving.",

    description:
      "This car tyre is designed for daily driving with emphasis on road grip, stability and durability. It is suitable for replacement requirements across compatible passenger vehicles.",

    specifications: {
      "Product Type": "Car Tyre",
      "Tyre Type": "Tubeless",
      "Application": "Passenger Cars",
      "Construction": "Radial",
      "Condition": "New",
      "Warranty": "Manufacturer Warranty",
    },

    features: [
      "Good road grip",
      "Stable handling",
      "Durable construction",
      "Suitable for everyday driving",
    ],

    relatedProducts: [
      "engine-oil",
      "car-perfume",
      "car-dashboard-polish",
    ],
  },

  {
    slug: "smart-watch",
    name: "Smart Watch",
    category: "Electronics",
    price: 2799,
    rating: 4.5,
    reviews: 286,
    sold: "3.2K",
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80",

    shortDescription:
      "Smart watch with a modern design and useful everyday features.",

    description:
      "A modern smart watch designed for everyday use. It combines a compact display with smart features suitable for notifications, activity tracking and daily convenience.",

    specifications: {
      "Product Type": "Smart Watch",
      "Display": "Touch Display",
      "Connectivity": "Bluetooth",
      "Compatibility": "Android & iOS",
      "Usage": "Everyday",
      "Condition": "New",
    },

    features: [
      "Touch display",
      "Bluetooth connectivity",
      "Activity tracking",
      "Modern lightweight design",
    ],

    relatedProducts: [
      "wireless-earbuds",
    ],
  },

  {
    slug: "wireless-earbuds",
    name: "Wireless Earbuds",
    category: "Electronics",
    price: 1299,
    rating: 4.4,
    reviews: 521,
    sold: "3.2K",
    image:
      "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=1000&q=80",

    shortDescription:
      "Compact wireless earbuds designed for everyday listening.",

    description:
      "Wireless earbuds offering a compact design and convenient Bluetooth connectivity for music, calls and everyday entertainment.",

    specifications: {
      "Product Type": "Wireless Earbuds",
      "Connectivity": "Bluetooth",
      "Charging": "USB Charging Case",
      "Usage": "Music & Calls",
      "Condition": "New",
    },

    features: [
      "Wireless Bluetooth connectivity",
      "Compact charging case",
      "Suitable for music and calls",
      "Portable design",
    ],

    relatedProducts: [
      "smart-watch",
    ],
  },

  {
    slug: "mixer-grinder",
    name: "Mixer Grinder",
    category: "Home Appliances",
    price: 2199,
    rating: 4.5,
    reviews: 198,
    sold: "3.2K",
    image:
      "https://images.unsplash.com/photo-1585515320310-259814833e62?auto=format&fit=crop&w=1000&q=80",

    shortDescription:
      "Compact mixer grinder for everyday kitchen preparation.",

    description:
      "A practical mixer grinder designed for everyday kitchen tasks such as grinding, blending and food preparation.",

    specifications: {
      "Product Type": "Mixer Grinder",
      "Application": "Kitchen",
      "Usage": "Grinding & Blending",
      "Motor": "High-Speed Motor",
      "Condition": "New",
    },

    features: [
      "Compact kitchen design",
      "Suitable for everyday use",
      "Grinding and blending functions",
      "Easy-to-use controls",
    ],

    relatedProducts: [
      "wall-paint-20l",
    ],
  },

  {
    slug: "wall-paint-20l",
    name: "Wall Paint 20L",
    category: "Home Improvement",
    price: 3499,
    rating: 4.6,
    reviews: 167,
    sold: "3.2K",
    image:
      "https://images.unsplash.com/photo-1562259949-6a6c2c8e2a8b?auto=format&fit=crop&w=1000&q=80",

    shortDescription:
      "20 litre wall paint suitable for residential interior applications.",

    description:
      "Wall paint designed for interior surfaces, providing a practical finish for residential painting and renovation projects.",

    specifications: {
      "Product Type": "Interior Wall Paint",
      "Quantity": "20 Litres",
      "Application": "Interior Walls",
      "Finish": "Smooth",
      "Condition": "New",
    },

    features: [
      "Suitable for interior walls",
      "Smooth finish",
      "Large 20 litre pack",
      "Useful for home renovation",
    ],

    relatedProducts: [
      "mixer-grinder",
    ],
  },

  {
    slug: "car-perfume",
    name: "Car Perfume",
    category: "Automotive",
    price: 499,
    rating: 4.5,
    reviews: 154,
    sold: "2.1K",
    image:
      "https://images.unsplash.com/photo-1602928321679-560bb453f190?auto=format&fit=crop&w=1000&q=80",

    shortDescription:
      "Car fragrance designed to keep your vehicle interior fresh.",

    description:
      "A compact car fragrance product designed for maintaining a pleasant scent inside vehicle interiors.",

    specifications: {
      "Product Type": "Car Perfume",
      "Application": "Car Interior",
      "Fragrance": "Fresh",
      "Usage": "Vehicle Interior",
      "Condition": "New",
    },

    features: [
      "Fresh fragrance",
      "Compact design",
      "Easy to use",
      "Designed for car interiors",
    ],

    relatedProducts: [
      "engine-oil",
      "car-dashboard-polish",
      "glass-cleaner",
    ],
  },

  {
    slug: "car-dashboard-polish",
    name: "Car Dashboard Polish",
    category: "Automotive",
    price: 399,
    rating: 4.5,
    reviews: 143,
    sold: "1.8K",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80",

    shortDescription:
      "Dashboard care product for cleaning and maintaining vehicle interiors.",

    description:
      "Car dashboard polish designed for cleaning and maintaining interior dashboard surfaces while improving their appearance.",

    specifications: {
      "Product Type": "Dashboard Polish",
      "Application": "Car Interior",
      "Usage": "Dashboard & Interior",
      "Condition": "New",
    },

    features: [
      "Dashboard cleaning",
      "Interior surface care",
      "Easy application",
      "Suitable for regular maintenance",
    ],

    relatedProducts: [
      "car-perfume",
      "glass-cleaner",
      "engine-oil",
    ],
  },

  {
    slug: "glass-cleaner",
    name: "Glass Cleaner",
    category: "Automotive",
    price: 299,
    rating: 4.6,
    reviews: 176,
    sold: "2.4K",
    image:
      "https://images.unsplash.com/photo-1622484212850-eb596d769edc?auto=format&fit=crop&w=1000&q=80",

    shortDescription:
      "Glass cleaning solution for vehicle windows and glass surfaces.",

    description:
      "Glass cleaner designed to help remove dust, fingerprints and everyday dirt from glass surfaces.",

    specifications: {
      "Product Type": "Glass Cleaner",
      "Application": "Vehicle Glass",
      "Usage": "Cleaning",
      "Condition": "New",
    },

    features: [
      "Removes everyday dirt",
      "Suitable for glass surfaces",
      "Easy spray application",
      "Useful for regular cleaning",
    ],

    relatedProducts: [
      "car-dashboard-polish",
      "car-perfume",
    ],
  },
];

export default products;