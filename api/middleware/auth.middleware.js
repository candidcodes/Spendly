// middleware/auth.middleware.js
const jwt = require("jsonwebtoken");
const { User } = require("../models");
const { sendResponse } = require("../utils");
const { JWT_SECRET } = require("../config/env");

const protect = async (req, res, next) => {
  try {
    // 1. Check if token exists in header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return sendResponse(res, 401, "Not authorized, no token provided");
    }

    // 2. Extract and verify token
    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, JWT_SECRET);

    // 3. Find user and attach to request
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return sendResponse(res, 401, "Not authorized, user not found");
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return sendResponse(res, 401, "Not authorized, token expired");
    }
    return sendResponse(res, 401, "Not authorized, invalid token");
  }
};

module.exports = { protect };
