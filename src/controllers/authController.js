import bcrypt from "bcrypt";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import Project from "../models/Project.js";
import Task from "../models/Task.js";

function generateToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
}

// Signup controller
export async function signup(req, res) {
  try {
    console.log(req.body);

    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        message: "Please provide all required fields",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Account created successfully",
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("SIGNUP ERROR:", error);

    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
}

// Login controller
export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide email and password",
      });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordIsCorrect = await bcrypt.compare(password, user.password);

    if (!passwordIsCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (user.isDeactivated) {
      user.isDeactivated = false;
      await user.save();
    }

    const token = generateToken(user._id);

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
}

// Deactivate account
export async function deactivateAccount(req, res) {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        message: "Please provide your password",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const passwordIsCorrect = await bcrypt.compare(password, user.password);

    if (!passwordIsCorrect) {
      return res.status(401).json({
        message: "Incorrect password",
      });
    }

    user.isDeactivated = true;
    await user.save();

    return res.status(200).json({
      message: "Account deactivated successfully",
    });
  } catch (error) {
    console.error("DEACTIVATE ACCOUNT ERROR:", error);

    return res.status(500).json({
      message: "Failed to deactivate account",
    });
  }
}

// Permanently delete account
export async function deleteAccount(req, res) {
  try {
    const { password, confirmation } = req.body;

    if (!password || confirmation !== "DELETE") {
      return res.status(400).json({
        message: 'Password and confirmation text "DELETE" are required',
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const passwordIsCorrect = await bcrypt.compare(password, user.password);

    if (!passwordIsCorrect) {
      return res.status(401).json({
        message: "Incorrect password",
      });
    }

    // Delete associated tasks and projects
    await Task.deleteMany({ user: user._id });
    await Project.deleteMany({ user: user._id });

    // Delete user account
    await User.findByIdAndDelete(user._id);

    return res.status(200).json({
      message: "Account permanently deleted",
    });
  } catch (error) {
    console.error("DELETE ACCOUNT ERROR:", error);

    return res.status(500).json({
      message: "Failed to delete account",
    });
  }
}
