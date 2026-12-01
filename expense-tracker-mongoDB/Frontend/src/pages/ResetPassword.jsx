import React, { useState, useEffect } from "react";
import axios from "axios";

const ResetPassword = ({ onSwitchToLogin }) => {
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [token, setToken] = useState("");
  const [isValidToken, setIsValidToken] = useState(true);

  const API_URL = "http://localhost:3000/api/";

  useEffect(() => {
    // Extract the token from the URL search parameters
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get("token");

    if (!tokenParam) {
      setIsValidToken(false);
    } else {
      setToken(tokenParam);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const response = await axios.post(`${API_URL}auth/reset`, {
        token: token,
        newPassword: newPassword,
      });

      setMessage({
        text:
          response.data.message ||
          "Password updated successfully! Redirecting...",
        type: "success",
      });

      setTimeout(() => {
        if (onSwitchToLogin) {
          onSwitchToLogin();
        } else {
          window.location.href = "login.html";
        }
      }, 2000);
    } catch (error) {
      setMessage({
        text:
          error.response?.data?.message ||
          "Failed to reset password. Link may be expired.",
        type: "error",
      });
      setLoading(false);
    }
  };

  if (!isValidToken) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
        <div className="sm:mx-auto sm:w-full sm:max-w-md">
          <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-100 text-center">
            <h2 className="text-2xl font-bold text-red-600 mb-2">
              Invalid Link
            </h2>
            <p className="text-sm text-gray-600 mb-6">
              No reset token was provided in the URL.
            </p>
            {onSwitchToLogin ? (
              <button
                onClick={onSwitchToLogin}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
              >
                Request a new reset link
              </button>
            ) : (
              <a
                href="forgot-password.html"
                className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
              >
                Request a new reset link
              </a>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
          Set New Password
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Please enter your new password below.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 border border-gray-100">
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label
                htmlFor="newPassword"
                class="block text-sm font-medium text-gray-700"
              >
                New Password
              </label>
              <div className="mt-1">
                <input
                  id="newPassword"
                  name="newPassword"
                  type="password"
                  required
                  minLength="6"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                />
              </div>
            </div>

            {message.text && (
              <div
                className={`p-3 rounded-md text-sm font-medium ${
                  message.type === "success"
                    ? "bg-green-50 text-green-800 border border-green-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                {message.text}
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? "Updating..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;
