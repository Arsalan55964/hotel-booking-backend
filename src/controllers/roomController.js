// filepath: src/controllers/roomController.js

import asyncHandler from "express-async-handler";
import Room from "../models/roommodel.js";
import Hotel from "../models/Hotel.js";
import Booking from "../models/Booking.js";

// @desc    Create a new room in a specific hotel (only owner)
// @route   POST /api/hotels/:hotelId/rooms
// @access  Private (Owner)
const createRoom = asyncHandler(async (req, res) => {
  const { hotelId } = req.params;
  const { roomNo, category, price, availability } = req.body;

  const hotel = await Hotel.findById(hotelId);
  if (!hotel) {
    res.status(404);
    throw new Error("Hotel not found");
  }

  // check owner
  if (hotel.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to add rooms to this hotel");
  }

  const roomExists = await Room.findOne({ roomNo, hotel: hotelId });
  if (roomExists) {
    res.status(400);
    throw new Error("Room with this number already exists in this hotel");
  }

  const room = await Room.create({
    hotel: hotelId,
    roomNo,
    category,
    price,
    availability,
  });

  // Add room to hotel's rooms array
  hotel.rooms.push(room._id);
  await hotel.save();

  res.status(201).json(room);
});

// @desc    Get all rooms of a hotel
// @route   GET /api/hotels/:hotelId/rooms
// @access  Public
const getRoomsByHotel = asyncHandler(async (req, res) => {
  const { hotelId } = req.params;
  const rooms = await Room.find({ hotel: hotelId }).populate("hotel", "name location");
  res.json(rooms);
});

// @desc    Update a room (only owner of hotel)
// @route   PUT /api/rooms/:id
// @access  Private (Owner)
const updateRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id).populate("hotel");
  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  if (room.hotel.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to update this room");
  }

  const { roomNo, category, price, availability } = req.body;
  room.roomNo = roomNo || room.roomNo;
  room.category = category || room.category;
  room.price = price || room.price;
  room.availability = availability !== undefined ? availability : room.availability;

  const updatedRoom = await room.save();
  res.json(updatedRoom);
});

// @desc    Delete a room (only owner of hotel)
// @route   DELETE /api/rooms/:id
// @access  Private (Owner)
const deleteRoom = asyncHandler(async (req, res) => {
  const room = await Room.findById(req.params.id).populate("hotel");
  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  if (room.hotel.owner.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error("Not authorized to delete this room");
  }

  // 1️⃣ Delete related bookings
  await Booking.deleteMany({ room: room._id });

  // 2️⃣ Remove room reference from hotel
  await Hotel.findByIdAndUpdate(room.hotel._id, { $pull: { rooms: room._id } });

  // 3️⃣ Delete the room itself
  await room.deleteOne();

  res.json({ message: "Room and related bookings deleted successfully" });
});

export { createRoom, getRoomsByHotel, updateRoom, deleteRoom };
