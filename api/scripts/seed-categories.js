// scripts/seedDefaultCategories.js
require('dotenv').config();
const mongoose = require("mongoose");
const dns = require("dns");

// Force Node to use specific DNS servers
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const Category = require("../models/category.models");

const defaultCategories = [
  { name: "Food", type: "expense", icon: "🍔", color: "#F87171" },
  { name: "Transport", type: "expense", icon: "🚗", color: "#34D399" },
  { name: "Utilities", type: "expense", icon: "💡", color: "#FBBF24" },
  { name: "Entertainment", type: "expense", icon: "🎬", color: "#A78BFA" },
  { name: "Salary", type: "income", icon: "💰", color: "#10B981" },
  { name: "Bonus", type: "income", icon: "🎁", color: "#FCD34D" },
];

// Connect function with retries
const connectDB = async (uri, retries = 5, delay = 3000) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await mongoose.connect(uri, {
        maxPoolSize: 50,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });
      console.log("Connected to MongoDB ✅");
      return;
    } catch (err) {
      console.error(`MongoDB connection attempt ${attempt} failed:`, err.message);
      if (attempt < retries) {
        console.log(`Retrying in ${delay / 1000} seconds...`);
        await new Promise((res) => setTimeout(res, delay));
      } else {
        console.error("All connection attempts failed. Exiting.");
        process.exit(1);
      }
    }
  }
};

const seedDefaultCategories = async () => {
  const MONGO_URI = process.env.MONGO_URI;
  if (!MONGO_URI) {
    console.error("MONGO_URI is not defined in .env");
    process.exit(1);
  }

  await connectDB(MONGO_URI);

  try {
    for (const cat of defaultCategories) {
      const existing = await Category.findOne({ name: cat.name, isDefault: true });
      if (existing) {
        console.log(`Default category already exists: ${cat.name}`);
        continue;
      }

      await Category.create({
        ...cat,
        isDefault: true,
        user: null,
      });

      console.log(`Created default category: ${cat.name}`);
    }

    console.log("All default categories seeded successfully!");
  } catch (err) {
    console.error("Error while seeding categories:", err);
  } finally {
    await mongoose.connection.close();
    console.log("MongoDB connection closed.");
    process.exit(0);
  }
};

seedDefaultCategories();