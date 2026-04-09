// models/Transaction.js
const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["credit", "debit"],
      required: [true, "Transaction type is required"],
    },
    title: {
      type: String,
      required: [true, "Title is required"],   // add this
      trim: true,
    },
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, "Note cannot exceed 500 characters"],
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

// Compound index for fast per-user queries filtered by date
transactionSchema.index({ user: 1, date: -1 });

// Compound index for analytics queries (by user + category)
transactionSchema.index({ user: 1, category: 1 });

// Compound index for filtering by type (credit/debit) per user
transactionSchema.index({ user: 1, type: 1 });

const Transaction = mongoose.model("Transaction", transactionSchema);
module.exports = Transaction;