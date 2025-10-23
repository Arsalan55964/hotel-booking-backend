import asyncHandler from "express-async-handler";
import Booking from "../models/Booking.js";
import Room from "../models/roommodel.js";
import Hotel from "../models/Hotel.js";
import User from "../models/User.js"; 

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Admin
const getUserBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({})
    .populate("user", "name email")
    .populate("hotel", "name location")
    .populate("room", "roomNo category");
  res.json(bookings);
});

// @desc    Create a new booking (slot-based like OpenTable)
// @route   POST /api/bookings
// @access  Private
const createBooking = asyncHandler(async (req, res) => {
  const { hotelId, roomId, date, startTime, endTime, totalPrice } = req.body;

  // Check if room exists
  const room = await Room.findById(roomId);
  if (!room) {
    res.status(404);
    throw new Error("Room not found");
  }

  // Check if hotel exists
  const hotel = await Hotel.findById(hotelId);
  if (!hotel) {
    res.status(404);
    throw new Error("Hotel not found");
  }

  // Check overlapping bookings
  const overlap = await Booking.findOne({
    room: roomId,
    date: new Date(date),
    status: { $in: ["pending", "confirmed"] },
    $or: [
      { startTime: { $lt: endTime }, endTime: { $gt: startTime } }, // time overlap check
    ],
  });

  if (overlap) {
    res.status(400);
    throw new Error("This time slot is already booked");
  }

  // ✅ Create booking
  const booking = await Booking.create({
    user: req.user._id,
    hotel: hotelId,
    room: roomId,
    date,
    startTime,
    endTime,
    totalPrice,
  });

  // ✅ Room ko unavailable kar do
  await Room.findByIdAndUpdate(roomId, { availability: false });

  // ✅ User ke bookings array me push karo
  await User.findByIdAndUpdate(req.user._id, {
    $push: { bookings: booking._id },
  });

  res.status(201).json(booking);
});


// @desc    Update booking
// @route   PUT /api/bookings/:id
// @access  Private
const updateBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }

  // Sirf apni booking update kar sake user
  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("Not authorized");
  }

  const { date, startTime, endTime, totalPrice } = req.body;

  // ✅ Overlap check (except apni booking)
  const overlap = await Booking.findOne({
    _id: { $ne: booking._id }, // apni booking ko exclude karo
    room: booking.room,
    date: new Date(date || booking.date),
    status: { $in: ["pending", "confirmed"] },
    $or: [
      { startTime: { $lt: endTime || booking.endTime }, endTime: { $gt: startTime || booking.startTime } },
    ],
  });

  if (overlap) {
    res.status(400);
    throw new Error("This time slot is already booked");
  }

  // ✅ Fields update karo
  booking.date = date || booking.date;
  booking.startTime = startTime || booking.startTime;
  booking.endTime = endTime || booking.endTime;
  booking.totalPrice = totalPrice || booking.totalPrice;

  const updatedBooking = await booking.save();
  res.json(updatedBooking);
}); 

// @desc    Delete booking
// @route   DELETE /api/bookings/:id
// @access  Private
const deleteBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);

  if (!booking) {
    res.status(404);
    throw new Error("Booking not found");
  }

  // Sirf apni booking delete kar sake user
  if (booking.user.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error("Not authorized");
  }

  // ✅ Room ko available kar do (booking cancel hone ke baad)
  await Room.findByIdAndUpdate(booking.room, { availability: true });

  // ✅ User ke bookings array se bhi hata do
  await User.findByIdAndUpdate(req.user._id, {
    $pull: { bookings: booking._id },
  });

  await booking.deleteOne();

  res.json({ message: "Booking cancelled successfully, Room is now available" });
});


export { getUserBookings, createBooking, updateBooking, deleteBooking };
