const mongoose = require("mongoose");
require("dotenv").config();

const Product = require("./models/Product");

const BUSINESS_ID = "6a627751a93aceb785928f25";
const CATEGORY_ID = "6a5b46f3102476609452b2b3";

mongoose
  .connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log("✅ MongoDB Connected");

    await Product.deleteMany();

    const products = [
      {
        productName: "3M Car Shampoo",
        slug: "3m-car-shampoo",

        category: CATEGORY_ID,
        business: BUSINESS_ID,

        description: "Premium pH balanced shampoo for all vehicles.",

        price: 499,
        originalPrice: 699,
        discount: 29,

        rating: 4.6,
        reviews: 342,
        sold: 2100,

        stock: 40,

        brand: "3M",

        image: "/images/products/car-shampoo/main.png",

        images: [
          "/images/products/car-shampoo/main.png",
          "/images/products/car-shampoo/img2.png",
          "/images/products/car-shampoo/img3.png",
          "/images/products/car-shampoo/img4.png",
        ],

        highlights: [
          "pH balanced formula",
          "Generates thick foam",
          "Removes dirt effectively",
          "Safe for wax coating",
          "Leaves streak free shine",
        ],

        packSizes: [
          {
            name: "1 Litre",
            price: 499,
          },
          {
            name: "500 ml",
            price: 299,
          },
        ],

        specifications: {
          Brand: "3M",
          Type: "Car Shampoo",
          SuitableFor: "All Car Types",
          ShelfLife: "3 Years",
          Country: "India",
        },

        offers: [
          {
            title: "10% Instant Discount",
            description: "On all 3M Products",
          },
          {
            title: "Free Delivery",
            description: "Above ₹699",
          },
        ],

        featured: true,
        status: true,
      },

      {
        productName: "Microfiber Cleaning Cloth",
        slug: "microfiber-cleaning-cloth",
        category: CATEGORY_ID,
        business: BUSINESS_ID,
        description: "Soft microfiber cloth for scratch-free cleaning.",
        image: "/images/products/microfiber-cloth.jpg",
        price: 199,
        stock: 120,
        rating: 4.7,
        reviews: 180,
        featured: true,
      },

      {
        productName: "Car Dashboard Polish",
        slug: "dashboard-polish",
        category: CATEGORY_ID,
        business: BUSINESS_ID,
        description: "Long-lasting dashboard shine.",
        image: "/images/products/dashboard-polish.jpg",
        price: 349,
        stock: 25,
        rating: 4.5,
        reviews: 95,
      },

      {
        productName: "Glass Cleaner",
        slug: "glass-cleaner",
        category: CATEGORY_ID,
        business: BUSINESS_ID,
        description: "Crystal clear glass cleaning spray.",
        image: "/images/products/glass-cleaner.jpg",
        price: 299,
        stock: 55,
        rating: 4.6,
        reviews: 120,
      },

      {
        productName: "Tyre Polish",
        slug: "tyre-polish",
        category: CATEGORY_ID,
        business: BUSINESS_ID,
        description: "High gloss tyre polish.",
        image: "/images/products/tyre-polish.jpg",
        price: 399,
        stock: 35,
        rating: 4.4,
        reviews: 88,
      },

      {
        productName: "Car Wax",
        slug: "car-wax",
        category: CATEGORY_ID,
        business: BUSINESS_ID,
        description: "Premium protective wax.",
        image: "/images/products/car-wax.jpg",
        price: 699,
        stock: 20,
        rating: 4.9,
        reviews: 312,
        featured: true,
      },

      {
        productName: "Foam Wash",
        slug: "foam-wash",
        category: CATEGORY_ID,
        business: BUSINESS_ID,
        description: "Foaming car wash solution.",
        image: "/images/products/foam-wash.jpg",
        price: 449,
        stock: 30,
        rating: 4.6,
        reviews: 112,
      },

      {
        productName: "Wheel Brush",
        slug: "wheel-brush",
        category: CATEGORY_ID,
        business: BUSINESS_ID,
        description: "Brush for alloy wheel cleaning.",
        image: "/images/products/wheel-brush.jpg",
        price: 299,
        stock: 45,
        rating: 4.3,
        reviews: 60,
      },

      {
        productName: "Interior Cleaner",
        slug: "interior-cleaner",
        category: CATEGORY_ID,
        business: BUSINESS_ID,
        description: "Multi-purpose interior cleaner.",
        image: "/images/products/interior-cleaner.jpg",
        price: 599,
        stock: 18,
        rating: 4.7,
        reviews: 98,
      },

      {
        productName: "Car Perfume",
        slug: "car-perfume",
        category: CATEGORY_ID,
        business: BUSINESS_ID,
        description: "Long-lasting premium fragrance.",
        image: "/images/products/car-perfume.jpg",
        price: 249,
        stock: 100,
        rating: 4.5,
        reviews: 140,
      },
    ];

    await Product.insertMany(products);

    console.log(`✅ ${products.length} Products Inserted Successfully`);

    process.exit();
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
