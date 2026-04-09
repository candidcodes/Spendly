const { body } = require("express-validator");

const createCategoryValidator = [
  body("name")
    .trim()
    .notEmpty().withMessage("Category name is required")
    .isLength({ min: 2, max: 30 }).withMessage("Name must be between 2 and 30 characters"),

  body("icon")
    .optional()
    .isString().withMessage("Icon must be a string"),

  body("color")
    .optional()
    .matches(/^#([A-Fa-f0-9]{6})$/).withMessage("Color must be a valid hex code e.g. #FF5733"),
];

const updateCategoryValidator = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 30 }).withMessage("Name must be between 2 and 30 characters"),

  body("icon")
    .optional()
    .isString().withMessage("Icon must be a string"),

  body("color")
    .optional()
    .matches(/^#([A-Fa-f0-9]{6})$/).withMessage("Color must be a valid hex code e.g. #FF5733"),
];

module.exports = { createCategoryValidator, updateCategoryValidator };