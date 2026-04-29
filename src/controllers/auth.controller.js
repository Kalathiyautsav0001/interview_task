const User = require("../models/User.model");
const generateToken = require("../utils/generateToken");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { registerSchema, loginSchema } = require("../validation/validation");
const {
  sendSuccess,
  sendError,
  errorResponse,
  successResponse,
} = require("../utils/response");
const blackListToken = require("../models/blackListToken");

// Register User
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const { error } = registerSchema.validate(req.body);

    if (error) {
      return errorResponse(res, 400, error.details[0].message);
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return errorResponse(res, 400, "User already registered");
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashed,
    });

    const token = generateToken(user._id);

    return successResponse(
      res,
      200,
      { token: token },
      "User registered successfully",
    );
  } catch (error) {
    console.log(error);
    return errorResponse(res, 500, "Internal Server Error");
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const { error } = loginSchema.validate(req.body);
    if (error) return errorResponse(res, 400, error.details[0].message);

    const user = await User.findOne({ email });

    if (!user) return errorResponse(res, 401, "User Not Found Please Register");

    const match = await bcrypt.compare(password, user.password);

    if (!match) return errorResponse(res, 401, "Invalid credentials");
    console.log(user._id.toString());
    const token = generateToken(user._id.toString());
    return successResponse(res, 200, { token: token }, "Login successful");
  } catch (error) {
    return errorResponse(res, 500, "Internal Server Error");
  }
};

// Logout User
const logoutUser = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return errorResponse(res, 403, "Access denied. No token provided");
    }
    const decoded = jwt.decode(token);
    await blackListToken.create({
      token,
      expiresAt: new Date(decoded.exp * 1000),
    });
    return successResponse(res, 200, {}, "Logout successful");
  } catch (error) {
    console.log(error);
    return errorResponse(res, 500, "Internal Server Error");
  }
};

module.exports = {
  registerUser,
  loginUser,
  logoutUser,
};
