// scripts/seedTransactionsWithDefaults.js
require("dotenv").config();
const mongoose = require("mongoose");
const dns = require("dns");
const { User, Category, Transaction } = require("../models");
const connectDB = require("../config/db");

// Force Node to use reliable DNS servers
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const TARGET_USER_ID = "69d10b043f5e8f640f351d22";
const NUM_TRANSACTIONS = 50;

const getRandomDate = (daysBack = 90) => {
  const now = new Date();
  const past = new Date(now);
  past.setDate(now.getDate() - daysBack);
  const randomTime = past.getTime() + Math.random() * (now.getTime() - past.getTime());
  return new Date(randomTime);
};

const randomArrayItem = (arr) => arr[Math.floor(Math.random() * arr.length)];

const createOrGetUser = async () => {
  let user = await User.findById(TARGET_USER_ID);
  if (user) return user;

  user = await User.create({
    _id: TARGET_USER_ID,
    name: "Seed User",
    email: "seed-user@example.com",
    password: "password123", // temporary only
  });

  console.log("Created target user record:", user._id);
  return user;
};

const seedTransactions = async () => {
  await connectDB();

  const user = await createOrGetUser();

  // Fetch all default categories
  const categories = await Category.find({ isDefault: true });
  if (!categories.length) {
    console.error("No default categories found. Seed default categories first!");
    process.exit(1);
  }

  // Map category _id by name
  const categoryMap = categories.reduce((acc, cat) => {
    acc[cat.name] = cat._id;
    return acc;
  }, {});

  const existingCount = await Transaction.countDocuments({ user: user._id });
  if (existingCount >= NUM_TRANSACTIONS) {
    console.log(`Found ${existingCount} transactions. Skipping seed.`);
    return;
  }

  const transactions = [];

  for (let i = 0; i < NUM_TRANSACTIONS; i++) {
    const type = Math.random() < 0.5 ? "debit" : "credit";
    const categoryObj = randomArrayItem(categories);

    const amount = Number(
      (Math.random() * (type === "debit" ? 150 : 1200) + (type === "debit" ? 10 : 50)).toFixed(2)
    );

    transactions.push({
      user: user._id,
      type,
      title: `${type === "debit" ? "Spent" : "Received"} on ${categoryObj.name}`,
      amount,
      category: categoryObj._id,
      date: getRandomDate(90),
      note: `Sample ${type} transaction for ${categoryObj.name}`,
      tags: ["seed", "sample"].sort(() => 0.5 - Math.random()).slice(0, Math.ceil(Math.random() * 3)),
    });
  }

  await Transaction.insertMany(transactions);
  console.log(`Seeded ${transactions.length} transactions successfully.`);
  mongoose.connection.close();
  process.exit(0);
};

// Run the script
seedTransactions().catch((err) => {
  console.error("Seeding transactions failed:", err);
  mongoose.connection.close();
  process.exit(1);
});