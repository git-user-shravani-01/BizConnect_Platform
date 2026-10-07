"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import api from "@/services/api";
import {
  FaCar,
  FaTools,
  FaBoxOpen,
  FaMapMarkerAlt,
  FaStar,
  FaUtensils,
  FaHospital,
  FaGraduationCap,
  FaSpa,
  FaHome,
  FaDesktop,
  FaShoppingCart,
  FaBuilding,
} from "react-icons/fa";

import "./category-detail.css";

/* =========================================================
   CATEGORY CONFIG
   ========================================================= */

const CATEGORY_CONFIG = {
  automobile: {
    name: "Automobile",
    aliases: ["automobile", "automative", "automotive"],
    icon: FaCar,
    description:
      "Explore automobile businesses, vehicle services and automotive products near you.",
    keywords: [
      "automobile",
      "automative",
      "automotive",
      "vehicle",
      "vehicles",
      "garage",
      "mechanic",
      "car",
      "car service",
      "car wash",
      "car washing",
      "car spa",
      "detailing",
      "tyre",
      "tire",
    ],
    images: [
      "/images/businesses/automative/car-service-1.jpg",
      "/images/businesses/automative/car-service-2.jpg",
      "/images/businesses/automative/car-service-3.jpg",
      "/images/businesses/automative/car-service-4.jpg",
      "/images/businesses/automative/car-service-5.jpg",
    ],
    subcategories: [
      {
        name: "Car Service",
        description: "Professional car servicing and maintenance.",
      },
      {
        name: "Car Washing",
        description: "Cleaning, washing and detailing services.",
      },
      {
        name: "Auto Repair",
        description: "Repair and maintenance for vehicles.",
      },
    ],
    businesses: [
      {
        businessName: "Pune Auto Care",
        description:
          "Complete car servicing, repair and maintenance solutions.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.8",
      },
      {
        businessName: "Premium Car Spa",
        description:
          "Professional car washing, detailing and interior cleaning.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.7",
      },
      {
        businessName: "City Motors Service",
        description:
          "Reliable automobile repair and periodic maintenance services.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.6",
      },
    ],
    services: [
      {
        serviceName: "Premium Car Washing",
        description: "Exterior wash and complete vehicle cleaning.",
        price: 699,
      },
      {
        serviceName: "Full Car Detailing",
        description: "Interior and exterior detailing package.",
        price: 1499,
      },
      {
        serviceName: "Vehicle Servicing",
        description: "Periodic maintenance and inspection.",
        price: 1999,
      },
    ],
    products: [
      {
        productName: "Car Cleaning Kit",
        description: "Complete cleaning kit for everyday car care.",
        price: 799,
      },
      {
        productName: "Premium Car Shampoo",
        description: "Professional-grade car cleaning shampoo.",
        price: 499,
      },
      {
        productName: "Microfiber Cleaning Set",
        description: "Soft microfiber cloth set for vehicle care.",
        price: 299,
      },
    ],
  },

  restaurant: {
    name: "Restaurant",
    aliases: ["restaurant", "restaurants", "food", "dining"],
    icon: FaUtensils,
    description:
      "Discover restaurants, dining services and popular food products around you.",
    keywords: [
      "restaurant",
      "restaurants",
      "food",
      "cafe",
      "dining",
      "dhaba",
      "kitchen",
      "pizza",
      "burger",
    ],
    images: [
      "/images/businesses/restaurants/restaurant-1.jpg",
      "/images/businesses/restaurants/restaurant-2.webp",
      "/images/businesses/restaurants/restaurant-3.jpg",
      "/images/businesses/restaurants/restaurant-4.jpg",
      "/images/businesses/restaurants/restaurant-5.jpg",
    ],
    subcategories: [
      {
        name: "Fast Food",
        description: "Quick bites, burgers, pizza and snacks.",
      },
      {
        name: "Family Restaurants",
        description: "Comfortable dining for families and groups.",
      },
      {
        name: "Cafes",
        description: "Coffee, beverages and casual dining.",
      },
    ],
    businesses: [
      {
        businessName: "Urban Spice Restaurant",
        description:
          "Multi-cuisine restaurant serving fresh meals and beverages.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.7",
      },
      {
        businessName: "The Food Corner",
        description:
          "Popular destination for snacks, fast food and family dining.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.6",
      },
      {
        businessName: "Royal Taste Kitchen",
        description: "Delicious Indian dishes prepared with fresh ingredients.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.8",
      },
    ],
    services: [
      {
        serviceName: "Home Food Delivery",
        description: "Fresh meals delivered directly to your doorstep.",
        price: 299,
      },
      {
        serviceName: "Party Catering",
        description: "Food catering for birthdays and private events.",
        price: 2499,
      },
      {
        serviceName: "Table Reservation",
        description: "Reserve your preferred dining table.",
        price: 0,
      },
    ],
    products: [
      {
        productName: "Veg Meal Combo",
        description: "Complete vegetarian meal combo.",
        price: 249,
      },
      {
        productName: "Family Pizza",
        description: "Large freshly prepared pizza.",
        price: 499,
      },
      {
        productName: "Special Thali",
        description: "Traditional Indian thali with multiple dishes.",
        price: 299,
      },
    ],
  },

  hospital: {
    name: "Hospital",
    aliases: ["hospital", "hospitals", "healthcare", "medical"],
    icon: FaHospital,
    description:
      "Find hospitals, healthcare services and essential medical products.",
    keywords: [
      "hospital",
      "hospitals",
      "health",
      "healthcare",
      "medical",
      "clinic",
      "doctor",
      "patient",
    ],
    images: [
      "/images/businesses/hospitals/hospital-1.jpg",
      "/images/businesses/hospitals/hospital-2.jpg",
      "/images/businesses/hospitals/hospital-3.jpg",
      "/images/businesses/hospitals/hospital-4.jpg",
      "/images/businesses/hospitals/hospital-5.jpg",
    ],
    subcategories: [
      {
        name: "General Hospital",
        description: "General healthcare and medical facilities.",
      },
      {
        name: "Speciality Care",
        description: "Specialized medical treatment and consultation.",
      },
      {
        name: "Emergency Care",
        description: "Emergency and urgent medical assistance.",
      },
    ],
    businesses: [
      {
        businessName: "CityCare Hospital",
        description:
          "Modern healthcare facility with multiple medical departments.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.7",
      },
      {
        businessName: "LifeLine Medical Centre",
        description: "Comprehensive healthcare and specialist consultation.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.6",
      },
      {
        businessName: "Prime Health Hospital",
        description: "Patient-focused hospital with modern medical facilities.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.8",
      },
    ],
    services: [
      {
        serviceName: "General Consultation",
        description: "Doctor consultation for common health concerns.",
        price: 500,
      },
      {
        serviceName: "Health Checkup",
        description: "Basic preventive health checkup package.",
        price: 999,
      },
      {
        serviceName: "Diagnostic Services",
        description: "Laboratory and diagnostic testing services.",
        price: 799,
      },
    ],
    products: [
      {
        productName: "Digital Thermometer",
        description: "Digital thermometer for temperature monitoring.",
        price: 299,
      },
      {
        productName: "First Aid Kit",
        description: "Essential first aid supplies for home use.",
        price: 599,
      },
      {
        productName: "Blood Pressure Monitor",
        description: "Digital blood pressure monitoring device.",
        price: 1499,
      },
    ],
  },

  education: {
    name: "Education",
    aliases: ["education", "educational", "institute", "classes"],
    icon: FaGraduationCap,
    description:
      "Explore schools, colleges, coaching institutes and learning services.",
    keywords: [
      "education",
      "school",
      "college",
      "institute",
      "classes",
      "academy",
      "coaching",
      "training",
      "learning",
    ],
    images: [
      "/images/businesses/education/education-1.jpg",
      "/images/businesses/education/education-2.jpg",
      "/images/businesses/education/education-3.jpg",
      "/images/businesses/education/education-4.jpg",
      "/images/businesses/education/education-5.jpg",
    ],
    subcategories: [
      {
        name: "Schools",
        description: "Schools and academic institutions.",
      },
      {
        name: "Coaching Classes",
        description: "Academic and competitive exam preparation.",
      },
      {
        name: "Skill Training",
        description: "Professional and technical learning programs.",
      },
    ],
    businesses: [
      {
        businessName: "Bright Future Academy",
        description: "Academic coaching and learning programs for students.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.8",
      },
      {
        businessName: "Knowledge Point Institute",
        description: "Professional coaching and skill development programs.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.7",
      },
      {
        businessName: "NextGen Learning Centre",
        description:
          "Modern learning environment for students and professionals.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.6",
      },
    ],
    services: [
      {
        serviceName: "Competitive Exam Coaching",
        description: "Structured preparation for competitive examinations.",
        price: 4999,
      },
      {
        serviceName: "Computer Training",
        description: "Practical computer and programming courses.",
        price: 2999,
      },
      {
        serviceName: "Personal Tuition",
        description: "One-to-one academic tutoring.",
        price: 999,
      },
    ],
    products: [
      {
        productName: "Programming Course",
        description: "Beginner-friendly programming learning package.",
        price: 1499,
      },
      {
        productName: "Study Planner",
        description: "Daily planner designed for students.",
        price: 199,
      },
      {
        productName: "Exam Preparation Kit",
        description: "Study materials and practice resources.",
        price: 599,
      },
    ],
  },

  beauty: {
    name: "Beauty",
    aliases: ["beauty", "salon", "salons", "spa", "hair"],
    icon: FaSpa,
    description:
      "Discover salons, spas, beauty services and personal care products.",
    keywords: [
      "beauty",
      "salon",
      "salons",
      "spa",
      "hair",
      "makeup",
      "facial",
      "nail",
    ],
    images: [
      "/images/businesses/salons/salon-1.jpg",
      "/images/businesses/salons/salon-2.jpg",
      "/images/businesses/salons/salon-3.jpg",
      "/images/businesses/salons/salon-4.jpg",
      "/images/businesses/salons/salon-5.jpg",
    ],
    subcategories: [
      {
        name: "Hair Salon",
        description: "Haircuts, styling and professional hair care.",
      },
      {
        name: "Spa",
        description: "Relaxing spa and wellness treatments.",
      },
      {
        name: "Makeup",
        description: "Professional makeup and beauty services.",
      },
    ],
    businesses: [
      {
        businessName: "Glow Beauty Studio",
        description: "Professional beauty, hair and styling services.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.8",
      },
      {
        businessName: "Elegant Salon",
        description: "Modern salon offering hair, skincare and styling.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.7",
      },
      {
        businessName: "Bliss Spa & Beauty",
        description: "Relaxation, spa and premium beauty treatments.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.6",
      },
    ],
    services: [
      {
        serviceName: "Hair Styling",
        description: "Professional haircut and styling service.",
        price: 599,
      },
      {
        serviceName: "Facial Treatment",
        description: "Professional skincare and facial treatment.",
        price: 999,
      },
      {
        serviceName: "Spa Session",
        description: "Relaxing wellness and spa session.",
        price: 1499,
      },
    ],
    products: [
      {
        productName: "Hair Care Kit",
        description: "Everyday hair care essentials.",
        price: 799,
      },
      {
        productName: "Skin Care Combo",
        description: "Daily skincare essentials.",
        price: 999,
      },
      {
        productName: "Salon Hair Serum",
        description: "Professional hair styling serum.",
        price: 499,
      },
    ],
  },

  construction: {
    name: "Construction",
    aliases: ["construction", "builders", "building", "contractor"],
    icon: FaTools,
    description:
      "Find construction companies, contractors, renovation services and building solutions.",
    keywords: [
      "construction",
      "builder",
      "building",
      "contractor",
      "renovation",
      "interior",
      "civil",
      "home improvement",
    ],
    images: [
      "/images/businesses/home-services/homeServices-1.jpg",
      "/images/businesses/home-services/homeServices-2.jpg",
      "/images/businesses/home-services/homeServices-3.jpg",
      "/images/businesses/home-services/homeServices-4.jpg",
      "/images/businesses/home-services/homeServices-5.jpg",
    ],
    subcategories: [
      {
        name: "Building Contractors",
        description: "Residential and commercial construction.",
      },
      {
        name: "Renovation",
        description: "Home and office renovation services.",
      },
      {
        name: "Interior Work",
        description: "Interior design and execution services.",
      },
    ],
    businesses: [
      {
        businessName: "BuildRight Constructions",
        description: "Residential and commercial construction solutions.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.7",
      },
      {
        businessName: "PrimeBuild Contractors",
        description: "Building construction and renovation specialists.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.6",
      },
      {
        businessName: "Urban Structure Works",
        description: "Modern construction and property improvement services.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.8",
      },
    ],
    services: [
      {
        serviceName: "Home Renovation",
        description: "Complete renovation for residential properties.",
        price: 25000,
      },
      {
        serviceName: "Interior Work",
        description: "Professional interior design and execution.",
        price: 15000,
      },
      {
        serviceName: "Civil Construction",
        description: "Civil construction and structural work.",
        price: 50000,
      },
    ],
    products: [
      {
        productName: "Construction Tool Kit",
        description: "Essential tools for construction work.",
        price: 2499,
      },
      {
        productName: "Safety Equipment Set",
        description: "Basic construction safety equipment.",
        price: 1499,
      },
      {
        productName: "Professional Drill",
        description: "Heavy-duty drill for building projects.",
        price: 3999,
      },
    ],
  },

  electronics: {
    name: "Electronics",
    aliases: ["electronics", "electronic", "gadgets", "technology"],
    icon: FaDesktop,
    description:
      "Explore electronics stores, technology services and useful electronic products.",
    keywords: [
      "electronics",
      "electronic",
      "laptop",
      "computer",
      "mobile",
      "gadget",
      "technology",
      "tv",
      "device",
    ],
    images: [
      "/images/businesses/shopping/shopping-1.jpg",
      "/images/businesses/shopping/shopping-2.jpg",
      "/images/businesses/shopping/shopping-3.jpg",
      "/images/businesses/shopping/shopping-4.jpg",
      "/images/businesses/shopping/shopping-5.jpg",
    ],
    subcategories: [
      {
        name: "Computers",
        description: "Laptops, desktops and computer accessories.",
      },
      {
        name: "Mobile & Gadgets",
        description: "Smartphones and everyday technology.",
      },
      {
        name: "Home Electronics",
        description: "TVs, appliances and electronic devices.",
      },
    ],
    businesses: [
      {
        businessName: "TechZone Electronics",
        description: "Electronics, computers and technology accessories.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.7",
      },
      {
        businessName: "Digital World Store",
        description: "Latest gadgets, accessories and electronic devices.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.6",
      },
      {
        businessName: "SmartTech Solutions",
        description: "Electronics sales, support and technology solutions.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.8",
      },
    ],
    services: [
      {
        serviceName: "Laptop Repair",
        description: "Professional laptop diagnosis and repair.",
        price: 499,
      },
      {
        serviceName: "Mobile Repair",
        description: "Smartphone repair and maintenance service.",
        price: 399,
      },
      {
        serviceName: "Computer Setup",
        description: "Computer installation and setup assistance.",
        price: 799,
      },
    ],
    products: [
      {
        productName: "Wireless Keyboard",
        description: "Compact wireless keyboard for everyday use.",
        price: 899,
      },
      {
        productName: "Bluetooth Speaker",
        description: "Portable speaker with wireless connectivity.",
        price: 1499,
      },
      {
        productName: "USB-C Hub",
        description: "Multi-port USB-C connectivity hub.",
        price: 999,
      },
    ],
  },

  "home-services": {
    name: "Home Services",
    aliases: [
      "home services",
      "home service",
      "homeservices",
      "house services",
    ],
    icon: FaHome,
    description:
      "Find trusted professionals for cleaning, repairs, maintenance and home improvement.",
    keywords: [
      "home services",
      "home service",
      "cleaning",
      "plumber",
      "electrician",
      "painter",
      "repair",
      "house",
    ],
    images: [
      "/images/businesses/home-services/homeServices-6.avif",
      "/images/businesses/home-services/homeServices-7.jpeg",
      "/images/businesses/home-services/homeServices-8.webp",
      "/images/businesses/home-services/homeServices-9.jpg",
      "/images/businesses/home-services/homeServices-10.jpg",
    ],
    subcategories: [
      {
        name: "Cleaning",
        description: "Professional home and office cleaning.",
      },
      {
        name: "Electrician",
        description: "Electrical repair and installation.",
      },
      {
        name: "Plumbing",
        description: "Plumbing repair and maintenance services.",
      },
    ],
    businesses: [
      {
        businessName: "HomeCare Experts",
        description: "Reliable cleaning, repair and maintenance services.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.8",
      },
      {
        businessName: "QuickFix Home Services",
        description: "On-demand home repairs and maintenance solutions.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.7",
      },
      {
        businessName: "Urban Home Care",
        description: "Professional household maintenance services.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.6",
      },
    ],
    services: [
      {
        serviceName: "Home Deep Cleaning",
        description: "Complete professional home cleaning.",
        price: 1499,
      },
      {
        serviceName: "Electrician Visit",
        description: "Electrical inspection and repair.",
        price: 399,
      },
      {
        serviceName: "Plumbing Service",
        description: "Professional plumbing repair service.",
        price: 499,
      },
    ],
    products: [
      {
        productName: "Home Cleaning Kit",
        description: "Essential cleaning products for home use.",
        price: 699,
      },
      {
        productName: "LED Bulb Pack",
        description: "Energy-efficient LED bulbs.",
        price: 499,
      },
      {
        productName: "Home Tool Kit",
        description: "Useful tools for everyday home repairs.",
        price: 999,
      },
    ],
  },

  grocery: {
    name: "Grocery",
    aliases: ["grocery", "groceries", "supermarket", "grocery store"],
    icon: FaShoppingCart,
    description:
      "Discover grocery stores, daily essentials, fresh foods and household products.",
    keywords: [
      "grocery",
      "groceries",
      "supermarket",
      "food",
      "vegetables",
      "fruits",
      "milk",
      "daily needs",
    ],
    images: [
      "/images/businesses/grocery/grocery-1.jpg",
      "/images/businesses/grocery/grocery-2.jpg",
      "/images/businesses/grocery/grocery-3.jpg",
      "/images/businesses/grocery/grocery-4.jpg",
      "/images/businesses/grocery/grocery-5.jpg",
    ],
    subcategories: [
      {
        name: "Supermarkets",
        description: "Daily grocery and household shopping.",
      },
      {
        name: "Fresh Produce",
        description: "Fresh fruits and vegetables.",
      },
      {
        name: "Daily Essentials",
        description: "Everyday household requirements.",
      },
    ],
    businesses: [
      {
        businessName: "FreshMart Grocery",
        description: "Fresh groceries and household essentials.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.7",
      },
      {
        businessName: "Daily Needs Supermarket",
        description: "One-stop store for everyday grocery shopping.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.6",
      },
      {
        businessName: "Green Basket Store",
        description: "Fresh produce, groceries and household products.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.8",
      },
    ],
    services: [
      {
        serviceName: "Home Grocery Delivery",
        description: "Convenient grocery delivery to your home.",
        price: 49,
      },
      {
        serviceName: "Monthly Grocery Pack",
        description: "Customized monthly grocery package.",
        price: 2499,
      },
      {
        serviceName: "Fresh Produce Delivery",
        description: "Fresh fruits and vegetables delivered home.",
        price: 99,
      },
    ],
    products: [
      {
        productName: "Monthly Grocery Pack",
        description: "Essential groceries for everyday cooking.",
        price: 1999,
      },
      {
        productName: "Fresh Fruit Basket",
        description: "Selection of fresh seasonal fruits.",
        price: 499,
      },
      {
        productName: "Household Essentials Pack",
        description: "Useful daily household products.",
        price: 799,
      },
    ],
  },

  "real-estate": {
    name: "Real Estate",
    aliases: ["real estate", "real-estate", "property", "properties", "estate"],
    icon: FaBuilding,
    description:
      "Explore property dealers, real estate services, homes and commercial spaces.",
    keywords: [
      "real estate",
      "property",
      "properties",
      "apartment",
      "flat",
      "villa",
      "commercial",
      "builder",
      "rent",
    ],
    images: [
      "/images/businesses/hotels/hotel-1.jpg",
      "/images/businesses/hotels/hotel-2.jpg",
      "/images/businesses/hotels/hotel-3.jpg",
      "/images/businesses/hotels/hotel-4.jpg",
      "/images/businesses/hotels/hotel-5.jpg",
    ],
    subcategories: [
      {
        name: "Residential Property",
        description: "Apartments, houses and residential properties.",
      },
      {
        name: "Commercial Property",
        description: "Offices, shops and commercial spaces.",
      },
      {
        name: "Property Dealers",
        description: "Property buying, selling and rental assistance.",
      },
    ],
    businesses: [
      {
        businessName: "Prime Property Advisors",
        description: "Residential and commercial property consulting.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.7",
      },
      {
        businessName: "UrbanSpace Realty",
        description: "Property buying, selling and rental assistance.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.6",
      },
      {
        businessName: "GreenView Properties",
        description: "Residential property solutions across Pune.",
        city: "Pune",
        state: "Maharashtra",
        rating: "4.8",
      },
    ],
    services: [
      {
        serviceName: "Property Consultation",
        description: "Professional property buying consultation.",
        price: 999,
      },
      {
        serviceName: "Property Valuation",
        description: "Property valuation and market assessment.",
        price: 1499,
      },
      {
        serviceName: "Rental Assistance",
        description: "Assistance with finding rental properties.",
        price: 999,
      },
    ],
    products: [
      {
        productName: "Property Listing Package",
        description: "Promote your property to local customers.",
        price: 999,
      },
      {
        productName: "Premium Property Promotion",
        description: "Featured property promotion package.",
        price: 1999,
      },
      {
        productName: "Property Documentation Kit",
        description: "Organized property documentation resources.",
        price: 499,
      },
    ],
  },
};

/* =========================================================
   HELPERS
   ========================================================= */

const normalize = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const getArray = (response) => {
  const data = response?.data;

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.items)) return data.items;

  return [];
};

const getCategoryValues = (item) => {
  const values = [];

  const addValue = (value) => {
    if (!value) return;

    if (typeof value === "object") {
      values.push(value._id, value.id, value.slug, value.name);
    } else {
      values.push(value);
    }
  };

  addValue(item?.category);
  addValue(item?.subCategory);
  addValue(item?.subcategory);
  addValue(item?.parentCategory);

  return values.filter(Boolean);
};

const getItemText = (item) =>
  normalize(
    [
      item?.businessName,
      item?.serviceName,
      item?.productName,
      item?.name,
      item?.description,
      item?.category,
      item?.subCategory,
      item?.subcategory,
    ]
      .filter(Boolean)
      .join(" "),
  );

const findConfig = (slug) => {
  const normalizedSlug = normalize(slug);

  return (
    Object.values(CATEGORY_CONFIG).find((config) =>
      config.aliases.some((alias) => normalize(alias) === normalizedSlug),
    ) || CATEGORY_CONFIG.automobile
  );
};

const getImage = (item, index, images) => {
  const image =
    item?.coverImage ||
    item?.banner ||
    item?.image ||
    item?.logo ||
    item?.images?.[0];

  if (
    typeof image === "string" &&
    (image.startsWith("http://") ||
      image.startsWith("https://") ||
      image.startsWith("/"))
  ) {
    return image;
  }

  return images[index % images.length];
};

const mergeWithFallbacks = (backendItems, fallbackItems, getName) => {
  const result = [...backendItems];

  const existingNames = new Set(
    backendItems.map((item) => normalize(getName(item))).filter(Boolean),
  );

  fallbackItems.forEach((item) => {
    const name = normalize(getName(item));

    if (!name || !existingNames.has(name)) {
      result.push(item);
      existingNames.add(name);
    }
  });

  return result.slice(0, 6);
};

/* =========================================================
   PAGE
   ========================================================= */

export default function CategoryPage() {
  const params = useParams();
  const slug = decodeURIComponent(params?.id || "");

  const config = findConfig(slug);
  const Icon = config.icon;

  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [subcategories, setSubcategories] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);

        const [
          categoriesResponse,
          businessesResponse,
          servicesResponse,
          productsResponse,
        ] = await Promise.all([
          api.get("/categories"),
          api.get("/businesses"),
          api.get("/services"),
          api.get("/products"),
        ]);

        const categories = getArray(categoriesResponse);
        const allBusinesses = getArray(businessesResponse);
        const allServices = getArray(servicesResponse);
        const allProducts = getArray(productsResponse);

        const routeName = normalize(slug);

        const selectedCategory = categories.find((item) => {
          const values = [item?._id, item?.id, item?.slug, item?.name]
            .filter(Boolean)
            .map(normalize);

          return (
            values.includes(routeName) ||
            values.some((value) =>
              config.aliases.map(normalize).includes(value),
            )
          );
        });

        setCategory(
          selectedCategory || {
            name: config.name,
          },
        );

        const categoryIds = new Set(
          [selectedCategory?._id, selectedCategory?.id]
            .filter(Boolean)
            .map(String),
        );

        const categoryNames = new Set(
          [
            selectedCategory?.name,
            selectedCategory?.slug,
            ...config.aliases,
            config.name,
          ]
            .filter(Boolean)
            .map(normalize),
        );

        const matchesCategory = (item) => {
          const values = getCategoryValues(item);

          const directMatch = values.some((value) => {
            const valueString = String(value);

            return (
              categoryIds.has(valueString) ||
              categoryNames.has(normalize(valueString))
            );
          });

          if (directMatch) return true;

          const text = getItemText(item);

          return config.keywords.some((keyword) =>
            text.includes(normalize(keyword)),
          );
        };

        const matchedBusinesses = allBusinesses.filter(matchesCategory);

        const matchedServices = allServices.filter(matchesCategory);

        const matchedProducts = allProducts.filter(matchesCategory);

        setBusinesses(
          mergeWithFallbacks(
            matchedBusinesses,
            config.businesses,
            (item) => item?.businessName || item?.name,
          ),
        );

        setServices(
          mergeWithFallbacks(
            matchedServices,
            config.services,
            (item) => item?.serviceName || item?.name,
          ),
        );

        setProducts(
          mergeWithFallbacks(
            matchedProducts,
            config.products,
            (item) => item?.productName || item?.name,
          ),
        );

        let backendSubcategories = [];

        if (selectedCategory) {
          const selectedId = String(
            selectedCategory._id || selectedCategory.id || "",
          );

          backendSubcategories = categories.filter((item) => {
            const parent = String(
              item?.parentCategory || item?.parent?._id || item?.parent || "",
            );

            return item?.type === "Subcategory" && parent === selectedId;
          });
        }

        setSubcategories(
          backendSubcategories.length
            ? backendSubcategories
            : config.subcategories,
        );
      } catch (error) {
        console.error("Failed to load category:", error);

        setCategory({
          name: config.name,
        });

        setBusinesses(config.businesses);
        setServices(config.services);
        setProducts(config.products);
        setSubcategories(config.subcategories);
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      loadData();
    }
  }, [slug, config]);

  if (loading) {
    return (
      <main className="category-detail-page">
        <section className="category-hero">
          <div className="category-hero-inner">
            <h1>Loading category...</h1>
            <p>Finding businesses, services and products.</p>
          </div>
        </section>
      </main>
    );
  }

  const categoryName = category?.name || config.name;

  return (
    <main className="category-detail-page">
      {/* =====================================================
          HERO
          ===================================================== */}

      <section className="category-hero">
        <div className="category-hero-inner">
          <button
            type="button"
            className="category-back-link"
            onClick={() => window.history.back()}
          >
            ← Back
          </button>

          <div className="category-hero-content">
            <div className="category-icon-large">
              <Icon />
            </div>

            <div>
              <p className="category-eyebrow">Explore Local Businesses</p>

              <h1>{categoryName}</h1>

              <p>{config.description}</p>
            </div>
          </div>

          <div className="category-stats">
            <div>
              <strong>{businesses.length}</strong>
              <span>Businesses</span>
            </div>

            <div>
              <strong>{services.length}</strong>
              <span>Services</span>
            </div>

            <div>
              <strong>{products.length}</strong>
              <span>Products</span>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================
          CONTENT
          ===================================================== */}

      <section className="category-content">
        {/* SUBCATEGORIES */}

        {subcategories.length > 0 && (
          <section className="category-section">
            <div className="category-section-header">
              <div>
                <p>Explore</p>
                <h2>Subcategories</h2>
              </div>
            </div>

            <div className="subcategory-grid">
              {subcategories.map((item, index) => (
                <div
                  className="subcategory-card"
                  key={item._id || item.id || index}
                >
                  <FaTools />

                  <h3>{item.name}</h3>

                  {item.description && <p>{item.description}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* BUSINESSES */}

        <section className="category-section">
          <div className="category-section-header">
            <div>
              <p>Discover</p>

              <h2>{categoryName} Businesses</h2>
            </div>

            <span>{businesses.length} businesses</span>
          </div>

          {businesses.length > 0 ? (
            <div className="business-grid">
              {businesses.map((business, index) => {
                const fallbackImage =
                  config.images[index % config.images.length];

                return (
                  <article
                    className="business-card"
                    key={
                      business._id ||
                      business.id ||
                      `${business.businessName}-${index}`
                    }
                  >
                    <div className="business-image">
                      <img
                        src={getImage(business, index, config.images)}
                        alt={
                          business.businessName ||
                          business.name ||
                          `${categoryName} business`
                        }
                        onError={(event) => {
                          event.currentTarget.src = fallbackImage;
                        }}
                      />
                    </div>

                    <div className="business-info">
                      <h3>
                        {business.businessName ||
                          business.name ||
                          `${categoryName} Business`}
                      </h3>

                      <div className="business-rating">
                        <FaStar />

                        <span>{business.rating || "New"}</span>
                      </div>

                      <p>
                        {business.description ||
                          `Professional ${categoryName.toLowerCase()} business and services.`}
                      </p>

                      {(business.city ||
                        business.state ||
                        business.address ||
                        business.addressLine1) && (
                        <div className="business-location">
                          <FaMapMarkerAlt />

                          <span>
                            {[
                              business.address,
                              business.addressLine1,
                              business.city,
                              business.state,
                            ]
                              .filter(Boolean)
                              .join(", ")}
                          </span>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="category-empty">
              <Icon />

              <h3>No {categoryName.toLowerCase()} businesses found</h3>
            </div>
          )}
        </section>

        {/* SERVICES */}

        <section className="category-section">
          <div className="category-section-header">
            <div>
              <p>What you need</p>

              <h2>{categoryName} Services</h2>
            </div>

            <span>{services.length} services</span>
          </div>

          {services.length > 0 ? (
            <div className="service-grid">
              {services.map((service, index) => {
                const fallbackImage =
                  config.images[(index + 1) % config.images.length];

                return (
                  <article
                    className="service-card"
                    key={
                      service._id ||
                      service.id ||
                      `${service.serviceName}-${index}`
                    }
                  >
                    <img
                      src={getImage(service, index + 1, config.images)}
                      alt={
                        service.serviceName ||
                        service.name ||
                        `${categoryName} service`
                      }
                      onError={(event) => {
                        event.currentTarget.src = fallbackImage;
                      }}
                    />

                    <div>
                      <h3>
                        {service.serviceName ||
                          service.name ||
                          `${categoryName} Service`}
                      </h3>

                      <p>
                        {service.description ||
                          `Professional ${categoryName.toLowerCase()} service.`}
                      </p>

                      {service.price !== undefined &&
                        service.price !== null && (
                          <strong>INR {service.price}</strong>
                        )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="category-empty">
              <FaTools />

              <h3>No {categoryName.toLowerCase()} services found</h3>
            </div>
          )}
        </section>

        {/* PRODUCTS */}

        <section className="category-section">
          <div className="category-section-header">
            <div>
              <p>Shop</p>

              <h2>{categoryName} Products</h2>
            </div>

            <span>{products.length} products</span>
          </div>

          {products.length > 0 ? (
            <div className="product-grid">
              {products.map((product, index) => {
                const fallbackImage =
                  config.images[(index + 2) % config.images.length];

                return (
                  <article
                    className="product-card"
                    key={
                      product._id ||
                      product.id ||
                      `${product.productName}-${index}`
                    }
                  >
                    <img
                      src={getImage(product, index + 2, config.images)}
                      alt={
                        product.productName ||
                        product.name ||
                        `${categoryName} product`
                      }
                      onError={(event) => {
                        event.currentTarget.src = fallbackImage;
                      }}
                    />

                    <div>
                      <h3>
                        {product.productName ||
                          product.name ||
                          `${categoryName} Product`}
                      </h3>

                      <p>
                        {product.description ||
                          `${categoryName} product available on BizConnect.`}
                      </p>

                      {product.price !== undefined &&
                        product.price !== null && (
                          <strong>INR {product.price}</strong>
                        )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="category-empty">
              <FaBoxOpen />

              <h3>No {categoryName.toLowerCase()} products found</h3>
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
