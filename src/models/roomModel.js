import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomNo: { type: Number, required: true }, 
    category: { 
      type: String, 
      enum: ["Deluxe", "Standard", "Suite", "Family","luxury"], 
      required: true 
    }, 
    capacity: { type: Number, default: 2 }, // max guests
    price: { type: Number, required: true }, 

    // ✅ New field for availability
    availability: { type: Boolean, default: true },

    // Reference to the hotel this room belongs to
    hotel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hotel",
      required: true,
    },
  },
  { timestamps: true }
);

// Ensure roomNo is unique per hotel
roomSchema.index({ hotel: 1, roomNo: 1 }, { unique: true });

const Room = mongoose.model("Room", roomSchema);

export default Room;
