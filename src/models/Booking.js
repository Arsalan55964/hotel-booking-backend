import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    user: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "User", 
      required: true 
    },

    hotel: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Hotel", 
      required: true 
    },

    room: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: "Room", 
      required: true 
    },

    // Date of booking (e.g., 2025-09-26)
    date: { type: Date, required: true },

    // Time slot based booking
    startTime: { type: String, required: true }, // e.g., "18:00"
    endTime: { type: String, required: true },   // e.g., "20:00"

    totalPrice: { type: Number, required: true },

    status: {       
      type: String, 
      enum: ["pending", "confirmed", "cancelled","completed"], 
      default: "pending" 
    },
  },
  { timestamps: true }
);

// Prevent overlapping bookings for the same room
bookingSchema.index(
  { room: 1, date: 1, startTime: 1, endTime: 1 },
  { unique: false }
);

const Booking = mongoose.model("Booking", bookingSchema);
export default Booking;
