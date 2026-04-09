const { body } = require("express-validator");

const createTransactionValidator = [
  body("title")
    .trim()
    .notEmpty().withMessage("Title is required")
    .isLength({ min: 2, max: 100 }).withMessage("Title must be between 2 and 100 characters"),

  body("type")
    .notEmpty().withMessage("Type is required")
    .isIn(["credit", "debit"]).withMessage("Type must be either credit or debit"),

  body("amount")
    .notEmpty().withMessage("Amount is required")
    .isFloat({ gt: 0 }).withMessage("Amount must be a number greater than 0"),

  body("category")
    .notEmpty().withMessage("Category is required")
    .isMongoId().withMessage("Invalid category ID"),

  body("date")
    .notEmpty().withMessage("Date is required")
    .isISO8601().withMessage("Date must be a valid date e.g. 2026-03-13"),

  body("note")
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage("Note cannot exceed 500 characters"),

  body("tags")
    .optional()
    .isArray().withMessage("Tags must be an array"),

  body("tags.*")
    .optional()
    .isString().withMessage("Each tag must be a string"),
];

const updateTransactionValidator = [
  body("title")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage("Title must be between 2 and 100 characters"),

  body("type")
    .optional()
    .isIn(["credit", "debit"]).withMessage("Type must be either credit or debit"),

  body("amount")
    .optional()
    .isFloat({ gt: 0 }).withMessage("Amount must be a number greater than 0"),

  body("category")
    .optional()
    .isMongoId().withMessage("Invalid category ID"),

  body("date")
    .optional()
    .isISO8601().withMessage("Date must be a valid date e.g. 2026-03-13"),

  body("note")
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage("Note cannot exceed 500 characters"),

  body("tags")
    .optional()
    .isArray().withMessage("Tags must be an array"),
];

module.exports = { createTransactionValidator, updateTransactionValidator };