const express = require("express");
const router = express.Router();
const authRoutes = require("./auth.routes");
const categoryRoutes = require("./category.routes");
const transactionRoutes = require("./transaction.routes");
const { protect } = require("../middleware/auth.middleware");

router.use("/auth", authRoutes);
router.use("/categories", protect, categoryRoutes);
router.use("/transactions", protect, transactionRoutes);

module.exports = router;
