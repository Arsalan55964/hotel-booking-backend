import express from "express";
import {
  createHotel,
  getHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
} from "../controllers/HotelController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public: List all hotels & get single hotel
router.get("/", getHotels);
router.get("/:id", getHotelById);

// Owner only: Create, update & delete hotel
router.post("/", protect, createHotel);
router.put("/:id", protect, updateHotel);
router.delete("/:id", protect, deleteHotel);

export default router;
