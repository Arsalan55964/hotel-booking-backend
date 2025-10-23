import express from "express";
import {
  createRoom,
  getRoomsByHotel,
  updateRoom,
  deleteRoom,
} from "../controllers/roomController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public: Get all rooms of a hotel
router.get("/hotel/:hotelId", getRoomsByHotel);

// Owner: Create a new room in a hotel
router.post("/:hotelId/rooms", protect, createRoom);

// Owner: Update a room
router.put("/:id", protect, updateRoom);

// Owner: Delete a room
router.delete("/:id", protect, deleteRoom);

export default router;
