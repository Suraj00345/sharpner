import React, { useState, useEffect } from "react";
import axios from "axios";

const API_URL = proccess.env.VITE_API_URL;

// Configure Axios Interceptor for JWT Token
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

const ExpenseTracker = ({ onLogout }) => {
  // State variables
  const [expenses, setExpenses] = useState([]);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Food");
  const [editExpenseId, setEditExpenseId] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);

  const [currentUser, setCurrentUser] = useState(null);
  const [isPremium, setIsPremium] = useState(false);

  const [loading, setLoading] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [leaderboardData, setLeaderboardData] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);

  // Load user from localStorage on mount
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsed = JSON.parse(storedUser);
      setCurrentUser(parsed);
      setIsPremium(parsed.isPremium || false);
    }
    fetchExpenses(1);
  }, []);

  // Fetch Expenses with Pagination[cite: 2, 5]
  const fetchExpenses = async (page = 1) => {
    try {
      const res = await axios.get(`${API_URL}expenses?page=${page}&limit=5`);
      const data = res.data;
      setExpenses(data.expenses || []);
      setCurrentPage(data.currentPage || page);
      setTotalPages(data.totalPages || 1);
      setHasPreviousPage(data.hasPreviousPage);
      setHasNextPage(data.hasNextPage);
    } catch (error) {
      console.error(
        "Fetch Expenses Error:",
        error.response?.data || error.message,
      );
    }
  };

  // Handle Form Submit (Create or Update Expense with AI Categorization)[cite: 5]
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    let selectedCategory = category;

    try {
      try {
        const aiResponse = await axios.post(`${API_URL}ai/categorize`, {
          description,
        });
        if (aiResponse.data?.category) {
          selectedCategory = aiResponse.data.category;
          setCategory(selectedCategory);
        }
      } catch (aiErr) {
        console.warn("AI categorization fallback:", aiErr.message);
      }

      const expenseDetails = {
        amount: Number(amount),
        description,
        category: selectedCategory,
      };

      if (editExpenseId) {
        await axios.put(`${API_URL}expenses/${editExpenseId}`, expenseDetails);
        setEditExpenseId(null);
      } else {
        await axios.post(`${API_URL}expenses`, expenseDetails);
      }

      // Reset form
      setAmount("");
      setDescription("");
      setCategory("Food");
      fetchExpenses(currentPage);
    } catch (error) {
      console.error(
        "Error saving expense:",
        error.response?.data || error.message,
      );
      alert(error.response?.data?.message || "Failed to save expense.");
    }
  };

  // Edit Expense[cite: 5]
  const handleEdit = (expense) => {
    setAmount(expense.amount);
    setDescription(expense.description);
    setCategory(expense.category);
    setEditExpenseId(expense.id);
  };

  // Delete Expense[cite: 5]
  const handleDelete = async (id) => {
    try {
      await axios.delete(`${API_URL}expenses/${id}`);
      fetchExpenses(currentPage);
    } catch (error) {
      console.error(
        "Error deleting expense:",
        error.response?.data || error.message,
      );
      alert("Failed to delete expense.");
    }
  };

  // Cashfree Payment Integration[cite: 2, 5]
  const handlePremiumUpgrade = async () => {
    if (isPremium) {
      alert("You are already a Premium member.");
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `${API_URL}payment/create-order`,
        { userId: currentUser.id },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const data = response.data;
      if (!data.paymentSessionId) {
        alert(data.message || "Payment session was not created.");
        setLoading(false);
        return;
      }

      if (typeof Cashfree === "undefined") {
        alert("Cashfree SDK not loaded.");
        setLoading(false);
        return;
      }

      const cashfree = Cashfree({ mode: "sandbox" });
      await cashfree.checkout({
        paymentSessionId: data.paymentSessionId,
        redirectTarget: "_modal",
      });

      // Verify Payment
      const verifyResponse = await axios.post(
        `${API_URL}payment/verify-payment`,
        { orderId: data.orderId, userId: currentUser.id },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      if (verifyResponse.data.success) {
        const updatedUser = { ...currentUser, isPremium: true };
        setCurrentUser(updatedUser);
        setIsPremium(true);
        localStorage.setItem("user", JSON.stringify(updatedUser));
        alert("Payment successful! Welcome to Premium ❤️");
      } else {
        alert("Payment verification failed.");
      }
    } catch (error) {
      console.error("Payment error:", error);
      alert("Something went wrong while processing payment.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Leaderboard[cite: 2, 5]
  const handleOpenLeaderboard = async () => {
    if (!isPremium) {
      alert("Leaderboard is available for premium members only.");
      return;
    }
    setLeaderboardOpen(true);
    setLeaderboardLoading(true);

    try {
      const response = await axios.get(`${API_URL}premium/leaderboard`);
      if (response.data.success) {
        setLeaderboardData(response.data.leaderboard || []);
      }
    } catch (error) {
      console.error("Leaderboard error:", error);
    } finally {
      setLeaderboardLoading(false);
    }
  };

  // Download PDF Report[cite: 2, 5]
  const handleDownloadReport = async () => {
    try {
      setPdfLoading(true);
      const token = localStorage.getItem("token");
      const response = await axios.get(`${API_URL}reports/downloadPdf`, {
        headers: { Authorization: `Bearer ${token}` },
        responseType: "blob",
      });

      const blob = new Blob([response.data], { type: "application/pdf" });
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = "Expense_Report.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (error) {
      console.error("Download Error:", error);
      alert("Failed to download report");
    } finally {
      setPdfLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-6 sm:p-8">
        {/* Header & Premium Status */}
        <div className="flex flex-col sm:flex-row justify-between items-center pb-6 border-b border-gray-200 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              Expense Tracker
            </h2>
            {isPremium && (
              <p className="text-sm text-pink-600 font-medium mt-1">
                Hi {currentUser?.name?.split(" ")[0] || "User"}, thanks for
                being a Premium member ❤️
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isPremium ? (
              <button
                onClick={handlePremiumUpgrade}
                disabled={loading}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow transition disabled:bg-gray-400"
              >
                {loading ? "Processing..." : "Premium Membership - ₹99"}
              </button>
            ) : (
              <span className="bg-green-100 text-green-800 text-xs font-semibold px-3 py-1 rounded-full">
                👑 Premium Member
              </span>
            )}
            {onLogout && (
              <button
                onClick={onLogout}
                className="text-sm text-gray-600 hover:text-gray-900 px-3 py-2 border rounded-lg"
              >
                Logout
              </button>
            )}
          </div>
        </div>

        {/* Expense Form */}
        <form onSubmit={handleFormSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Expense Amount
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Choose Description
            </label>
            <input
              type="text"
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter description"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Choose Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            >
              <option value="Auto">Auto</option>
              <option value="Fuel">Fuel</option>
              <option value="Food">Food</option>
              <option value="Drink">Drink</option>
              <option value="Electricity">Electricity</option>
              <option value="Movie">Movie</option>
              <option value="Shopping">Shopping</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-md shadow transition"
          >
            {editExpenseId ? "Update Expense" : "Add Expense"}
          </button>

          {/* Premium Features Toolbar */}
          {isPremium && (
            <div className="flex gap-4 pt-2">
              <button
                type="button"
                onClick={handleOpenLeaderboard}
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium py-2 rounded-md shadow transition"
              >
                🏆 Show Leaderboard
              </button>
              <button
                type="button"
                onClick={handleDownloadReport}
                disabled={pdfLoading}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium py-2 rounded-md shadow transition disabled:bg-gray-400"
              >
                {pdfLoading ? "Generating PDF..." : "Download Report"}
              </button>
            </div>
          )}
        </form>

        {/* Expenses List */}
        <div className="mt-8">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Expenses List
          </h3>
          <ul className="divide-y divide-gray-200 border rounded-md overflow-hidden">
            {expenses.length === 0 ? (
              <li className="py-4 text-center text-sm text-gray-500">
                No expenses found.
              </li>
            ) : (
              expenses.map((expense) => (
                <li
                  key={expense.id}
                  className="py-3 px-4 flex justify-between items-center bg-white hover:bg-gray-50"
                >
                  <span className="text-sm font-medium text-gray-800">
                    ₹{expense.amount} -{" "}
                    <span className="text-indigo-600">{expense.category}</span>{" "}
                    - {expense.description || ""}
                  </span>
                  <div className="space-x-2">
                    <button
                      onClick={() => handleEdit(expense)}
                      className="text-xs bg-blue-50 text-blue-600 px-2.5 py-1 rounded border border-blue-200 hover:bg-blue-100"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(expense.id)}
                      className="text-xs bg-red-50 text-red-600 px-2.5 py-1 rounded border border-red-200 hover:bg-red-100"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))
            )}
          </ul>

          {/* Pagination Controls */}
          <div className="flex justify-between items-center mt-4">
            <button
              onClick={() => fetchExpenses(currentPage - 1)}
              disabled={!hasPreviousPage}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => fetchExpenses(currentPage + 1)}
              disabled={!hasNextPage}
              className="px-3 py-1 border rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Leaderboard Modal */}
      {leaderboardOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6 relative shadow-xl">
            <button
              onClick={() => setLeaderboardOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 font-bold"
            >
              ✕
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-1">
              🏆 Expense Leaderboard
            </h2>
            <p className="text-xs text-gray-500 mb-4">
              Users who spent more appear at the top.
            </p>

            {leaderboardLoading ? (
              <p className="text-center py-6 text-sm text-gray-500">
                Loading leaderboard...
              </p>
            ) : leaderboardData.length === 0 ? (
              <p className="text-center py-6 text-sm text-gray-500">
                No expenses found yet.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {leaderboardData.map((item, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 px-3 bg-gray-50 rounded-md"
                  >
                    <span className="font-semibold text-sm">
                      {index === 0
                        ? "🥇"
                        : index === 1
                          ? "🥈"
                          : index === 2
                            ? "🥉"
                            : `#${index + 1}`}{" "}
                      {item.User?.name || "Anonymous"}
                    </span>
                    <span className="font-bold text-indigo-600">
                      ₹{Number(item.totalExpense || 0).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseTracker;
