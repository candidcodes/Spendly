const express = require("express");

const cors = require("cors");
const routes = require("./routes");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");

const { generalLimiter } = require("./middleware/rateLimit.middleware");
const app = express();

const dns = require("dns");
dns.setServers(["1.1.1.1", "8.8.8.8"]);

app.use(helmet());
app.use(cors());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// app.use(mongoSanitize());

app.use(generalLimiter);

app.use("/api", routes);

app.get("/", (req, res) => res.json({ message: "Spendly API is running 🚀" }));

// 404 handler - route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} not found`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal server error",
  });
});

module.exports = app;