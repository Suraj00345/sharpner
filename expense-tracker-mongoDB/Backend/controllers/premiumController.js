const Expense = require("../models/Expense");
const User = require("../models/User");

const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await Expense.aggregate([
      {
        $group: {
          _id: "$userId",
          totalExpense: { $sum: "$amount" },
        },
      },
      {
        $sort: { totalExpense: -1 },
      },
      {
        $lookup: {
          from: User.collection.name,
          let: { expenseUserId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $eq: ["$_id", "$$expenseUserId"],
                },
              },
            },
            {
              $project: {
                name: 1,
              },
            },
          ],
          as: "user",
        },
      },
      {
        $unwind: {
          path: "$user",
          preserveNullAndEmptyArrays: true,
        },
      },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          totalExpense: 1,
          name: {
            $ifNull: ["$user.name", "Anonymous"],
          },
        },
      },
    ]);

    return res.status(200).json({
      success: true,
      leaderboard,
    });
  } catch (error) {
    console.error("Leaderboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch leaderboard",
    });
  }
};

module.exports = { getLeaderboard };
