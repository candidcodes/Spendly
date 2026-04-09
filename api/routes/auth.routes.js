// routes/auth.routes.js
const express = require("express");
const router = express.Router();
const { register, login, getMe } = require("../controllers/auth.controller");
const { protect } = require("../middleware/auth.middleware");
const { registerValidator, loginValidator } = require("../validators");
const validate = require("../middleware/validate.middleware");

const { authLimiter } = require("../middleware/rateLimit.middleware");

router.post("/register", authLimiter, registerValidator, validate, register);
router.post("/login", authLimiter, loginValidator, validate, login);
router.get("/me", protect, getMe); // protected route

module.exports = router;
