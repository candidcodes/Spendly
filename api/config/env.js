const dotenv = require("dotenv");
dotenv.config();

const requiredEnvVars = ["MONGO_URI", "JWT_SECRET", "GEMINI_API_KEY"];

requiredEnvVars.forEach((key) => {
  if (!process.env[key]) {
    console.error(`[ENV ERROR] Missing required env variable: ${key}`);
    process.exit(1); // stops the app immediately
  }
});

module.exports = {
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  PORT: process.env.PORT || 5000,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
};
