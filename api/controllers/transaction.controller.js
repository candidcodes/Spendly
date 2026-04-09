// controllers/transaction.controller.js
const fs = require("fs");
const path = require("path");
const { Transaction, Category } = require("../models");
const { sendResponse } = require("../utils");
const Tesseract = require("tesseract.js");
const { GoogleGenAI } = require("@google/genai");
const prompt = require("../utils/prompt.js");
const { GEMINI_API_KEY } = require("../config/env.js");

const createTransaction = async (req, res) => {
  try {
    const { title, type, amount, category, date, note, tags } = req.body;

    // Make sure category belongs to the logged-in user
    const existingCategory = await Category.findOne({
      _id: category,
      user: req.user._id,
    });
    if (!existingCategory) {
      return sendResponse(res, 404, "Category not found");
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      type,
      title,
      amount,
      category,
      date,
      note,
      tags,
    });

    return sendResponse(res, 201, "Transaction created successfully", {
      transaction,
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const getAllTransactions = async (req, res) => {
  try {
    const { type, category, startDate, endDate, search } = req.query;

    // Pagination params
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 25;
    const skip = (page - 1) * limit;

    const filter = { user: req.user._id };

    if (type) filter.type = type;
    if (category) filter.category = category;

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { note: { $regex: search, $options: "i" } },
        { tags: { $in: [new RegExp(search, "i")] } },
      ];
    }

    // Run both queries in parallel
    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate("category", "name icon color")
        .sort({ date: -1 })
        .skip(skip)
        .limit(limit),
      Transaction.countDocuments(filter),
    ]);

    return sendResponse(res, 200, "Transactions fetched successfully", {
      transactions,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page < Math.ceil(total / limit),
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const getSummary = async (req, res) => {
  try {
    const summary = await Transaction.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
        },
      },
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    summary.forEach((item) => {
      if (item._id === "credit") totalIncome = item.total;
      if (item._id === "debit") totalExpense = item.total;
    });

    const balance = totalIncome - totalExpense;

    return sendResponse(res, 200, "Summary fetched successfully", {
      totalIncome,
      totalExpense,
      balance,
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const getTransactionById = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({
      _id: id,
      user: req.user._id,
    }).populate("category", "name icon color");

    if (!transaction) {
      return sendResponse(res, 404, "Transaction not found");
    }

    return sendResponse(res, 200, "Transaction fetched successfully", {
      transaction,
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, type, amount, category, date, note, tags } = req.body;

    const transaction = await Transaction.findOne({
      _id: id,
      user: req.user._id,
    });
    if (!transaction) {
      return sendResponse(res, 404, "Transaction not found");
    }

    if (category) {
      const existingCategory = await Category.findOne({
        _id: category,
        user: req.user._id,
      });
      if (!existingCategory) {
        return sendResponse(res, 404, "Category not found");
      }
    }

    if (title) transaction.title = title;
    if (type) transaction.type = type;
    if (amount) transaction.amount = amount;
    if (category) transaction.category = category;
    if (date) transaction.date = date;
    if (note) transaction.note = note;
    if (tags) transaction.tags = tags;

    await transaction.save();

    return sendResponse(res, 200, "Transaction updated successfully", {
      transaction,
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const deleteTransaction = async (req, res) => {
  try {
    const { id } = req.params;

    const transaction = await Transaction.findOne({
      _id: id,
      user: req.user._id,
    });
    if (!transaction) {
      return sendResponse(res, 404, "Transaction not found");
    }

    await transaction.deleteOne();

    return sendResponse(res, 200, "Transaction deleted successfully");
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const getIncomeTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({
      user: req.user._id,
      type: "credit",
    })
      .populate("category", "name icon color")
      .sort({ date: -1 });

    return sendResponse(res, 200, "Income transactions fetched successfully", {
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    return sendResponse(res, 500, error.message);
  }
};

const importTransactions = async (req, res) => {
  let tempPath = null;

  try {
    // 1. Check if file was uploaded
    if (!req.file) {
      return sendResponse(res, 400, "Please upload a bank statement image");
    }

    // 2. Write buffer to a temp file for OCR
    tempPath = path.join(__dirname, `../temp_${Date.now()}.jpg`);
    fs.writeFileSync(tempPath, req.file.buffer);

    // 3. Run OCR on the temp file
    const {
      data: { text },
    } = await Tesseract.recognize(tempPath, "eng");

    // 4. Delete temp file immediately after OCR
    fs.unlinkSync(tempPath);
    tempPath = null;

    if (!text || text.trim().length === 0) {
      return sendResponse(res, 400, "Could not extract text from the image");
    }

    console.log("[OCR] Extracted text:", text);

    // 5. Send extracted text to Gemini
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const prompt1 = prompt(text);

    const aiResponse = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt1,
    });

    const rawJson = aiResponse.text;
    console.log("[GEMINI] Raw response:", rawJson);

    // 6. Parse the JSON response from Gemini
    let extractedTransactions;
    try {
      const cleaned = rawJson.replace(/```json|```/g, "").trim();
      extractedTransactions = JSON.parse(cleaned);
    } catch (parseErr) {
      console.error("[PARSE ERROR]", parseErr.message);
      return sendResponse(res, 500, "AI returned invalid JSON. Try again.");
    }

    if (
      !Array.isArray(extractedTransactions) ||
      extractedTransactions.length === 0
    ) {
      return sendResponse(res, 400, "No transactions found in the image");
    }

    // 7. Get user's categories for matching
    const userCategories = await Category.find({ user: req.user._id });

    // 8. Save each transaction to MongoDB
    const saved = [];
    const failed = [];

    for (const tx of extractedTransactions) {
      try {
        const matchedCategory =
          userCategories.find(
            (c) => c.name.toLowerCase() === (tx.category || "").toLowerCase(),
          ) || userCategories[0];

        const newTx = await Transaction.create({
          user: req.user._id,
          type: tx.type === "credit" ? "credit" : "debit",
          title: tx.title || "Imported Transaction",
          amount: Math.abs(tx.amount),
          category: matchedCategory?._id || null,
          date: tx.date || new Date(),
          note: tx.note || "",
          tags: tx.tags || [],
        });

        saved.push(newTx);
      } catch (txErr) {
        console.error("[SAVE ERROR]", txErr.message);
        failed.push(tx);
      }
    }

    return sendResponse(
      res,
      201,
      `${saved.length} transactions imported successfully`,
      {
        imported: saved.length,
        failed: failed.length,
        transactions: saved,
      },
    );
  } catch (error) {
    // Cleanup temp file if something went wrong before unlinkSync was called
    if (tempPath && fs.existsSync(tempPath)) {
      fs.unlinkSync(tempPath);
    }
    console.error("[IMPORT ERROR]", error.message);
    return sendResponse(res, 500, error.message);
  }
};

module.exports = {
  createTransaction,
  getAllTransactions,
  getSummary,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  importTransactions,
};
