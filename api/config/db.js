const mongoose = require("mongoose");
const { MONGO_URI } = require("./env.js");



const connectDB = async () => {
  await mongoose.connect(MONGO_URI, {
    maxPoolSize: 50,              // allow 50 simultaneous DB connections
    serverSelectionTimeoutMS: 5000, // fail fast if MongoDB unreachable
    socketTimeoutMS: 45000,       // drop slow queries after 45s
  });
  console.log("Connected to MongoDB ✅");
};

module.exports = connectDB;



// ```

// Previously this logic was sitting inside `index.js` mixed with your server startup code. By moving it here:
// - `server.js` stays clean — it just calls `await connectDB()`
// - If you ever want to change your database settings you know exactly where to go
// - If MongoDB connection fails, the error is clear and isolated

// ---

// **How they work together:**
// ```
// server.js starts
//       ↓
// requires config/env.js
//       ↓
// env.js loads .env file and validates all variables
//       ↓
// if any variable missing → process.exit(1) — app stops here
//       ↓
// if all good → server.js calls connectDB()
//       ↓
// config/db.js connects to MongoDB using MONGO_URI from env.js
//       ↓
// app is ready to handle requests