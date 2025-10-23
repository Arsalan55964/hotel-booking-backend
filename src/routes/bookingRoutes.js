import express from "express";
import {
  createBooking,
  getUserBookings,
  updateBooking,
  deleteBooking,
} from "../controllers/bookingController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create a new booking
router.post("/", protect, createBooking);

// Get all bookings for logged-in user
router.get("/my", protect, getUserBookings);

// Update a booking
router.put("/:id", protect, updateBooking);

// Delete a booking
router.delete("/:id", protect, deleteBooking);

export default router;
