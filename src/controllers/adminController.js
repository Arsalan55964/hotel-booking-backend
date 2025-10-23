import Booking from "../models/Booking.js";
import Hotel from "../models/Hotel.js";

// ✅ Get all bookings (with user + room + hotel)
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate("hotel", "name")
      .populate("room", "roomNo category");
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Get all hotels with rooms + booked slots
export const getAllHotelsWithRooms = async (req, res) => {
  try {
    const hotels = await Hotel.find()
      .populate({
        path: "rooms",
        populate: {
          path: "hotel",
          select: "name location",
        },
      })
      .lean();

    // Add bookings info per room
    for (let hotel of hotels) {
      for (let room of hotel.rooms) {
        const bookings = await Booking.find({ room: room._id }).select(
          "date startTime endTime status user"
        ).populate("user", "name email");

        room.bookings = bookings;
      }
    }

    res.json(hotels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Cancel booking
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    booking.status = "cancelled";
    await booking.save();

    res.json({ message: "Booking cancelled successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
