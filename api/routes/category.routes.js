const express = require("express");
const router = express.Router();
const {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
} = require("../controllers/category.controller");
const { protect } = require("../middleware/auth.middleware");
const { createCategoryValidator, updateCategoryValidator } = require("../validators");
const validate = require("../middleware/validate.middleware");

router.post("/", createCategoryValidator, validate, createCategory);
router.get("/", getAllCategories);
router.get("/:id", getCategoryById);
router.patch("/:id", updateCategoryValidator, validate, updateCategory);
router.delete("/:id", deleteCategory);

module.exports = router;
