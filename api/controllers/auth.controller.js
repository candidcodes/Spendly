// controllers/auth.controller.js
const bcrypt = require("bcryptjs");
const { User } = require("../models");
const { generateToken, sendResponse } = require("../utils");

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendResponse(res, 400, "Email is already registered");
    }

    // 4. Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 5. Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    // 6. Generate token and respond
    const token = generateToken(user._id);
    return sendResponse(res, 201, "Account created successfully", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    
    // 2. Find user and include password for comparison
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return sendResponse(res, 401, "Invalid email or password");
    }

    // 3. Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return sendResponse(res, 401, "Invalid email or password");
    }

    // 4. Generate token and respond
    const token = generateToken(user._id);
    return sendResponse(res, 200, "Login successful", {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const getMe = async (req, res) => {
  try {
    // req.user is already attached by auth middleware
    return sendResponse(res, 200, "User fetched successfully", {
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
      },
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

module.exports = { register, login, getMe };