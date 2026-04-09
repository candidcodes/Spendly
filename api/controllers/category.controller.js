const { Category } = require("../models");
const { sendResponse } = require("../utils");

const createCategory = async (req, res) => {
  try {
    const { name, icon, color } = req.body;

    if (!name) {
      return sendResponse(res, 400, "Category name is required");
    }

    // Check if category with same name already exists for this user
    const existing = await Category.findOne({ user: req.user._id, name });
    if (existing) {
      return sendResponse(res, 400, "Category with this name already exists");
    }

    const category = await Category.create({
      isDefault: false,
      user: req.user._id,
      name,
      icon,
      color,
    });

    return sendResponse(res, 201, "Category created successfully", {
      category,
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({
      $or: [
        { isDefault: true }, // Default categories
        { user: req.user._id }, // User's own categories
      ],
    }).sort({
      createdAt: -1,
    });
    return sendResponse(res, 200, "Categories fetched successfully", {
      categories,
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const getCategoryById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findOne({ _id: id, user: req.user._id });
    if (!category) {
      return sendResponse(res, 404, "Category not found");
    }

    return sendResponse(res, 200, "Category fetched successfully", {
      category,
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, icon, color } = req.body;

    // Find category and make sure it belongs to the logged-in user
    const category = await Category.findOne({ _id: id, user: req.user._id });
    if (!category) {
      return sendResponse(res, 404, "Category not found");
    }

    if (category.isDefault) {
      return res
        .status(403)
        .json({ message: "Cannot modify default category" });
    }

    // If renaming, check no other category has the same name
    if (name && name !== category.name) {
      const existing = await Category.findOne({ user: req.user._id, name });
      if (existing) {
        return sendResponse(res, 400, "Category with this name already exists");
      }
    }

    if (name) category.name = name;
    if (icon) category.icon = icon;
    if (color) category.color = color;

    await category.save();

    return sendResponse(res, 200, "Category updated successfully", {
      category,
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Find category and make sure it belongs to the logged-in user
    const category = await Category.findOne({ _id: id, user: req.user._id });
    if (!category) {
      return sendResponse(res, 404, "Category not found");
    }
    if (category.isDefault) {
      return res
        .status(403)
        .json({ message: "Default categories cannot be deleted" });
    }

    await category.deleteOne();

    return sendResponse(res, 200, "Category deleted successfully");
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

module.exports = {
  createCategory,
  getAllCategories,
  updateCategory,
  deleteCategory,
  getCategoryById,
};
