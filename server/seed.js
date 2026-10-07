const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");

const BUSINESS_ID = "6a627751a93aceb785928f25";
const CATEGORY_ID = "6a5b46f3102476609452b2b3";

const products = [
  {
    productName: "3M Car Shampoo",
    slug: "3m-car-shampoo",
    category: CATEGORY_ID,
    business: BUSINESS_ID,
    description: "Premium car shampoo for deep and safe vehicle cleaning.",
    price: 499,
    originalPrice: 699,
    discount: 29,
    rating: 4.6,
    reviews: 342,
    stock: 40,
    brand: "3M",
    images: [
      "/images/products/car-shampoo/main.png",
      "/images/products/car-shampoo/img2.jpg",
      "/images/products/car-shampoo/img3.jpg",
      "/images/products/car-shampoo/img4.jpg",
    ],
    featured: true,
    status: true,
  },

  {
    productName: "Car Tyre Polish",
    slug: "car-tyre-polish",
    category: CATEGORY_ID,
    business: BUSINESS_ID,
    description: "Premium tyre care product for a clean glossy finish.",
    price: 399,
    originalPrice: 449,
    discount: 11,
    rating: 4.4,
    reviews: 88,
    stock: 35,
    brand: "BizConnect Auto",
    images: ["/images/products/car-tyre.jpg"],
    status: true,
  },

  {
    productName: "Premium Engine Oil",
    slug: "premium-engine-oil",
    category: CATEGORY_ID,
    business: BUSINESS_ID,
    description: "High quality engine oil for smooth vehicle performance.",
    price: 699,
    originalPrice: 799,
    discount: 13,
    rating: 4.7,
    reviews: 156,
    stock: 50,
    brand: "AutoCare",
    images: ["/images/products/engine-oil.jpg"],
    status: true,
  },

  {
    productName: "Car Vacuum Cleaner",
    slug: "car-vacuum-cleaner",
    category: CATEGORY_ID,
    business: BUSINESS_ID,
    description: "Compact vacuum cleaner for keeping your car interior clean.",
    price: 899,
    originalPrice: 999,
    discount: 10,
    rating: 4.5,
    reviews: 124,
    stock: 25,
    brand: "AutoClean",
    images: ["/images/products/vacuum.jpg"],
    status: true,
  },

  {
    productName: "Wireless Earbuds",
    slug: "wireless-earbuds",
    category: CATEGORY_ID,
    business: BUSINESS_ID,
    description: "Wireless earbuds with clear sound and comfortable fit.",
    price: 1299,
    originalPrice: 1599,
    discount: 19,
    rating: 4.3,
    reviews: 210,
    stock: 60,
    brand: "TechNova",
    images: ["/images/products/wireless-earbuds.jpg"],
    status: true,
  },

  {
    productName: "Smart Watch",
    slug: "smart-watch",
    category: CATEGORY_ID,
    business: BUSINESS_ID,
    description: "Smart watch with fitness and activity tracking features.",
    price: 1999,
    originalPrice: 2499,
    discount: 20,
    rating: 4.5,
    reviews: 180,
    stock: 35,
    brand: "TechNova",
    images: ["/images/products/smart-watch.jpg"],
    status: true,
  },

  {
    productName: "Laptop",
    slug: "laptop",
    category: CATEGORY_ID,
    business: BUSINESS_ID,
    description: "Powerful laptop suitable for study and professional work.",
    price: 54999,
    originalPrice: 59999,
    discount: 8,
    rating: 4.6,
    reviews: 95,
    stock: 15,
    brand: "TechNova",
    images: ["/images/products/laptop.jpg"],
    featured: true,
    status: true,
  },

  {
    productName: "Mixer Grinder",
    slug: "mixer-grinder",
    category: CATEGORY_ID,
    business: BUSINESS_ID,
    description: "Powerful mixer grinder for everyday kitchen use.",
    price: 2499,
    originalPrice: 2999,
    discount: 17,
    rating: 4.4,
    reviews: 132,
    stock: 30,
    brand: "HomePlus",
    images: ["/images/products/mixer-grinder.jpg"],
    status: true,
  },

  {
    productName: "Protein Supplement",
    slug: "protein-supplement",
    category: CATEGORY_ID,
    business: BUSINESS_ID,
    description: "Premium protein product for fitness enthusiasts.",
    price: 1899,
    originalPrice: 2199,
    discount: 14,
    rating: 4.5,
    reviews: 145,
    stock: 40,
    brand: "FitPlus",
    images: ["/images/products/protein.jpg"],
    status: true,
  },

  {
    productName: "Wall Paint 20L",
    slug: "wall-paint-20l",
    category: CATEGORY_ID,
    business: BUSINESS_ID,
    description: "High quality wall paint for home and commercial interiors.",
    price: 3499,
    originalPrice: 3999,
    discount: 13,
    rating: 4.6,
    reviews: 76,
    stock: 20,
    brand: "HomePlus",
    images: ["/images/products/wall-paint-20l.jpg"],
    status: true,
  },
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("✅ MongoDB Connected");

    await Product.deleteMany({});
    console.log("🗑️ Old products deleted");

    await Product.insertMany(products);

    console.log(`✅ ${products.length} products inserted successfully`);

    products.forEach((product) => {
      console.log(`✔ ${product.productName} → ${product.images[0]}`);
    });

    await mongoose.disconnect();
    console.log("✅ Database disconnected");
  } catch (error) {
    console.error("❌ Seed Error:", error);
    process.exit(1);
  }
}

seedProducts();
