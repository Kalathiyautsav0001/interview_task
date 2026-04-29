const jwt = require("jsonwebtoken");
const User = require("../models/User.model");
const { errorResponse } = require("../utils/response");
const blackListToken = require("../models/blackListToken");

const authMiddleware = async (req, res, next) => {
  let token;

  // Read Bearer Token
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer ")
  ) {
    token = req.headers["authorization"]?.split(" ")[1];
  }

  // Token Missing
  if (!token) {
    return errorResponse(res, 403, "Access denied. No token provided");
  }

  const blacklisted = await blackListToken.findOne({ token });
  if (blacklisted) {
    return errorResponse(res, 401, "Invalid token");
  }

  // Verify JWT
  jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
    if (err) {
      if (err.name === "TokenExpiredError") {
        return errorResponse(res, 401, "Token expired.");
      }
      return errorResponse(res, 401, "Invalid token.");
    } else {
      // Attach user data
      console.log(decoded);
      req.user = decoded;
      next();
    }
  });
};

module.exports = authMiddleware;
