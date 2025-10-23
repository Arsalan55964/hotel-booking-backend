// filepath: src/controllers/hotelController.js

import Hotel from "../models/Hotel.js";
import User from "../models/User.js";
import Room from "../models/roommodel.js";
import Booking from "../models/Booking.js";
import asyncHandler from "express-async-handler";

// @desc    Create new hotel (only owner can do this)
// @route   POST /api/hotels
// @access  Private (Owner)
export const createHotel = asyncHandler(async (req, res) => {
  if (req.user.role !== "owner") {
    return res.status(403).json({ message: "Only owners can create hotels" });
  }

  const { name, location, description } = req.body;

  const hotel = await Hotel.create({
    name,
    location,
    description,
    owner: req.user._id,
  });

  // Owner ke hotels array me bhi add karo
  await User.findByIdAndUpdate(req.user._id, { $push: { hotels: hotel._id } });

  res.status(201).json(hotel);
});

// @desc    Get all hotels
// @route   GET /api/hotels
// @access  Public
export const getHotels = asyncHandler(async (req, res) => {
  const hotels = await Hotel.find()
    .populate("owner", "name email")
    .populate("rooms"); // Rooms bhi saath me show karo
  res.json(hotels);
});

// @desc    Get single hotel by ID
// @route   GET /api/hotels/:id
// @access  Public
export const getHotelById = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id)
    .populate("owner", "name email")
    .populate("rooms"); // Rooms populate karo

  if (!hotel) {
    return res.status(404).json({ message: "Hotel not found" });
  }
  res.json(hotel);
});

// @desc    Update hotel
// @route   PUT /api/hotels/:id
// @access  Private (Owner)
export const updateHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);

  if (!hotel) {
    return res.status(404).json({ message: "Hotel not found" });
  }

  if (hotel.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Not authorized to update this hotel" });
  }

  const { name, location, description } = req.body;

  hotel.name = name || hotel.name;
  hotel.location = location || hotel.location;
  hotel.description = description || hotel.description;

  const updatedHotel = await hotel.save();
  res.json(updatedHotel);
});

// @desc    Delete hotel
// @route   DELETE /api/hotels/:id
// @access  Private (Owner)
export const deleteHotel = asyncHandler(async (req, res) => {
  const hotel = await Hotel.findById(req.params.id);

  if (!hotel) {
    return res.status(404).json({ message: "Hotel not found" });
  }

  if (hotel.owner.toString() !== req.user._id.toString()) {
    return res.status(403).json({ message: "Not authorized to delete this hotel" });
  }

  // Hotel ke rooms aur bookings delete karo
  await Room.deleteMany({ hotel: hotel._id });
  await Booking.deleteMany({ hotel: hotel._id });

  // Owner ke hotels array se remove karo
  await User.findByIdAndUpdate(hotel.owner, { $pull: { hotels: hotel._id } });

  await hotel.deleteOne();

  res.json({ message: "Hotel and related rooms/bookings deleted successfully" });
});
