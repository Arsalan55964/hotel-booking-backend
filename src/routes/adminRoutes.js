import express from "express";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import {
  getAllBookings,
  getAllHotelsWithRooms,
  cancelBooking,
} from "../controllers/adminController.js";

const router = express.Router();

// Admin: Get all bookings
router.get("/bookings", protect, authorizeRoles("admin"), getAllBookings);

// Admin: Get all hotels with rooms and booked slots
router.get("/hotels", protect, authorizeRoles("admin"), getAllHotelsWithRooms);

// Admin: Cancel a booking
router.delete("/bookings/:id", protect, authorizeRoles("admin"), cancelBooking);

export default router;
