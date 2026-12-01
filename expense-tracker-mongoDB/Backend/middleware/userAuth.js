const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

const authenticate = async (req, res, next) => {
  try {
    // Get the authorization header.
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "Authentication token missing or malformed",
      });
    }

    // Extract the JWT.
    const token = authHeader.split(" ")[1];

    // Verify the JWT.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Validate the MongoDB user ID.
    if (!decoded.userId || !mongoose.isValidObjectId(decoded.userId)) {
      return res.status(401).json({
        message: "Invalid user ID in token",
      });
    }

    // Find the user in MongoDB.
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({
        message: "User not found or session expired",
      });
    }

    // Attach the authenticated user to the request.
    req.user = user;

    console.log("Authenticated user:", req.user._id);

    // Continue to the next middleware/controller.
    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error.message);

    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

module.exports = authenticate;
