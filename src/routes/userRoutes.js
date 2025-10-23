import express from "express";
import {
  registerUser,
  loginUser,
  getUserProfile,
  deleteUser,
  getAllUsers,   // 👈 new controller
} from "../controllers/userController.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public: Register & Login
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected: Get profile
router.get("/profile", protect, getUserProfile);

// Admin: Get all users
router.get("/", protect, authorizeRoles("admin"), getAllUsers); // 👈 new route

// Admin: Delete a user
router.delete("/:id", protect, authorizeRoles("admin"), deleteUser);

export default router;
