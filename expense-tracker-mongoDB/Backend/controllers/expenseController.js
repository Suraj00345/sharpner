const mongoose = require("mongoose");
const Expense = require("../models/Expense");

// CREATE EXPENSE (POST)

const addExpense = async (req, res) => {
  try {
    const { amount, description, category } = req.body;

    // Get the authenticated user's MongoDB ObjectId
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in to add an expense",
      });
    }

    // Validate required fields
    if (
      amount === undefined ||
      amount === null ||
      amount === "" ||
      !description?.trim() ||
      !category?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Amount, description, and category are required",
      });
    }

    const parsedAmount = Number(amount);

    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Amount must be a valid number greater than zero",
      });
    }

    const newExpense = await Expense.create({
      amount: parsedAmount,
      description: description.trim(),
      category: category.trim(),
      userId,
    });

    return res.status(201).json({
      success: true,
      expense: newExpense,
    });
  } catch (error) {
    console.error("Add expense error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create expense",
    });
  }
};

// GET ALL EXPENSES WITH PAGINATION (GET)

const getExpenses = async (req, res) => {
  try {
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in to view expenses",
      });
    }

    // Parse and validate pagination parameters
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 5),
    );

    const skip = (page - 1) * limit;

    // Fetch this user's expenses and count them concurrently
    const [expenses, totalExpenses] = await Promise.all([
      Expense.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),

      Expense.countDocuments({ userId }),
    ]);

    const totalPages = Math.ceil(totalExpenses / limit);

    return res.status(200).json({
      success: true,
      expenses,
      currentPage: page,
      totalPages,
      totalExpenses,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    });
  } catch (error) {
    console.error("Get expenses error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch expenses",
    });
  }
};

// UPDATE EXPENSE (PUT/PATCH)

const updateExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;
    const { amount, description, category } = req.body;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in to update expenses",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID",
      });
    }

    // Find the expense belonging to the authenticated user
    const expense = await Expense.findOne({
      _id: id,
      userId,
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    // Update only fields actually provided
    if (amount !== undefined) {
      if (
        amount === null ||
        amount === "" ||
        !Number.isFinite(Number(amount)) ||
        Number(amount) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Amount must be a valid number greater than zero",
        });
      }

      expense.amount = Number(amount);
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return res.status(400).json({
          success: false,
          message: "Description cannot be empty",
        });
      }

      expense.description = description.trim();
    }

    if (category !== undefined) {
      if (typeof category !== "string" || !category.trim()) {
        return res.status(400).json({
          success: false,
          message: "Category cannot be empty",
        });
      }

      expense.category = category.trim();
    }

    await expense.save();

    return res.status(200).json({
      success: true,
      message: "Expense updated successfully",
      expense,
    });
  } catch (error) {
    console.error("Update expense error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update expense",
    });
  }
};

// DELETE EXPENSE (DELETE)

const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Please log in to delete expenses",
      });
    }

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid expense ID",
      });
    }

    // Delete only if this expense belongs to the authenticated user
    const deletedExpense = await Expense.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!deletedExpense) {
      return res.status(404).json({
        success: false,
        message: "Expense not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error("Delete expense error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete expense",
    });
  }
};

module.exports = {
  addExpense,
  updateExpense,
  getExpenses,
  deleteExpense,
};
