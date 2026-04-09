const express = require("express");
const router = express.Router();

const {
  createTransaction,
  getAllTransactions,
  getSummary,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  importTransactions,
} = require("../controllers/transaction.controller");

const { protect } = require("../middleware/auth.middleware");
const upload = require("../middleware/upload.middleware");

const validate = require("../middleware/validate.middleware");

const { createTransactionValidator, updateTransactionValidator } = require("../validators/transaction.validator");
const { importLimiter } = require("../middleware/rateLimit.middleware");

router.route("/")
  .get(protect, getAllTransactions) //get all transations for the logged-in user
  .post(protect, createTransactionValidator, validate, createTransaction) // create a new transaction for the logged-in user

router.post("/import", importLimiter, upload.single("statement"), importTransactions); // import transactions from bank statement (CSV or image)

router.get("/summary", getSummary); // must be before /:id route to avoid conflict - get summary of transactions for the logged-in user (total income, total expenses, net balance)

router.route("/:id") 
  .get(getTransactionById)
  .patch(updateTransactionValidator, validate, updateTransaction)
  .delete(deleteTransaction);

module.exports = router;
